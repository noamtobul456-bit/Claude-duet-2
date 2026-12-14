import { describe, expect, it } from "vitest";
import { evaluateAction } from "@duet/policy";

describe("API policy contract", () => {
  it("never permits direct wire transfers", () => {
    const decision = evaluateAction({ kind: "bank_transfer_wire", title: "Wire", payload: {}, diff: [] });
    expect(decision.status).toBe("blocked");
  });
});
