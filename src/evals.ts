import { readBoundedBody } from "./body";
import { OPS_APP } from "./opsTelemetry";
import { VERIFIED_RECIPE_TEMPLATES } from "./templates/recipes";
import { FORMULA_PRESETS } from "./ui/conversion";

async function ingest(env: object, endpoint: "price-feedback" | "real-runs", payload: object) {
  const token = Reflect.get(env, "OPS_EVAL_INGEST_TOKEN");
  if (typeof token !== "string" || !token.trim()) return false;
  try {
    const response = await fetch("https://ops.pistacks.com/v1/evals/" + endpoint, {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(5000),
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ app: OPS_APP, ...payload })
    });
    if (!response.ok) return false;
    const ack = await response.json<{ ok?: boolean; stored?: boolean }>();
    return endpoint === "real-runs" ? ack.stored === true : ack.ok === true;
  } catch {
    return false;
  }
}

export async function priceFeedback(request: Request, env: object) {
  if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST" } });
  const invalid = () => Response.json({ ok: false }, { status: 400 });
  let input;
  try {
    const raw = await readBoundedBody(request, 16384);
    if (raw === null) return Response.json({ ok: false }, { status: 413 });
    input = JSON.parse(raw);
  } catch {
    return invalid();
  }
  const email: string = typeof input?.email === "string" ? input.email.trim() : "";
  const note = input?.note === undefined ? "" : input.note;
  const [local, domain] = email.split("@");
  if (!local || local.length > 64 || !domain || domain.split(".").some(label =>
      label.length > 63 || label.startsWith("-") || label.endsWith("-")) ||
      email.length > 254 || !/^[a-z0-9!#$%&'*+/=?^_`{|}~.-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email) ||
      email.startsWith(".") || email.includes("..") || email.includes(".@") ||
      typeof note !== "string" || note.length > 1000) return invalid();
  const ok = await ingest(env, "price-feedback", { email, note: note.trim() });
  return Response.json({ ok }, { status: ok ? 202 : 502 });
}

const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");
const examples = new Set([
  ...VERIFIED_RECIPE_TEMPLATES.map(t => t.plainEnglishPrompt),
  ...FORMULA_PRESETS.map(p => p.prompt),
  "Sum subitem costs", "Sum subitem costs into Total Burn",
  "Multiply Deal Value by Win Probability into Weighted Forecast",
  "Multiply Deal Value by Win Probability to compute Weighted Forecast",
  "Multiply Deal Value by Win Probability to compute Weighted Forecast and set Forecast Tier to Commit above $50,000",
  "Lower the At Risk threshold to 75% and convert EUR at 1.12", "Use 75% threshold"
].map(normalize));

const excluded = /^(?:qa|internal|preview|bot|demo|sample|example|replay|test)$/i;
function excludedPage(url: URL) {
  return !["https://clearcast.pistacks.com", "https://clearcast.preps.in"].includes(url.origin) ||
    /\/(?:demo|preview|examples?|sample)(?:[-/]|$)/i.test(url.pathname) ||
    [...url.searchParams].some(([key, value]) => excluded.test(key) || excluded.test(value));
}

type Result = {
  verification: { valid: boolean };
  dryRun: { itemsEvaluated: number; itemsChanged: number; totalCellMutations: number };
};

export function captureRun(ctx: ExecutionContext, request: Request, env: object,
  route: "/api/v1/compile" | "/mcp", input: Record<string, unknown>, result: Result) {
  const agent = request.headers.get("User-Agent");
  const referrer = request.headers.get("Referer");
  const prompt = typeof input.prompt === "string" ? normalize(input.prompt) : "";
  const bot = request.cf?.botManagement as IncomingRequestCfPropertiesBotManagementBase | undefined;
  if (bot?.verifiedBot || (bot?.score && bot.score < 30) ||
      request.headers.has("X-PiStack-Internal") || request.headers.has("X-PiStack-QA") ||
      !agent || /bot|spider|crawl|headless|preview|lighthouse|playwright|curl|wget|monitor|puppeteer|python-requests|httpclient|synthetic|scanner/i.test(agent) ||
      excludedPage(new URL(request.url)) ||
      (referrer && (!URL.canParse(referrer) || excludedPage(new URL(referrer)))) ||
      (input.runMode !== undefined && input.runMode !== "real") || input.presetId ||
      [input.mode, input.source, input.context].some(v => typeof v === "string" && excluded.test(v)) ||
      Object.keys(input).some(k => excluded.test(k.replace(/^is/i, "")) && input[k]) ||
      !prompt || examples.has(prompt) || prompt.startsWith("sumsubitemcostwherestatusisapprovedconverteur")) return;

  // Fixed-size projection. Never spread request or compiler data into the event.
  const { itemsEvaluated, itemsChanged, totalCellMutations } = result.dryRun;
  const count = (n: number) => Number.isSafeInteger(n) && n >= 0 ? n : 0;
  ctx.waitUntil(ingest(env, "real-runs", {
    route, runId: crypto.randomUUID(),
    inputPayload: { customSchema: !!input.schema, customItems: Array.isArray(input.items), refinement: !!input.previousAst },
    outputPayload: { verified: result.verification.valid === true, itemsEvaluated: count(itemsEvaluated),
      itemsChanged: count(itemsChanged), totalCellMutations: count(totalCellMutations) }
  }));
}
