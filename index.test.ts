import { describe, expect, it } from "vitest";
import { evaluateAction } from "./index.js";

describe("policy engine", () => {
  it("hard blocks stock trades", () => {
    expect(evaluateAction({ kind: "securities_trade", title: "trade", payload: {}, diff: [] }).status).toBe("blocked");
  });
  it("requires approval for email", () => {
    expect(evaluateAction({ kind: "send_email", title: "email", payload: {}, diff: [] }).status).toBe("approval_required");
  });
});
