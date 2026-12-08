import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Smartphone, Laptop, Bike, GraduationCap, Wallet, Signal, Flame, Target, Gift, Eye, EyeOff, UserRound, Check } from "lucide-react";
import { AppShell } from "@/components/mba/AppShell";
import { goalsQuery, meQuery } from "@/components/mba/data";
import { useT, type Key } from "@/lib/i18n";
import { inr, liveStreak } from "@/lib/savings";

export const Route = createFileRoute("/_authenticated/home")({
  head: () => ({ meta: [
    { title: "Home – MBA Savings" },
    { name: "description", content: "Track your savings, streak, goals and rewards with MBA." },
    { property: "og:title", content: "Home – MBA Savings" },
    { property: "og:description", content: "Your personal savings dashboard for small daily savings and big goals." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: HomePage,
});

const modules: { to: string; key: Key; icon: typeof Smartphone; tint: string }[] = [
  { to: "/recharge", key: "recharge", tint: "bg-sky-100 text-sky-800", icon: Signal },
  { to: "/mobile", key: "mobile", tint: "bg-pink-100 text-pink-800", icon: Smartphone },
  { to: "/laptop", key: "laptop", tint: "bg-violet-100 text-violet-800", icon: Laptop },
  { to: "/bike", key: "bike", tint: "bg-amber-100 text-amber-800", icon: Bike },
  { to: "/college", key: "college", tint: "bg-emerald-100 text-emerald-800", icon: GraduationCap },
  { to: "/custom", key: "custom", tint: "bg-orange-100 text-orange-800", icon: Wallet },
];

function HomePage() {
  const { t } = useT();
  const { data: me } = useQuery(meQuery);
  const { data: goals = [] } = useQuery(goalsQuery);
  const [showTotal, setShowTotal] = useState(false);
  // Refund ho chuka paisa ab user ke paas wapas hai, isliye total saving me nahi gina jaata.
  const total = goals.filter((g) => g.status !== "refunded").reduce((s, g) => s + Number(g.saved_amount), 0);
  const active = goals.filter((g) => g.status === "active").length;
  const firstName = me?.profile?.full_name?.trim().split(/\s+/)[0]?.toUpperCase() || "USER";
  const stats = [
    { label: t("streak"), value: `${liveStreak(me?.streak)} Days`, icon: Flame, color: "text-gold" },
    { label: t("activeGoals"), value: active, icon: Target, color: "text-primary" },
    { label: t("rewards"), value: me?.rewards.length ?? 0, icon: Gift, color: "text-reward" },
  ];
  return (
    <AppShell>
      <section className="-mx-4 px-5 pb-1 pt-7 text-accent">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-5xl font-extrabold leading-none tracking-tight">MBA</h1>
            <p className="mt-1.5 text-sm font-bold">My Budget Assistant</p>
          </div>
          <div className="mt-5 flex max-w-[42%] shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-sm">
            <UserRound className="h-4 w-4 shrink-0" />
            <span className="truncate">{firstName}</span>
          </div>
        </div>
        <p className="mt-4 inline-flex max-w-full rounded-full bg-primary px-3.5 py-2 text-center text-[10px] font-bold leading-tight text-primary-foreground">{t("tagline")}</p>

        <div className="mt-7 grid grid-cols-4 divide-x divide-border/80 rounded-[1.25rem] bg-card px-1 py-5 shadow-card">
          <div className="flex min-w-0 flex-col items-center px-0.5 text-center">
            <button type="button" onClick={() => setShowTotal((visible) => !visible)} aria-label={showTotal ? "Hide total savings" : "Show total savings"} className="rounded-full p-0.5 text-success transition active:scale-90">
              {showTotal ? <Eye className="h-6 w-6" /> : <EyeOff className="h-6 w-6" />}
            </button>
            <p className="mt-2 text-[10px] font-semibold leading-tight">{t("totalSaving")}</p>
            <p className={`mt-2 whitespace-nowrap font-extrabold ${showTotal ? "text-[11px]" : "text-sm"}`}>{showTotal ? inr(total) : "₹••••••"}</p>
          </div>
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="flex min-w-0 flex-col items-center px-0.5 text-center">
              <Icon className={`h-6 w-6 ${color}`} />
              <p className="mt-2 text-[10px] font-semibold leading-tight">{label}</p>
              <p className="mt-2 whitespace-nowrap text-xs font-extrabold">{value}</p>
            </div>
          ))}
        </div>
      </section>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {modules.map(({ to, key, icon: I, tint }) => (
          <Link key={to} to={to} className={`flex items-center gap-3 rounded-2xl p-4 shadow-card transition active:scale-95 ${tint}`}>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-card/80"><I className="h-6 w-6" /></span>
            <span className="min-w-0 text-sm font-bold leading-tight">{t(key)}</span>
          </Link>
        ))}
      </div>
      <Link to="/custom" aria-label="Get Ready for Bigger Offers" className="mt-5 block rounded-[1.25rem] bg-promo p-3.5 text-primary-foreground shadow-card transition active:scale-[0.99]">
        <p className="mx-auto w-fit max-w-full rounded-full bg-gold px-4 py-2.5 text-center text-sm font-extrabold leading-tight text-accent">Get Ready for Bigger Offers! 🎁</p>
        <div className="mt-4 grid grid-cols-3 gap-1.5 text-[9px] font-bold">
          {["Exclusive Offers", "Special Rewards", "Exciting Surprises"].map((benefit) => (
            <span key={benefit} className="flex items-center justify-center gap-1 text-center">
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-gold text-accent"><Check className="h-2.5 w-2.5" strokeWidth={3} /></span>
              {benefit}
            </span>
          ))}
        </div>
        <p className="mt-4 rounded-lg bg-gold px-3 py-3 text-center text-[13px] font-extrabold leading-tight text-offer-foreground">Something BIG is coming to MBA… Stay Tuned!</p>
      </Link>
      <p className="mt-6 text-center text-sm font-semibold text-primary">{t("tagline")}</p>
    </AppShell>
  );
}
