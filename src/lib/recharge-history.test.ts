import { describe, expect, it } from "vitest";
import { creditedSaving, effectivePaymentStatus, rechargeMeta } from "./recharge-history";

describe("recharge payment records", () => {
  it("shows expired unpaid orders without changing a submitted payment", () => {
    const expires_at = "2026-12-05T07:00:00Z";
    const now = Date.parse("2026-12-05T07:25:00Z");
    expect(effectivePaymentStatus({ payment_status: "pending", expires_at }, now)).toBe("expired");
    expect(effectivePaymentStatus({ payment_status: "submitted", expires_at }, now)).toBe("submitted");
    expect(effectivePaymentStatus({ payment_status: "verified", expires_at }, now)).toBe("verified");
  });
  it("shows zero credited savings until verification", () => {
    for (const payment_status of ["pending", "submitted", "rejected", "expired"]) {
      expect(creditedSaving({ payment_status, amount: 12.67, fee: 0.2 })).toBe(0);
    }
    expect(creditedSaving({ payment_status: "verified", amount: 12.67, fee: 0.2 })).toBe(12.47);
  });
  it("uses the saved recharge number and operator", () => {
    expect(rechargeMeta({ mobile_number: "9876543210", operator: "Jio" })).toEqual({ mobile: "9876543210", operator: "Jio" });
    expect(rechargeMeta(null)).toEqual({ mobile: "—", operator: "—" });
  });
});