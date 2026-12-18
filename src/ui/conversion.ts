import { VERIFIED_RECIPE_TEMPLATES } from "../templates/recipes";
import { escapeHtml } from "./styles";

export const OPS_BEACON_URL = "https://ops.pistacks.com/v1/beacon";
export const CLEARCAST_APP_SLUG = "clearcast-monday";
export const MIN_PROMPT_LENGTH = 4;
export const CLEARCAST_PRO_PRICING_PATH = "/pricing";

export const CLEARCAST_PRO_DELIVERABLES = [
  "Unlimited deterministic formula compilations across unlimited monday.com boards",
  "Included Cloudflare Workers AI compiler (0 monday AI credits consumed)",
  "Verifiable AST dry-run preview & formula audit history"
] as const;

export interface FormulaPreset {
  id: string;
  label: string;
  category: string;
  summary: string;
  prompt: string;
}

export const TIERED_SALES_COMMISSION_PROMPT =
  "Calculate tiered sales commission % on Deal Value: 12% when Deal Value is $120,000 or more, 8% at $75,000 or more, else 5% — write commission rate % to Utilization %, payout rounded to 2 decimals into Weighted Forecast, and Forecast Tier to Commit, Upside, or Pipeline.";

export const FORMULA_PRESETS: readonly FormulaPreset[] = [
  {
    id: "weighted-pipeline-forecast",
    label: "Weighted Pipeline Forecast by Stage",
    category: "Sales & RevOps",
    summary: "Deal Value × Win Probability → Commit / Upside / Pipeline",
    prompt: VERIFIED_RECIPE_TEMPLATES[1]!.plainEnglishPrompt
  },
  {
    id: "sla-breach-escalation",
    label: "SLA Breach Escalation & Overdue Days",
    category: "SLA & Operations",
    summary: "Business days + Breached / Due Soon / Within SLA",
    prompt: VERIFIED_RECIPE_TEMPLATES[2]!.plainEnglishPrompt
  },
  {
    id: "tiered-sales-commission",
    label: "Tiered Sales Commission %",
    category: "Finance & RevOps",
    summary: "12% at $120k+, 8% at $75k+, 5% base payout & tier",
    prompt: TIERED_SALES_COMMISSION_PROMPT
  }
] as const;

export interface CompileTelemetryClassification {
  stage: "sample_run" | "real_run";
  context: string;
  matchedPresetId?: string;
}

/**
 * Classifies whether a /api/v1/compile request is a 1-click preset sample run
 * or a custom user real run so funnel telemetry never mixes sample clicks with custom runs.
 */
export function resolveCompileTelemetryStage(input: {
  runMode?: unknown;
  presetId?: unknown;
  prompt: string;
}): CompileTelemetryClassification {
  const runMode = typeof input.runMode === "string" ? input.runMode.trim().toLowerCase() : "";
  const presetId = typeof input.presetId === "string" ? input.presetId.trim() : "";
  const normalizedPrompt = input.prompt.trim().toLowerCase();

  const matchedPreset =
    (presetId ? FORMULA_PRESETS.find((p) => p.id === presetId) : undefined) ??
    FORMULA_PRESETS.find((p) => p.prompt.trim().toLowerCase() === normalizedPrompt);

  if (runMode === "real") {
    return {
      stage: "real_run",
      context: "custom"
    };
  }

  if (runMode === "sample" || presetId.length > 0 || matchedPreset) {
    const resolvedId = matchedPreset?.id ?? (presetId || "preset");
    return {
      stage: "sample_run",
      context: `preset:${resolvedId}`,
      matchedPresetId: resolvedId
    };
  }

  return {
    stage: "real_run",
    context: "custom"
  };
}

export interface PromptLengthGuidance {
  trimmedLength: number;
  minLength: number;
  isTooShort: boolean;
  charsRemaining: number;
  message: string;
}

export const PROMPT_GUIDANCE_TEMPLATES = {
  empty:
    "0/{min} min characters — click one of the 3 presets above to populate & verify immediately, or describe the monday.com columns to compute.",
  short:
    "{len}/{min} min characters (add {rem} more) — click a 1-click preset above instead of submitting a short rule.",
  ready:
    "{len} characters ready — click Compile Formula & Run 10-Item Dry-Run Diff."
} as const;

export function formatPromptGuidanceMessage(trimmedLength: number): string {
  const min = MIN_PROMPT_LENGTH;
  if (trimmedLength === 0) {
    return PROMPT_GUIDANCE_TEMPLATES.empty.replace("{min}", String(min));
  }
  if (trimmedLength < min) {
    return PROMPT_GUIDANCE_TEMPLATES.short
      .replace("{len}", String(trimmedLength))
      .replace("{min}", String(min))
      .replace("{rem}", String(min - trimmedLength));
  }
  return PROMPT_GUIDANCE_TEMPLATES.ready.replace("{len}", String(trimmedLength));
}

/**
 * Computes client-side character guidance when input is below 4 characters
 * so users click a preset or complete their rule instead of hitting a 400 error.
 */
export function getPromptLengthGuidance(rawPrompt: string): PromptLengthGuidance {
  const trimmedLength = String(rawPrompt ?? "").trim().length;
  const isTooShort = trimmedLength < MIN_PROMPT_LENGTH;
  const charsRemaining = Math.max(0, MIN_PROMPT_LENGTH - trimmedLength);
  const message = formatPromptGuidanceMessage(trimmedLength);

  return {
    trimmedLength,
    minLength: MIN_PROMPT_LENGTH,
    isTooShort,
    charsRemaining,
    message
  };
}

export interface PostCompileProCardModel {
  planName: string;
  badgeLabel: string;
  headline: string;
  summary: string;
  deliverables: readonly string[];
  ctaText: string;
  ctaHref: string;
  ctaContext: "post-compile-result";
  billingNote: string;
}

export function buildPostCompileProCardModel(args?: {
  recipeName?: string;
  valid?: boolean;
  itemsEvaluated?: number;
  totalCellMutations?: number;
}): PostCompileProCardModel {
  const mutationsCount = args?.totalCellMutations ?? 0;
  const mutationWord = mutationsCount === 1 ? "cell update" : "cell updates";
  const hasCompileContext = Boolean(args?.recipeName);
  const summary = hasCompileContext
    ? args?.valid === false
      ? `Checked "${args.recipeName}" against your board schema (0 monday AI credits used). Upgrade to ClearCast Pro on monday.com Marketplace for full team rollout:`
      : `Verified "${args?.recipeName}" across ${args?.itemsEvaluated ?? 10} items (${mutationsCount} ${mutationWord} previewed, 0 monday AI credits consumed). Unlock workspace-wide production rollout:`
    : "Move from sandbox dry-runs to live cross-board monday.com column automation with native Marketplace billing:";

  return {
    planName: "ClearCast Pro",
    badgeLabel: "Native monday.com Marketplace",
    headline: "Scale verified formulas across every monday.com board",
    summary,
    deliverables: [...CLEARCAST_PRO_DELIVERABLES],
    ctaText: "Upgrade to ClearCast Pro on monday.com",
    ctaHref: CLEARCAST_PRO_PRICING_PATH,
    ctaContext: "post-compile-result",
    billingNote: "Billed natively via monday.com Admin -> Billing -> Apps (zero external checkout links)."
  };
}

export function renderPostCompileProCardHtml(
  model: PostCompileProCardModel,
  options?: {
    standalone?: boolean;
    polarCheckoutUrl?: string | null;
  }
): string {
  const deliverablesHtml = model.deliverables
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");

  if (options?.standalone) {
    const polarUrl = options.polarCheckoutUrl ?? null;
    const polarCtaHtml = polarUrl
      ? `<a
      id="post-compile-polar-cta"
      class="btn btn-primary pro-upgrade-cta"
      href="${escapeHtml(polarUrl)}"
      target="_blank"
      rel="noopener noreferrer"
      data-intent-source="post-compile-polar"
      data-intent-tier="pro"
    >Upgrade to ClearCast Pro ($39/mo via Polar)</a>`
      : `<a
      id="post-compile-polar-cta"
      class="btn btn-primary pro-upgrade-cta"
      href="#"
      target="_blank"
      rel="noopener noreferrer"
      data-intent-source="post-compile-polar"
      data-intent-tier="pro"
      hidden
    >Upgrade to ClearCast Pro ($39/mo via Polar)</a>`;

    const primaryPricingClass = polarUrl ? "btn btn-secondary" : "btn btn-primary pro-upgrade-cta";

    return `<aside class="pro-deliverable-card" id="post-compile-pro-card" data-pro-card="true" aria-labelledby="pro-card-title">
  <div class="pro-card-header">
    <div class="pro-card-badges">
      <span class="pill">${escapeHtml(model.planName)}</span>
      <span class="pill pill-success">Polar Checkout &amp; Wise B2B Invoice</span>
    </div>
    <h3 id="pro-card-title" class="pro-card-title">${escapeHtml(model.headline)}</h3>
  </div>
  <p id="pro-card-summary" class="pro-card-summary">${escapeHtml(model.summary)}</p>
  <ul id="pro-deliverables-list" class="pro-deliverables-list">
    ${deliverablesHtml}
  </ul>
  <div class="pro-card-footer">
    ${polarCtaHtml}
    <button
      type="button"
      id="btn-open-wise-invoice"
      class="btn btn-secondary"
      data-intent-source="wise-invoice-cta"
      data-intent-tier="pro"
      aria-haspopup="dialog"
      aria-controls="wise-invoice-dialog"
    >Request Wise B2B Invoice (USD / EUR / GBP / CAD)</button>
    <a
      id="post-compile-upgrade-cta"
      class="${primaryPricingClass}"
      href="${escapeHtml(model.ctaHref)}"
      data-upgrade-cta="${escapeHtml(model.ctaContext)}"
      data-intent-source="post-compile-result"
      data-intent-tier="pro"
    >${escapeHtml(model.ctaText)}</a>
    <span class="pro-native-note">Pay via Polar checkout, request a multi-currency Wise B2B invoice (USD / EUR / GBP / CAD), or bill natively inside monday.com Marketplace.</span>
  </div>
</aside>`;
  }

  return `<aside class="pro-deliverable-card" id="post-compile-pro-card" data-pro-card="true" aria-labelledby="pro-card-title">
  <div class="pro-card-header">
    <div class="pro-card-badges">
      <span class="pill">${escapeHtml(model.planName)}</span>
      <span class="pill pill-success">${escapeHtml(model.badgeLabel)}</span>
    </div>
    <h3 id="pro-card-title" class="pro-card-title">${escapeHtml(model.headline)}</h3>
  </div>
  <p id="pro-card-summary" class="pro-card-summary">${escapeHtml(model.summary)}</p>
  <ul id="pro-deliverables-list" class="pro-deliverables-list">
    ${deliverablesHtml}
  </ul>
  <div class="pro-card-footer">
    <a
      id="post-compile-upgrade-cta"
      class="btn btn-primary pro-upgrade-cta"
      href="${escapeHtml(model.ctaHref)}"
      data-upgrade-cta="${escapeHtml(model.ctaContext)}"
    >${escapeHtml(model.ctaText)}</a>
    <span class="pro-native-note">${escapeHtml(model.billingNote)}</span>
  </div>
</aside>`;
}

export interface UpgradeClickBeaconPayload {
  app: typeof CLEARCAST_APP_SLUG;
  kind: "funnel";
  stage: "upgrade_click";
  route: string;
  context: string;
  referrer: string;
}

export function buildUpgradeClickPayload(
  route: string = "/",
  context: string = "post-compile-result",
  referrer: string = ""
): UpgradeClickBeaconPayload {
  return {
    app: CLEARCAST_APP_SLUG,
    kind: "funnel",
    stage: "upgrade_click",
    route: route || "/",
    context: context || "post-compile-result",
    referrer
  };
}

export interface BeaconTransport {
  sendBeacon?: (url: string, data: Blob) => boolean;
  fetchImpl?: typeof fetch;
}

/**
 * Sends an upgrade_click funnel event to https://ops.pistacks.com/v1/beacon via sendBeacon
 * with a keepalive fetch fallback.
 */
export function emitUpgradeClickBeacon(
  route: string = "/",
  context: string = "post-compile-result",
  referrer: string = "",
  transport?: BeaconTransport
): boolean {
  const payload = buildUpgradeClickPayload(route, context, referrer);
  const body = JSON.stringify(payload);

  try {
    const sendBeaconFn =
      transport !== undefined
        ? transport.sendBeacon
        : typeof globalThis !== "undefined" &&
            typeof (globalThis as { navigator?: { sendBeacon?: unknown } }).navigator?.sendBeacon === "function"
          ? (
              globalThis as unknown as {
                navigator: { sendBeacon: (url: string, data: Blob) => boolean };
              }
            ).navigator.sendBeacon.bind((globalThis as unknown as { navigator: unknown }).navigator)
          : undefined;

    if (sendBeaconFn) {
      const sent = sendBeaconFn(OPS_BEACON_URL, new Blob([body], { type: "application/json" }));
      if (sent) {
        return true;
      }
    }
  } catch {
    // Fall through to keepalive fetch
  }

  try {
    const fetchFn =
      transport !== undefined
        ? transport.fetchImpl
        : typeof fetch === "function"
          ? fetch
          : undefined;
    if (fetchFn) {
      const init = {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true
      } as RequestInit;
      void fetchFn(OPS_BEACON_URL, init).catch(() => undefined);
      return true;
    }
  } catch {
    // Telemetry failures must never block navigation
  }

  return false;
}

export interface UpgradeClickEventLike {
  stopPropagation(): void;
  stopImmediatePropagation?: () => void;
  currentTarget?: { getAttribute?: (name: string) => string | null } | null;
}

/**
 * Creates a deduplicated click handler for [data-upgrade-cta] links.
 * Always calls stopPropagation() so ops.pistacks.com/beacon.js never double-counts /pricing clicks,
 * and deduplicates repeated clicks for the same CTA context until reset on the next compile.
 */
export function createDeduplicatedUpgradeClickHandler(options?: {
  getRoute?: () => string;
  getReferrer?: () => string;
  transport?: BeaconTransport;
}) {
  const sentContexts = new Set<string>();

  return {
    handleClick(event: UpgradeClickEventLike, explicitContext?: string): boolean {
      event.stopPropagation();
      if (typeof event.stopImmediatePropagation === "function") {
        event.stopImmediatePropagation();
      }

      const attrContext = event.currentTarget?.getAttribute?.("data-upgrade-cta") ?? undefined;
      const context = explicitContext ?? attrContext ?? "post-compile-result";
      if (sentContexts.has(context)) {
        return false;
      }

      sentContexts.add(context);
      const route = options?.getRoute ? options.getRoute() : "/";
      const referrer = options?.getReferrer ? options.getReferrer() : "";
      emitUpgradeClickBeacon(route, context, referrer, options?.transport);
      return true;
    },
    resetDedupe(): void {
      sentContexts.clear();
    }
  };
}
