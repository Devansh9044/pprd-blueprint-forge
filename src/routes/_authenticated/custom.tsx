import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/mba/AppShell";
import { configQuery, goalsQuery, meQuery, txQuery } from "@/components/mba/data";
import { createGoal } from "@/lib/goals.functions";
import { parseCustomTarget, validateCustomAmount, inr, liveStreak, moduleFee, round2 } from "@/lib/savings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useT } from "@/lib/i18n";
import { Trophy } from "lucide-react";

export const Route = createFileRoute("/_authenticated/custom")({
  head: () => ({ meta: [{ title: "Custom Saving – MBA" }, { name: "description", content: "Pick your own daily amount and pay by UPI QR." }] }),
  component: CustomPage,
});

function CustomPage() {
  const { t } = useT();
  const { data: cfg } = useQuery(configQuery);
  const rawMin = Number(cfg?.["custom_min"] ?? 10), rawMax = Number(cfg?.["custom_max"] ?? 10000);
  const min = Number.isFinite(rawMin) && rawMin > 0 ? rawMin : 10;
  const max = Number.isFinite(rawMax) && rawMax >= min ? rawMax : 10000;
  const [name, setName] = useState("");
  const [daily, setDaily] = useState("50");
  const [target, setTarget] = useState("");
  const [busy, setBusy] = useState(false);
  const create = useServerFn(createGoal);
  const nav = useNavigate();
  const err = validateCustomAmount(daily, min, max);
  const targetErr = parseCustomTarget(target, Number(daily)) === "invalid" ? "Enter a valid target amount, or leave it empty" : null;
  const fee = moduleFee("custom", cfg);
  const { data: goals = [] } = useQuery(goalsQuery);
  const { data: tx = [] } = useQuery(txQuery);
  const { data: me } = useQuery(meQuery);
  const customGoals = goals.filter((g) => g.module === "custom");
  const ids = new Set(customGoals.map((g) => g.id));
  const saved = customGoals.reduce((s, g) => s + Number(g.saved_amount), 0);
  const paid = tx.filter((x) => ids.has(x.goal_id) && x.payment_status === "verified");
  const today = new Date().toDateString();
  const todaySaved = paid.filter((x) => new Date(x.created_at).toDateString() === today).reduce((s, x) => s + Number(x.amount) - Number(x.fee ?? 0), 0);
  const milestone = 20000;
  const go = async () => {
    if (busy) return;
    setBusy(true);
    try { const g = await create({ data: { kind: "custom", name, target, daily } }); nav({ to: "/goals/$goalId", params: { goalId: g.id }, search: { pay: true } }); }
    catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <AppShell title={t("custom")} back>
      <div className="mb-3 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-center">
        <p className="text-sm font-semibold">Save Regularly for 90 Days</p>
        <p className="font-bold text-orange-600">Get a Chance to Win an iPhone 17!</p>
      </div>
      <section className="mb-4 rounded-3xl bg-[#14325c] p-5 text-white shadow-card">
        <div className="flex items-start justify-between"><div><p className="text-xs font-semibold text-amber-300">Total Custom Savings</p><p className="font-display text-4xl font-extrabold">{inr(saved)}</p></div><Trophy className="h-7 w-7 text-amber-300" /></div>
        <div className="mt-4 grid grid-cols-3 text-xs opacity-90">
          <div><p>Today's Saving</p><p className="text-base font-bold">{inr(round2(todaySaved))}</p></div>
          <div className="text-center"><p>Completed</p><p className="text-base font-bold">{paid.length} Payments</p></div>
          <div className="text-right"><p>Day Streak</p><p className="text-base font-bold text-amber-300">{liveStreak(me?.streak)} Days</p></div>
        </div>
        <p className="mt-4 text-xs opacity-80">Active Progress (Milestone: {inr(milestone)})</p>
        <div className="mt-2 h-1.5 rounded-full bg-white/20"><div className="h-full rounded-full bg-amber-300" style={{ width: `${Math.min(100, (saved / milestone) * 100)}%` }} /></div>
        <Link to="/goals" className="mt-3 block text-right text-xs font-bold text-amber-300">View Saving History →</Link>
      </section>
      <div className="space-y-4 rounded-3xl bg-card p-5 shadow-card">
        <div className="space-y-1"><Label>Name (optional)</Label><Input placeholder="e.g. My Savings" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="space-y-1"><Label>Target amount (₹) – optional</Label><Input inputMode="decimal" placeholder="No target – just keep saving" value={target} onChange={(e) => setTarget(e.target.value)} /><p className="text-xs text-muted-foreground">Khaali chhodein to bina goal ke paisa jama hota rahega.</p>{targetErr && <p className="text-xs text-destructive">{targetErr}</p>}</div>
        <div className="space-y-2">
          <Label>Daily amount</Label>
          <div className="grid grid-cols-5 gap-2">
            {[10, 20, 30, 50, 100, 200, 500, 1000, 1100, 1200].filter((a) => a >= min && a <= max).map((a) => (
              <button key={a} onClick={() => setDaily(String(a))} className={`rounded-xl border py-2 text-sm font-bold ${daily === String(a) ? "border-primary bg-primary text-primary-foreground" : ""}`}>₹{a}{fee > 0 && <span className="block text-[10px] font-medium opacity-75">+ {inr(fee)}</span>}</button>
            ))}
          </div>
          <Input inputMode="decimal" value={daily} onChange={(e) => setDaily(e.target.value)} />
          <p className={`text-xs ${err ? "text-destructive" : "text-muted-foreground"}`}>{err ?? `Allowed ${inr(min)} – ${inr(max)}`}</p>
          {!err && fee > 0 && <p className="rounded-xl bg-primary-soft p-2 text-sm">You pay <b>{inr(round2(Number(daily) + fee))}</b> a day: {inr(Number(daily))} saving + {inr(fee)} fee.</p>}
        </div>
        <Button disabled={!!err || !!targetErr || busy} onClick={go} className="h-12 w-full rounded-xl text-base font-bold">Pay now</Button>
        <p className="text-center text-xs text-muted-foreground">PhonePe, Google Pay, Paytm, CRED, BHIM, Amazon Pay, Scan QR or UPI ID</p>
      </div>
    </AppShell>
  );
}
