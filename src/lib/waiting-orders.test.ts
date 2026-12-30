import { describe, expect, it } from "vitest";
import { isWaitingInvoice, waitingByUser, waitingFromRows } from "@/lib/waiting-orders";

const row = (over: Record<string, unknown>) => ({ id: "o1", user_id: "u1", plan_key: "personal", purchase_type: "one_time", seconds: 20, created_at: "2026-12-30T12:00:00Z", status: "pending", stripe_session_id: "in_123", ...over });

describe("orders whose invoice is waiting for payment", () => {
  it("counts only a pending order that carries an invoice", () => {
    expect(isWaitingInvoice(row({}))).toBe(true);
    for (const over of [{ status: "paid" }, { status: "failed" }, { status: "expired" }, { stripe_session_id: null }, { stripe_session_id: "cs_test_1" }]) expect(isWaitingInvoice(row(over))).toBe(false);
  });

  it("lists them newest first and counts them per client", () => {
    const list = waitingFromRows([row({ id: "old", created_at: "2026-12-01T10:00:00Z" }), row({ id: "paid", status: "paid" }), row({ id: "new", purchase_type: "subscription", plan_key: "pro", user_id: "u2" })]);
    expect(list.map((o) => o.id)).toEqual(["new", "old"]);
    expect(list[0]).toMatchObject({ planKey: "pro", oneTime: false, userId: "u2" });
    expect([...waitingByUser(list)]).toEqual([["u2", 1], ["u1", 1]]);
    expect(waitingFromRows(null)).toEqual([]);
  });
});
