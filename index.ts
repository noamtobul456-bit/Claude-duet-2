import type { ActionProposal } from "@duet/contracts";

export type PolicyDecision =
  | { status: "blocked"; reason: string; immutable: true }
  | { status: "approval_required"; reason: string }
  | { status: "allowed"; reason: string };

const HARD_BLOCKED = new Set(["securities_trade", "bank_transfer_ach", "bank_transfer_wire"]);
const APPROVAL_REQUIRED = new Set([
  "send_email", "send_message", "issue_invoice", "modify_calendar",
  "sign_agreement", "checkout"
]);

export function evaluateAction(proposal: ActionProposal): PolicyDecision {
  if (HARD_BLOCKED.has(proposal.kind)) {
    return { status: "blocked", immutable: true, reason: "This action category is prohibited by system policy." };
  }
  if (APPROVAL_REQUIRED.has(proposal.kind)) {
    return { status: "approval_required", reason: "Explicit human approval is required before any external or irreversible action." };
  }
  return { status: "allowed", reason: "No external side effect requested." };
}
