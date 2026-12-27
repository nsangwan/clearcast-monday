import { bannedPublicCopy } from "./public-copy";
import { env, exports } from "cloudflare:workers";
import { unzipSync, strFromU8 } from "fflate";
import { describe, expect, it } from "vitest";
import { deriveAdvisorInstanceName } from "../src/auth/workspace-identity";
import { SIGNOFF_REPORT_CSP } from "../src/export/signoff-report";

async function createDemoSessionCookie(): Promise<{ cookie: string; sessionId: string }> {
  const res = await exports.default.fetch("https://clearcast.pistacks.com/");
  expect(res.status).toBe(200);
  const setCookie = res.headers.get("Set-Cookie") ?? "";
  const match = /__Host-cc-demo=([a-f0-9-]{36})/.exec(setCookie);
  expect(match).toBeTruthy();
  return { cookie: `__Host-cc-demo=${match![1]!}`, sessionId: match![1]! };
}

describe("Pillar 2 & 3 — Advisor Isolation, Atomic CAS Proposals, and 4 Immutable Exports", () => {
  it("enforces strict /agents/* namespace isolation and session ownership", async () => {
    const { cookie, sessionId } = await createDemoSessionCookie();
    const boardId = "monday-portfolio-2027";
    const ownInstance = await deriveAdvisorInstanceName("demo_session", boardId, sessionId);
    const otherInstance = await deriveAdvisorInstanceName("demo_session", boardId, "00000000-0000-0000-0000-000000000000");

    // Non-cast-advisor DO namespaces MUST be rejected with 404
    const billingProbe = await exports.default.fetch(
      "https://clearcast.pistacks.com/agents/polar-billing/default",
      { headers: { Cookie: cookie } }
    );
    expect(billingProbe.status).toBe(404);

    const boardDoProbe = await exports.default.fetch(
      "https://clearcast.pistacks.com/agents/formula-board-do/default",
      { headers: { Cookie: cookie } }
    );
    expect(boardDoProbe.status).toBe(404);

    // Unauthenticated caller rejected with 401
    const unauthRes = await exports.default.fetch(
      `https://clearcast.pistacks.com/agents/cast-advisor/${ownInstance}/get-messages?boardId=${boardId}`
    );
    expect(unauthRes.status).toBe(401);

    // Cross-session instance hijacking rejected with 403
    const crossRes = await exports.default.fetch(
      `https://clearcast.pistacks.com/agents/cast-advisor/${otherInstance}/get-messages?boardId=${boardId}`,
      { headers: { Cookie: cookie } }
    );
    expect(crossRes.status).toBe(403);

    // Authorized session accesses its own CastAdvisorAgent instance cleanly
    const okRes = await exports.default.fetch(
      `https://clearcast.pistacks.com/agents/cast-advisor/${ownInstance}/get-messages?boardId=${boardId}`,
      { headers: { Cookie: cookie } }
    );
    expect(okRes.status).toBe(200);
  });

  it("enforces atomic CAS revision checks, idempotent re-apply, dismissed-proposal rejection, and epoch-safe clearing", async () => {
    const { cookie, sessionId } = await createDemoSessionCookie();
    const boardId = "cas-test-board";
    const stub = env.FORMULA_BOARD_DO.getByName(`demo:${sessionId}:${boardId}`);

    const snap1 = await stub.getBoardSnapshot(boardId);
    expect(snap1.revision).toBe(1);

    // Create authoritative server-side proposal
    const propRes = await stub.createProposal({
      boardId,
      prompt: "Sum approved subitem costs into Total Burn and flip Budget Health above 85%",
      expectedEpoch: snap1.proposalEpoch
    });
    expect(propRes.ok).toBe(true);
    if (!propRes.ok) return;

    // Apply via HTTP CAS endpoint with exact expectedRevision
    const apply1 = await exports.default.fetch(
      `https://clearcast.pistacks.com/api/v1/boards/${boardId}/apply-proposal`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({
          proposalId: propRes.proposal.id,
          expectedRevision: snap1.revision,
          activate: false
        })
      }
    );
    expect(apply1.status).toBe(200);
    const apply1Data = (await apply1.json()) as { ok: boolean; idempotent: boolean; revision: number; resultId: string };
    expect(apply1Data.ok).toBe(true);
    expect(apply1Data.idempotent).toBe(false);
    expect(apply1Data.revision).toBe(2);
    expect(apply1Data.resultId).toMatch(/^res_/);

    // Identical retry with original expectedRevision returns idempotent 200 with SAME resultId!
    const retryRes = await exports.default.fetch(
      `https://clearcast.pistacks.com/api/v1/boards/${boardId}/apply-proposal`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({
          proposalId: propRes.proposal.id,
          expectedRevision: snap1.revision,
          activate: false
        })
      }
    );
    expect(retryRes.status).toBe(200);
    const retryData = (await retryRes.json()) as { idempotent: boolean; resultId: string };
    expect(retryData.idempotent).toBe(true);
    expect(retryData.resultId).toBe(apply1Data.resultId);

    // Create a second proposal, then dismissPendingProposals (advances epoch)
    const snap2 = await stub.getBoardSnapshot(boardId);
    const prop2 = await stub.createProposal({
      boardId,
      prompt: "Multiply Deal Value by Win Probability divided by 100 into Weighted Forecast",
      expectedEpoch: snap2.proposalEpoch
    });
    expect(prop2.ok).toBe(true);
    if (!prop2.ok) return;

    const cleared = await stub.dismissPendingProposals(boardId);
    expect(cleared.proposalEpoch).toBe(snap2.proposalEpoch + 1);

    // Dismissed proposal rejected with 409
    const dismissedApply = await exports.default.fetch(
      `https://clearcast.pistacks.com/api/v1/boards/${boardId}/apply-proposal`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({
          proposalId: prop2.proposal.id,
          expectedRevision: snap2.revision
        })
      }
    );
    expect(dismissedApply.status).toBe(409);

    // Stale-epoch createProposal rejected cleanly
    const staleEpochRes = await stub.createProposal({
      boardId,
      prompt: "Sum approved subitem costs into Total Burn",
      expectedEpoch: snap2.proposalEpoch
    });
    expect(staleEpochRes.ok).toBe(false);
  });

  it("imports a CSV board, compiles, and exports all 4 immutable deliverables (.xlsx, .csv, .json, .html)", async () => {
    const { cookie } = await createDemoSessionCookie();
    const boardId = "export-board-1";

    // Upload messy CSV with formula-injection attempt in item name + negative budget
    const csvPayload = [
      "Name,Group,Budget,Total Burn,Budget Health",
      "=CMD|' /C calc'!A0,Q4 Retainers,50000,45000,On Track",
      "Beta Rollout,Q4 Retainers,-1200,0,On Track"
    ].join("\n");

    const importRes = await exports.default.fetch(
      `https://clearcast.pistacks.com/api/v1/boards/${boardId}/import`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ filename: "q4-retainers.csv", contentText: csvPayload })
      }
    );
    expect(importRes.status).toBe(200);
    const importData = (await importRes.json()) as { ok: boolean; revision: number };
    expect(importData.ok).toBe(true);

    // Compile a verified formula to produce an immutable resultId
    const compileRes = await exports.default.fetch("https://clearcast.pistacks.com/api/v1/compile", {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({
        boardId,
        prompt: "Set Budget Health to At Risk when Total Burn exceeds 85% of Budget"
      })
    });
    expect(compileRes.status).toBe(200);
    const compileData = (await compileRes.json()) as { ok: boolean; resultId: string };
    expect(compileData.ok).toBe(true);
    expect(compileData.resultId).toMatch(/^res_/);

    const exportBase = `https://clearcast.pistacks.com/api/v1/boards/${boardId}/results/${compileData.resultId}/export/`;

    // 1. Formula-live XLSX audit workbook
    const xlsxRes = await exports.default.fetch(exportBase + "xlsx", { headers: { Cookie: cookie } });
    expect(xlsxRes.status).toBe(200);
    expect(xlsxRes.headers.get("Content-Type")).toContain("spreadsheetml.sheet");
    const xlsxBytes = new Uint8Array(await xlsxRes.arrayBuffer());
    const entries = unzipSync(xlsxBytes);
    const wbXml = strFromU8(entries["xl/workbook.xml"]!);
    expect(wbXml).toContain('fullCalcOnLoad="1"');
    expect(wbXml).toContain("Executive Summary");
    expect(wbXml).toContain("Before vs After Diff");
    expect(wbXml).toContain("Subitems &amp; Rollups");
    expect(wbXml).toContain("Data Hygiene &amp; Exceptions");
    const summaryXml = strFromU8(entries["xl/worksheets/sheet1.xml"]!);
    expect(summaryXml).toContain("<f>COUNTIF(");
    expect(summaryXml).toContain("<v>");

    // 2. Mapping-assisted CSV with UTF-8 BOM & OWASP formula-injection neutralization
    const csvRes = await exports.default.fetch(exportBase + "csv", { headers: { Cookie: cookie } });
    expect(csvRes.status).toBe(200);
    const csvBytes = new Uint8Array(await csvRes.arrayBuffer());
    expect(Array.from(csvBytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf]);
    const csvText = new TextDecoder("utf-8").decode(csvBytes);
    expect(csvText).toContain("'=CMD|"); // Injection neutralized!

    // 3. Versioned Rule Spec JSON (GraphQL previews omitted for non-native provenance)
    const jsonRes = await exports.default.fetch(exportBase + "json", { headers: { Cookie: cookie } });
    expect(jsonRes.status).toBe(200);
    const spec = (await jsonRes.json()) as {
      specVersion: string;
      resultId: string;
      mondayGraphqlPreviews: unknown;
    };
    expect(spec.specVersion).toBe("clearcast-rule-spec/2.0");
    expect(spec.resultId).toBe(compileData.resultId);
    expect(spec.mondayGraphqlPreviews).toBeNull();

    // 4. Printable HTML Sign-Off Report with strict CSP default-src 'none'
    const htmlRes = await exports.default.fetch(exportBase + "html", { headers: { Cookie: cookie } });
    expect(htmlRes.status).toBe(200);
    expect(htmlRes.headers.get("Content-Security-Policy")).toBe(SIGNOFF_REPORT_CSP);
    expect(htmlRes.headers.get("Content-Disposition")).toContain("attachment");
    const htmlText = await htmlRes.text();
    expect(htmlText).not.toMatch(bannedPublicCopy);
    expect(htmlText).toContain(SIGNOFF_REPORT_CSP);
    expect(htmlText).not.toContain("<script");

    // 5. Distinct board deletion resets imported board cleanly
    const delRes = await exports.default.fetch(`https://clearcast.pistacks.com/api/v1/boards/${boardId}`, {
      method: "DELETE",
      headers: { Cookie: cookie }
    });
    expect(delRes.status).toBe(200);
  });

  it("rejects advisor query tokens on board mutation/renewal routes and rejects activation-mode CAS replay mismatch", async () => {
    const { cookie, sessionId } = await createDemoSessionCookie();
    const boardId = "auth-boundary-board";
    const stub = env.FORMULA_BOARD_DO.getByName(`demo:${sessionId}:${boardId}`);

    // Forged or transport-only ?token= MUST NEVER authorize DELETE, import, apply-proposal, or advisor-token renewal
    const fakeToken = "adv.auth-boundary-board.9999999999.deadbeef";
    const delWithToken = await exports.default.fetch(
      `https://clearcast.pistacks.com/api/v1/boards/${boardId}?token=${fakeToken}`,
      { method: "DELETE" }
    );
    expect(delWithToken.status).toBe(401);

    const renewWithToken = await exports.default.fetch(
      `https://clearcast.pistacks.com/api/v1/boards/${boardId}/advisor-token?token=${fakeToken}`,
      { method: "POST" }
    );
    expect(renewWithToken.status).toBe(401);

    // Activation-mode mismatch on replay MUST return 409 (never falsely claim activation!)
    const snap = await stub.getBoardSnapshot(boardId);
    const prop = await stub.createProposal({
      boardId,
      prompt: "Sum approved subitem costs into Total Burn",
      expectedEpoch: snap.proposalEpoch
    });
    expect(prop.ok).toBe(true);
    if (!prop.ok) return;

    const firstApply = await exports.default.fetch(
      `https://clearcast.pistacks.com/api/v1/boards/${boardId}/apply-proposal`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ proposalId: prop.proposal.id, expectedRevision: snap.revision, activate: false })
      }
    );
    expect(firstApply.status).toBe(200);

    const mismatchedReplay = await exports.default.fetch(
      `https://clearcast.pistacks.com/api/v1/boards/${boardId}/apply-proposal`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ proposalId: prop.proposal.id, expectedRevision: snap.revision, activate: true })
      }
    );
    expect(mismatchedReplay.status).toBe(409);
  });
});
