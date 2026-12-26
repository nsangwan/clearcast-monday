import React, { useEffect, useRef, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { useAgent } from "agents/react";
import { useAgentChat } from "@cloudflare/ai-chat/react";
import type { AdvisorProposalCardData } from "../shared/advisor-types";
import "./cast-advisor.css";

export interface CastAdvisorMountOptions {
  boardId: string;
  boardName: string;
  advisorInstanceName: string;
  advisorToken?: string;
}

interface ProposalApplyState {
  status: "idle" | "applying" | "applied" | "dismissed" | "conflict" | "error";
  message?: string;
  resultId?: string;
}

function getFriendlyToolLabel(toolName: string): string {
  switch (toolName) {
    case "inspectBoardData":
      return "Inspecting board columns & rows";
    case "inspectEdgeCases":
      return "Scanning for data-hygiene edge cases";
    case "proposeFormulaRule":
      return "Running full-board dry-run preview";
    default:
      return "Checking board data";
  }
}

function ProposalCard({
  card,
  onApplied,
  onDismiss,
  onRepropose
}: {
  card: AdvisorProposalCardData;
  onApplied: (payload: unknown) => void;
  onDismiss: (proposalId: string) => Promise<void>;
  onRepropose: (summary: string) => void;
}) {
  const [applyState, setApplyState] = useState<ProposalApplyState>({ status: "idle" });

  if (!card.verificationValid || !card.proposalId) {
    return (
      <div className="cc-proposal-card" style={{ borderColor: "#b42318" }}>
        <div className="cc-proposal-card__hdr">
          <h4 className="cc-proposal-card__title">{card.ruleName}</h4>
        </div>
        <p className="cc-proposal-card__meta">
          {card.errorMessage || "Could not verify this rule against the current board columns."}
        </p>
      </div>
    );
  }

  const handleApply = async (activate: boolean) => {
    setApplyState({ status: "applying" });
    try {
      const res = await fetch(`/api/v1/boards/${encodeURIComponent(card.boardId)}/apply-proposal`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proposalId: card.proposalId,
          expectedRevision: card.expectedRevision,
          activate
        })
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        resultId?: string;
        revision?: number;
        recipe?: { id: string; name: string };
      };
      if (res.status === 409) {
        setApplyState({
          status: "conflict",
          message: data.error || "The board changed after this preview was generated."
        });
        return;
      }
      if (!res.ok || !data.ok) {
        setApplyState({
          status: "error",
          message: data.error || "Could not apply this rule proposal."
        });
        return;
      }
      const actuallyActivated = Boolean(data.recipe);
      setApplyState({
        status: "applied",
        resultId: data.resultId,
        message: actuallyActivated
          ? `Applied & activated on board (revision v${data.revision ?? card.expectedRevision + 1}).`
          : `Applied to board preview & exports ready (revision v${data.revision ?? card.expectedRevision + 1}).`
      });
      onApplied(data);
    } catch {
      setApplyState({ status: "error", message: "Network error applying proposal." });
    }
  };

  const handleDismiss = async () => {
    setApplyState({ status: "dismissed", message: "Proposal dismissed." });
    await onDismiss(card.proposalId).catch(() => {});
  };

  return (
    <div className="cc-proposal-card" data-proposal-id={card.proposalId}>
      <div className="cc-proposal-card__hdr">
        <h4 className="cc-proposal-card__title">{card.ruleName}</h4>
        <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#0d7a4e" }}>
          {card.itemsChanged}/{card.itemsEvaluated} items · {card.totalCellMutations} cell updates
        </span>
      </div>
      <p className="cc-proposal-card__meta">{card.plainSummary}</p>

      {card.previewDiffs.length > 0 && (
        <table className="cc-proposal-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Column</th>
              <th>Before</th>
              <th>After</th>
            </tr>
          </thead>
          <tbody>
            {card.previewDiffs.map((d, idx) => (
              <tr key={idx}>
                <td>{d.itemName}</td>
                <td>{d.columnTitle}</td>
                <td style={{ color: "#64748b" }}>{d.before}</td>
                <td style={{ color: "#0d7a4e", fontWeight: 700 }}>{d.after}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {card.edgeCaseWarnings.length > 0 && (
        <p className="cc-proposal-card__meta" style={{ color: "#9a5b00" }}>
          Warnings: {card.edgeCaseWarnings.slice(0, 2).join(" · ")}
        </p>
      )}

      {applyState.status === "idle" || applyState.status === "error" ? (
        <div className="cc-proposal-card__actions">
          <button
            type="button"
            className="btn btn-primary"
            style={{ minHeight: "36px", padding: "0.35rem 0.75rem", fontSize: "0.82rem" }}
            onClick={() => handleApply(false)}
          >
            Confirm &amp; Apply Preview
          </button>
          <button
            type="button"
            className="btn btn-success"
            style={{ minHeight: "36px", padding: "0.35rem 0.75rem", fontSize: "0.82rem" }}
            onClick={() => handleApply(true)}
          >
            Apply &amp; Activate Rule
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ minHeight: "36px", padding: "0.35rem 0.75rem", fontSize: "0.82rem" }}
            onClick={handleDismiss}
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {applyState.status === "conflict" && (
        <div className="cc-proposal-card__actions">
          <button
            type="button"
            className="btn btn-secondary"
            style={{ minHeight: "36px", padding: "0.35rem 0.75rem", fontSize: "0.82rem" }}
            onClick={() => onRepropose(`Re-run and verify this rule on the latest board revision: ${card.plainSummary}`)}
          >
            Refresh &amp; Re-Propose
          </button>
        </div>
      )}

      {applyState.message && (
        <div
          className={`cc-proposal-card__status ${
            applyState.status === "applied"
              ? "cc-proposal-card__status--ok"
              : applyState.status === "dismissed"
                ? ""
                : "cc-proposal-card__status--err"
          }`}
        >
          {applyState.message}
        </div>
      )}
    </div>
  );
}

function CastAdvisorChat({ opts }: { opts: CastAdvisorMountOptions }) {
  const [input, setInput] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const [liveBoardName, setLiveBoardName] = useState(opts.boardName);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setLiveBoardName(opts.boardName);
  }, [opts.boardName]);

  useEffect(() => {
    const onBoardChanged = (evt: Event) => {
      const detail = (evt as CustomEvent<{ boardName?: string }>).detail;
      if (detail?.boardName) setLiveBoardName(detail.boardName);
    };
    window.addEventListener("clearcast:board-changed", onBoardChanged);
    return () => window.removeEventListener("clearcast:board-changed", onBoardChanged);
  }, []);

  const agent = useAgent({
    agent: "cast-advisor",
    name: opts.advisorInstanceName,
    query: {
      boardId: opts.boardId,
      ...(opts.advisorToken ? { token: opts.advisorToken } : {})
    }
  });

  const { messages, sendMessage, clearHistory, status, stop, error } = useAgentChat({
    agent
  });

  const isBusy = status === "submitted" || status === "streaming";

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages.length, isBusy]);

  const handleSend = async (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || isBusy) return;
    setLocalError(null);
    if (!textOverride) setInput("");
    try {
      await sendMessage({
        role: "user",
        parts: [{ type: "text", text: trimmed }]
      });
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : "Could not send message. Please retry.");
    }
  };

  const handleClear = async () => {
    setLocalError(null);
    if (isBusy) stop();
    try {
      await agent.call("dismissPendingProposals");
    } catch {
      setLocalError("Could not dismiss open proposals on the server. Please retry Clear chat.");
      return;
    }
    clearHistory();
  };

  const handleDismissProposal = async (proposalId: string) => {
    await agent.call("dismissProposal", [proposalId]);
  };

  const handleApplied = (payload: unknown) => {
    window.dispatchEvent(new CustomEvent("clearcast:proposal-applied", { detail: payload }));
  };

  const starterPrompts = [
    "Scan this board for blank numbers, zero budgets, or mixed currencies.",
    "Sum approved subitem costs into Total Burn and flag At Risk above 85% of Budget.",
    "Explain which items change most and check for any division-by-zero edge cases."
  ];

  return (
    <section className="cc-advisor" aria-label="ClearCast Formula & Rollup Advisor">
      <div className="cc-advisor__hdr">
        <div>
          <h3 className="cc-advisor__title">Formula &amp; Rollup Advisor</h3>
          <p className="cc-advisor__sub">
            Inspect {liveBoardName}, catch edge cases, and preview verified rules before applying.
          </p>
        </div>
        <div className="cc-advisor__hdr-actions">
          {isBusy && (
            <button type="button" className="cc-advisor__btn-ghost" onClick={() => stop()}>
              Stop
            </button>
          )}
          <button type="button" className="cc-advisor__btn-ghost" onClick={handleClear}>
            Clear chat
          </button>
        </div>
      </div>

      <div className="cc-advisor__messages" role="log" aria-live="polite">
        {messages.length === 0 ? (
          <div className="cc-advisor__empty">
            <strong>Ask about your board or describe a rollup rule.</strong> Every proposed formula
            is verified against your columns and previewed before changing any values.
            <div className="cc-advisor__chips">
              {starterPrompts.map((p) => (
                <button
                  key={p}
                  type="button"
                  className="cc-advisor__chip"
                  onClick={() => handleSend(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`cc-msg cc-msg--${msg.role}`}>
              {msg.parts.map((part, pIdx) => {
                if (part.type === "text" && part.text.trim().length > 0) {
                  return (
                    <div key={pIdx} className="cc-msg__bubble">
                      {part.text}
                    </div>
                  );
                }

                // Tool invocation parts (AI SDK v7 typed tool parts: "tool-<name>" or "dynamic-tool")
                if (part.type.startsWith("tool-") || part.type === "dynamic-tool") {
                  const toolPart = part as {
                    type: string;
                    toolName?: string;
                    state?: string;
                    output?: unknown;
                  };
                  const toolName =
                    toolPart.toolName ??
                    (toolPart.type.startsWith("tool-") ? toolPart.type.slice(5) : "tool");
                  const isDone = toolPart.state === "output-available";

                  if (toolName === "proposeFormulaRule" && isDone && toolPart.output && typeof toolPart.output === "object") {
                    return (
                      <ProposalCard
                        key={pIdx}
                        card={toolPart.output as AdvisorProposalCardData}
                        onApplied={handleApplied}
                        onDismiss={handleDismissProposal}
                        onRepropose={(prompt) => handleSend(prompt)}
                      />
                    );
                  }

                  return (
                    <div key={pIdx} className="cc-tool-card">
                      <span>{isDone ? "✓" : "⋯"}</span>
                      <span>
                        {getFriendlyToolLabel(toolName)}
                        {isDone ? " — complete" : "…"}
                      </span>
                    </div>
                  );
                }
                return null;
              })}
            </div>
          ))
        )}

        {isBusy && (
          <div className="cc-typing" role="status">
            Analyzing board &amp; streaming response…
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {(error || localError) && (
        <div className="cc-advisor__error" role="alert">
          {localError || error?.message || "Advisor request failed. Please try again."}
        </div>
      )}

      <form
        className="cc-advisor__composer"
        onSubmit={(e) => {
          e.preventDefault();
          void handleSend();
        }}
      >
        <input
          type="text"
          className="cc-advisor__input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about edge cases or propose a rollup rule…"
          aria-label="Message Formula & Rollup Advisor"
          disabled={isBusy}
        />
        <button
          type="submit"
          className="btn btn-primary"
          style={{ minHeight: "42px", padding: "0.45rem 0.95rem" }}
          disabled={isBusy || input.trim().length === 0}
        >
          Send
        </button>
      </form>
    </section>
  );
}

const roots = new WeakMap<HTMLElement, Root>();

export function mountCastAdvisor(container: HTMLElement, opts: CastAdvisorMountOptions): void {
  let root = roots.get(container);
  if (!root) {
    root = createRoot(container);
    roots.set(container, root);
  }
  root.render(<CastAdvisorChat opts={opts} />);
}
