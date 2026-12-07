import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { AppShell } from "@/components/mba/AppShell";
import { PayDialog } from "@/components/mba/PayDialog";
import { goalsQuery, txQuery, PAYMENT_STATUS } from "@/components/mba/data";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { inr, round2 } from "@/lib/savings";
import { deleteGoal } from "@/lib/goals.functions";
import { useT } from "@/lib/i18n";
import { LEGAL } from "@/lib/legal";

export const Route = createFileRoute("/_authenticated/goals/$goalId")({
  validateSearch: (s: Record<string, unknown>) => ({ pay: s["pay"] === true || s["pay"] === "true" }),
  head: () => ({ meta: [{ title: "Goal – MBA" }, { name: "description", content: "Your saving goal progress." }] }),
  component: GoalPage,
});

// Refund wale naye DB functions abhi generated types me nahi hain, isliye rpc ko seedha is tarah call karte hain.
type RpcResult = { data: unknown; error: { message: string } | null };
const rpc = (fn: string, args: Record<string, unknown>) =>
  (supabase as unknown as { rpc: (f: string, a: Record<string, unknown>) => Promise<RpcResult> }).rpc(fn, args);
const UPI_RE = /^[A-Za-z0-9._-]{2,255}@[A-Za-z][A-Za-z0-9._-]{1,64}$/;

function GoalPage() {
  const { goalId } = Route.useParams();
  const { pay } = Route.useSearch();
  const { t } = useT();
  const qc = useQueryClient();
  const nav = Route.useNavigate();
  const del = useServerFn(deleteGoal);
  const [deleting, setDeleting] = useState(false);
  const [open, setOpen] = useState(pay);
  const [payAmt, setPayAmt] = useState<string | null>(null);
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundBusy, setRefundBusy] = useState(false);
  const [refundUpi, setRefundUpi] = useState("");
  const [refundReason, setRefundReason] = useState("");
  const { data: goals, isLoading } = useQuery(goalsQuery);
  const { data: tx = [] } = useQuery(txQuery);
  const g = goals?.find((x) => x.id === goalId);
  if (isLoading) return <AppShell title="…" back><p /></AppShell>;
  if (!g) return <AppShell title="Goal" back><p className="py-10 text-center text-muted-foreground">Goal not found.</p></AppShell>;
  const openEnded = g.goal_amount == null;
  const saved = Number(g.saved_amount), total = openEnded ? Infinity : Number(g.goal_amount);
  const pct = openEnded ? 0 : Math.min(100, (saved / total) * 100);
  const fee = Number(g.fee_per_day ?? 0);
  const today = round2(Math.min(Number(g.daily_saving), round2(total - saved)) + fee);
  const canRefund = saved > 0 && (g.status === "active" || g.status === "paused" || (g.status === "completed" && !g.fulfilled_at));
  const togglePause = async () => {
    const { error } = await supabase.from("saving_goals").update({ status: g.status === "paused" ? "active" : "paused" }).eq("id", g.id);
    if (error) toast.error(error.message); else qc.invalidateQueries({ queryKey: ["goals"] });
  };
  const removeGoal = async () => {
    if (deleting) return;
    if (!window.confirm("Delete this goal? This cannot be undone.")) return;
    setDeleting(true);
    try {
      await del({ data: { goalId: g.id } });
      toast.success("Goal deleted");
      nav({ to: "/goals", replace: true });
      qc.invalidateQueries();
    } catch (e) { toast.error((e as Error).message); setDeleting(false); }
  };
  const requestRefund = async () => {
    if (refundBusy) return;
    const upi = refundUpi.trim();
    if (!UPI_RE.test(upi)) { toast.error("Enter a valid UPI ID like yourname@ybl"); return; }
    if (!window.confirm(`Cancel this goal and ask for a refund of ${inr(saved)}? The goal will be closed and you cannot pay for it any more.`)) return;
    setRefundBusy(true);
    const { error } = await rpc("request_goal_refund", { _goal_id: g.id, _upi: upi, _reason: refundReason.trim() });
    setRefundBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Refund requested");
    setRefundOpen(false); setRefundUpi(""); setRefundReason("");
    qc.invalidateQueries();
  };
  const withdrawRefund = async () => {
    if (refundBusy) return;
    if (!window.confirm("Withdraw the refund request and keep saving for this goal?")) return;
    setRefundBusy(true);
    const { error } = await rpc("withdraw_goal_refund", { _goal_id: g.id });
    setRefundBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Refund request withdrawn");
    qc.invalidateQueries();
  };
  const rows = [
    ["Daily saving", inr(Number(g.daily_saving))], ...(fee > 0 ? [["Service fee / day", inr(fee)]] : []), ["Remaining", openEnded ? "No target" : inr(round2(total - saved))],
    ["Started", g.start_date], ["Target date", g.end_date ?? "—"], ["Status", g.status.replace("_", " ")],
    ...((g.meta as Record<string, string>)?.["mobile_number"] ? [["Mobile", (g.meta as Record<string, string>)["mobile_number"]]] : []),
  ];
  return (
    <AppShell title={g.goal_name} back>
      <div className="rounded-3xl bg-hero p-5 text-primary-foreground">
        <p className="text-sm opacity-80">Saved</p>
        <p className="text-4xl font-extrabold font-display">{inr(saved)}</p>
        {openEnded ? <p className="text-sm opacity-90">No target – keep saving</p> : <>
        <p className="text-sm opacity-90">of {inr(total)} · {pct.toFixed(1)}%</p>
        <Progress value={pct} className="mt-3 h-3 bg-primary-foreground/25" /></>}
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-2">
        {rows.map(([k, v]) => (<div key={k} className="rounded-2xl bg-card p-3 shadow-card"><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-bold capitalize">{v}</dd></div>))}
      </dl>
      {g.module === "recharge" && g.status === "completed" && (
        <div className={`mt-4 rounded-2xl p-4 text-sm ${g.fulfilled_at ? "bg-success/10" : "bg-primary-soft"}`}>
          {g.fulfilled_at
            ? <>✅ Recharge done on <b>{new Date(g.fulfilled_at).toLocaleDateString("en-IN")}</b>. Reference: <b className="font-mono">{g.fulfilled_ref}</b></>
            : <>🎉 Saving complete! We will recharge <b>{(g.meta as Record<string, string>)?.["mobile_number"]}</b> soon. You'll see the reference number here.</>}
        </div>
      )}
      {g.module !== "recharge" && g.status === "completed" && (
        <div className={`mt-4 rounded-2xl p-4 text-sm ${g.fulfilled_at ? "bg-success/10" : "bg-primary-soft"}`}>
          {g.fulfilled_at
            ? <>✅ Completed on <b>{new Date(g.fulfilled_at).toLocaleDateString("en-IN")}</b>. Reference: <b className="font-mono">{g.fulfilled_ref}</b></>
            : <>🎉 Saving complete! We will contact you on your registered mobile number or email to complete your purchase or refund your saved amount, as you choose.</>}
        </div>
      )}
      {g.status === "refund_requested" && (
        <div className="mt-4 space-y-2 rounded-2xl bg-primary-soft p-4 text-sm">
          <p>⏳ Refund of <b>{inr(saved)}</b> requested. We will send it to the UPI ID you gave within {LEGAL.refundDays} working days. You can't pay for this goal now.</p>
          <Button variant="outline" disabled={refundBusy} onClick={withdrawRefund} className="w-full rounded-xl">Withdraw refund request</Button>
        </div>
      )}
      {g.status === "refunded" && (
        <div className="mt-4 rounded-2xl bg-success/10 p-4 text-sm">
          ✅ Refunded <b>{inr(saved)}</b>{g.fulfilled_at ? <> on <b>{new Date(g.fulfilled_at).toLocaleDateString("en-IN")}</b></> : null}. Reference: <b className="font-mono">{g.fulfilled_ref}</b>
        </div>
      )}
      {g.status === "active" && openEnded && (() => {
        const amt = payAmt ?? String(g.daily_saving);
        const n = Number(amt), ok = /^\d+(\.\d{1,2})?$/.test(amt.trim()) && n > 0;
        return (
          <div className="mt-4 space-y-2 rounded-2xl bg-card p-4 shadow-card">
            <p className="text-sm font-semibold">Aaj kitna jama karein?</p>
            <div className="grid grid-cols-5 gap-2">
              {[10, 20, 50, 100, 200, 500, 1000].map((a) => (
                <button key={a} onClick={() => setPayAmt(String(a))} className={`rounded-xl border py-2 text-sm font-bold ${amt === String(a) ? "border-primary bg-primary text-primary-foreground" : ""}`}>₹{a}</button>
              ))}
            </div>
            <Input inputMode="decimal" value={amt} onChange={(e) => setPayAmt(e.target.value)} placeholder="Apna amount likhein" />
            <Button disabled={!ok} onClick={() => setOpen(true)} className="h-12 w-full rounded-xl text-base font-bold">{t("payToday")} · {ok ? inr(round2(n + fee)) : "—"}</Button>
            {ok && fee > 0 && <p className="text-xs text-muted-foreground">{inr(n)} saving + {inr(fee)} fee</p>}
          </div>
        );
      })()}
      {g.status === "active" && !openEnded && <Button onClick={() => setOpen(true)} className="mt-4 h-12 w-full rounded-xl text-base font-bold">{t("payToday")} · {inr(today)}</Button>}
      {(g.status === "active" || g.status === "paused") && <Button variant="outline" onClick={togglePause} className="mt-2 w-full rounded-xl">{g.status === "paused" ? "Resume goal" : "Pause goal"}</Button>}
      {g.status !== "completed" && saved === 0 && <Button variant="outline" disabled={deleting} onClick={removeGoal} className="mt-2 w-full rounded-xl text-destructive">Delete goal</Button>}
      {canRefund && !refundOpen && <Button variant="outline" onClick={() => setRefundOpen(true)} className="mt-2 w-full rounded-xl text-destructive">Cancel goal &amp; request refund</Button>}
      {canRefund && refundOpen && (
        <div className="mt-2 space-y-2 rounded-2xl bg-card p-4 text-sm shadow-card">
          <p className="font-bold">Cancel goal and get {inr(saved)} back</p>
          <p className="text-xs text-muted-foreground">We refund your saved amount within {LEGAL.refundDays} working days. Service fees you already paid are not refunded. The goal will be closed.</p>
          <label className="block text-xs">UPI ID for the refund (the account you paid from)
            <Input placeholder="yourname@ybl" value={refundUpi} autoCapitalize="none" autoCorrect="off" onChange={(e) => setRefundUpi(e.target.value)} />
          </label>
          <label className="block text-xs">Reason (optional)
            <Input maxLength={200} value={refundReason} onChange={(e) => setRefundReason(e.target.value)} />
          </label>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1 rounded-xl" disabled={refundBusy} onClick={() => setRefundOpen(false)}>Keep goal</Button>
            <Button className="flex-1 rounded-xl" disabled={refundBusy} onClick={requestRefund}>Request refund</Button>
          </div>
        </div>
      )}
      <h2 className="mb-2 mt-6 text-lg font-bold text-accent">{t("history")}</h2>
      <div className="space-y-2">
        {tx.filter((x) => x.goal_id === g.id && ["verified", "submitted", "rejected"].includes(x.payment_status)).map((x) => (
          <div key={x.id} className="flex items-center justify-between rounded-xl bg-card p-3 text-sm shadow-card">
            <span>{new Date(x.verified_at ?? x.submitted_at ?? x.created_at).toLocaleDateString("en-IN")}{x.payment_status !== "verified" && <span className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-semibold ${x.payment_status === "rejected" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"}`}>{PAYMENT_STATUS[x.payment_status]}</span>}</span>
            <b className={x.payment_status === "verified" ? "text-success" : "text-muted-foreground"}>{x.payment_status === "verified" ? "+" : ""}{inr(round2(Number(x.amount) - Number(x.fee ?? 0)))}</b>
          </div>
        ))}
      </div>
      <PayDialog goalId={g.id} amount={openEnded ? (payAmt ?? String(g.daily_saving)) : undefined} open={open} onOpenChange={(o) => { setOpen(o); if (!o && pay) nav({ search: { pay: false }, replace: true }); }} />
    </AppShell>
  );
}
