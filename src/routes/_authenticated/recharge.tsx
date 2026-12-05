import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/mba/AppShell";
import { configQuery, meQuery, productsQuery } from "@/components/mba/data";
import { createGoal } from "@/lib/goals.functions";
import { inr, moduleFee, productDaily, round2 } from "@/lib/savings";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Gift, ReceiptText } from "lucide-react";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/recharge")({
  head: () => ({
    meta: [
      { title: "Mobile Recharge Saving – MBA" },
      {
        name: "description",
        content:
          "Pick your Jio, Airtel, Vi or BSNL plan and save a little every day for your next recharge.",
      },
      { property: "og:title", content: "Mobile Recharge Saving – MBA" },
      {
        property: "og:description",
        content: "Save daily for your next Jio, Airtel, Vi or BSNL recharge.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RechargePage,
});

const OPERATORS = ["Jio", "Airtel", "Vi", "BSNL"] as const;
const OP_UI = {
  Jio: { mark: "J", cls: "bg-op-jio text-op-jio-foreground" },
  Airtel: { mark: "A", cls: "bg-op-airtel text-op-airtel-foreground" },
  Vi: { mark: "V", cls: "bg-op-vi text-op-vi-foreground" },
  BSNL: { mark: "B", cls: "bg-op-bsnl text-op-bsnl-foreground" },
};
const dataOf = (p: { name: string }) =>
  p.name.match(/(\d+(?:\.\d+)?)\s*GB\s*\/\s*day/i)?.[1]?.concat(" GB/Day") ?? null;

// Server (createGoal) admin ka display_daily override maanta hai, isliye screen pe bhi wahi productDaily; warna dikhta kuch aur, katta kuch aur.
const dailyOf = (p: {
  price: number | string;
  duration_days: number;
  display_daily: number | string | null;
}) =>
  productDaily({
    price: Number(p.price),
    duration_days: p.duration_days,
    display_daily: p.display_daily == null ? null : Number(p.display_daily),
  });

function RechargePage() {
  const { t, lang } = useT();
  const { data = [] } = useQuery(productsQuery("recharge"));
  const { data: cfg } = useQuery(configQuery);
  const { data: me } = useQuery(meQuery);
  const live = data.filter((p) => p.enabled);
  const [op, setOp] = useState<(typeof OPERATORS)[number]>("Jio");
  const [filter, setFilter] = useState("popular");
  const [pid, setPid] = useState<string | null>(null);
  const [mobile, setMobile] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const create = useServerFn(createGoal);
  const nav = useNavigate();
  const opPlans = live.filter((p) => p.brand === op);
  const validities = [...new Set(opPlans.map((p) => p.duration_days))].sort((a, b) => a - b);
  const num = mobile ?? me?.profile?.mobile_number ?? "";
  const checkedOn = cfg?.["recharge_checked_on"];
  const fee = moduleFee("recharge", cfg);

  const go = async (id: string) => {
    if (busy) return;
    if (!/^[6-9]\d{9}$/.test(num)) {
      toast.error("Enter a valid 10-digit mobile number");
      return;
    }
    setPid(id);
    setBusy(true);
    try {
      const g = await create({ data: { kind: "product", productId: id, mobileNumber: num } });
      nav({ to: "/goals/$goalId", params: { goalId: g.id }, search: { pay: true } });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const ui = OP_UI[op];
  const shown = opPlans.filter((p) =>
    filter === "popular"
      ? true
      : filter.endsWith("d")
        ? p.duration_days === Number(filter.slice(0, -1))
        : dataOf(p) === filter,
  );
  const chips = [
    ["popular", "Popular Plans"],
    ...validities.map((d) => [`${d}d`, `${d} Days`]),
    ...[...new Set(opPlans.map(dataOf).filter((d): d is string => d !== null))].map((d) => [d, d]),
  ] as [string, string][];

  return (
    <AppShell title={t("recharge")} back>
      <div className="mb-4 flex justify-end">
        <Button variant="outline" asChild><Link to="/recharge-history"><ReceiptText />{lang === "hi" ? "लेन-देन इतिहास" : "Payment history"}</Link></Button>
      </div>
      {cfg?.["offer_text"] && (
        <div className="mb-4 flex items-start gap-3 rounded-2xl border border-gold bg-offer p-3">
          <Gift className="mt-0.5 h-5 w-5 shrink-0 text-offer-foreground" />
          <p className="text-sm font-bold text-offer-foreground">{cfg["offer_text"]}</p>
        </div>
      )}
      <div className="mb-4 flex items-center gap-3 rounded-2xl bg-card p-3 shadow-card">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg font-extrabold ${ui.cls}`}
        >
          {ui.mark}
        </span>
        <div className="min-w-0 flex-1">
          <label htmlFor="rnum" className="block text-xs text-muted-foreground">
            Mobile number
          </label>
          <input
            id="rnum"
            inputMode="numeric"
            maxLength={10}
            placeholder="Enter 10-digit number"
            value={num}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
            className="w-full bg-transparent text-lg font-bold outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>
      <p className="mb-2 text-base font-bold text-accent">Select Operator</p>
      <div className="grid grid-cols-4 gap-2">
        {OPERATORS.map((o) => {
          const u = OP_UI[o];
          const on = op === o;
          return (
            <Button
              variant="outline"
              aria-pressed={op === o}
              key={o}
              onClick={() => {
                setOp(o);
                setFilter("popular");
                setPid(null);
              }}
              className={`relative flex h-auto flex-col items-center gap-1 rounded-2xl border-2 bg-card py-3 ${on ? "border-accent" : "border-transparent shadow-card"}`}
            >
              {on && <CheckCircle2 className="absolute right-1 top-1 h-4 w-4 text-accent" />}
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full font-extrabold ${u.cls}`}
              >
                {u.mark}
              </span>
              <span className="text-xs font-bold">{o}</span>
            </Button>
          );
        })}
      </div>
      <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {chips.map(([k, l]) => (
          <Button
            variant="outline"
            aria-pressed={filter === k}
            key={k}
            onClick={() => {
              setFilter(k);
              setPid(null);
            }}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold ${filter === k ? "border-accent bg-accent text-accent-foreground" : "bg-card text-muted-foreground"}`}
          >
            {l}
          </Button>
        ))}
      </div>
      <div className="mt-4 space-y-4">
        {shown.map((p) => {
          const d = dailyOf(p);
          const total = round2(Number(p.price) + fee * p.duration_days);
          return (
            <div
              key={p.id}
              className={`rounded-3xl bg-card p-4 shadow-card ${pid === p.id ? "ring-2 ring-accent" : ""}`}
            >
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                <div className="min-w-0">
                  <p className="text-2xl font-extrabold text-accent">
                    {inr(Number(p.price))}
                    {/5g/i.test(p.name) && (
                      <span className="ml-2 rounded bg-success/15 px-1.5 py-0.5 align-middle text-[10px] font-bold text-success">
                        5G
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">Validity: {p.duration_days} Days</p>
                </div>
                <span className={`rounded-lg px-2 py-1 text-xs font-bold ${ui.cls}`}>{op}</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Data</p>
                  <p className="font-bold">{dataOf(p) ?? p.name}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Validity</p>
                  <p className="font-bold">{p.duration_days} Days</p>
                </div>
              </div>
              {dataOf(p) && (
                <p className="mt-3 text-xs font-medium text-muted-foreground">{p.name}</p>
              )}
              <div className="mt-3 space-y-1.5 rounded-2xl bg-muted/60 p-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Original Recharge Price</span>
                  <span>{inr(Number(p.price))}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Fees over {p.duration_days} days</span>
                  <span className="text-success">+{inr(round2(fee * p.duration_days))}</span>
                </div>
                <div className="flex justify-between border-t pt-1.5 font-bold">
                  <span>Plan + fees</span>
                  <span className="text-lg text-primary">{inr(total)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Daily saving + fee</span>
                  <span>
                    {inr(d)} + {inr(fee)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Daily Total</span>
                  <span className="font-bold">{inr(round2(d + fee))}</span>
                </div>
              </div>
              <Button
                disabled={busy}
                onClick={() => go(p.id)}
                className="mt-3 h-12 w-full rounded-2xl bg-accent text-base font-bold text-accent-foreground hover:bg-accent/90"
              >
                {busy && pid === p.id ? "…" : "SELECT PLAN"}
              </Button>
            </div>
          );
        })}
        {!shown.length && (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No plans for {op} right now.
          </p>
        )}
      </div>
      {checkedOn && (
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Plans checked on{" "}
          {new Date(checkedOn).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
          . Plans can differ by state; check before recharging.
        </p>
      )}
    </AppShell>
  );
}
