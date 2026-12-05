import { round2 } from "./savings";

export const RECHARGE_PAGE_SIZE = 25;

export function effectivePaymentStatus(payment: { payment_status: string; expires_at: string }, now = Date.now()) {
  return payment.payment_status === "pending" && new Date(payment.expires_at).getTime() <= now
    ? "expired" : payment.payment_status;
}

export function creditedSaving(payment: { payment_status: string; amount: number; fee: number }) {
  return payment.payment_status === "verified" ? round2(payment.amount - payment.fee) : 0;
}

export function rechargeMeta(meta: unknown): { mobile: string; operator: string } {
  if (!meta || typeof meta !== "object" || Array.isArray(meta)) return { mobile: "—", operator: "—" };
  const record = meta as Record<string, unknown>;
  return {
    mobile: typeof record["mobile_number"] === "string" ? record["mobile_number"] : "—",
    operator: typeof record["operator"] === "string" ? record["operator"] : "—",
  };
}