import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Smartphone, Laptop, Bike, GraduationCap, Wallet, Signal, ChevronRight, Flame, Target, Gift } from "lucide-react";
import { AppShell } from "@/components/mba/AppShell";
import { goalsQuery, meQuery } from "@/components/mba/data";
import { useT, type Key } from "@/lib/i18n";
import { inr, liveStreak } from "@/lib/savings";
import logo from "@/assets/mba-logo.png";

export const Route = createFileRoute("/_authenticated/home")({
  head: () => ({ meta: [{ title: "Home – MBA Savings" }, { name: "description", content: "Your MBA savings dashboard." }] }),
  component: HomePage,
});

const modules: { to: string; key: Key; icon: typeof Smartphone; sub: string; bg: string }[] = [
  { to: "/recharge", key: "recharge", icon: Signal, sub: "Recharge & win another recharge", bg: "bg-sky-50" },
  { to: "/mobile", key: "mobile", icon: Smartphone, sub: "Save for your new phone", bg: "bg-green-50" },
  { to: "/laptop", key: "laptop", icon: Laptop, sub: "Buy your dream laptop", bg: "bg-fuchsia-50" },
  { to: "/bike", key: "bike", icon: Bike, sub: "Ride towards your dreams", bg: "bg-amber-50" },
  { to: "/college", key: "college", icon: GraduationCap, sub: "Build your bright future", bg: "bg-teal-50" },
  { to: "/custom", key: "custom", icon: Wallet, sub: "Save for what you want", bg: "bg-rose-50" },
];

function HomePage() {
  const { t } = useT();
  const { data: me } = useQuery(meQuery);
  const { data: goals = [] } = useQuery(goalsQuery);
  const total = goals.reduce((s, g) => s + Number(g.saved_amount), 0);
  const active = goals.filter((g) => g.status === "active").length;
  const stats = [
    { label: t("streak"), value: liveStreak(me?.streak), icon: Flame },
    { label: t("activeGoals"), value: active, icon: Target },
    { label: t("rewards"), value: me?.rewards.length ?? 0, icon: Gift },
  ];
  return (
    <AppShell>
      <section className="-mx-4 rounded-b-3xl bg-hero px-5 pb-6 pt-6 text-primary-foreground">
        <div className="flex items-center justify-between">
          <p className="text-lg">{t("hello")}, <b>{me?.profile?.full_name?.split(" ")[0] || "User"}</b> 👋</p>
          <img src={logo} alt="MBA" width={1024} height={1024} className="h-10 w-10 rounded-xl bg-card" />
        </div>
        <p className="mt-4 text-sm opacity-80">{t("totalSaving")}</p>
        <p className="font-display text-4xl font-extrabold">{inr(total)}</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {stats.map(({ label, value, icon: I }) => (
            <div key={label} className="rounded-2xl bg-primary-foreground/15 p-2 text-center">
              <I className="mx-auto h-4 w-4" /><p className="text-xl font-bold">{value}</p><p className="text-[11px] opacity-85">{label}</p>
            </div>
          ))}
        </div>
      </section>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {modules.map(({ to, key, icon: I, sub, bg }) => (
          <Link key={to} to={to} className={`flex min-h-24 items-center gap-2 rounded-2xl ${bg} p-3 shadow-card transition active:scale-95`}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-card"><I className="h-5 w-5 text-accent" /></span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-bold leading-tight">{t(key)}</span><span className="block text-[11px] leading-tight text-muted-foreground">{sub}</span></span>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
          </Link>
        ))}
      </div>
      <section className="mt-5 rounded-2xl bg-linear-to-br from-indigo-950 via-purple-800 to-indigo-950 p-4 text-center text-white shadow-card">
        <p className="mx-auto inline-block rounded-full bg-amber-300 px-4 py-2 font-bold text-indigo-950">Get Ready for Bigger Offers! 🎁</p>
        <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] font-semibold">
          {["Exclusive Offers", "Special Rewards", "Exciting Surprises"].map((x) => <span key={x}>✅ {x}</span>)}
        </div>
        <p className="mt-3 rounded-xl bg-amber-400 px-3 py-2 text-sm font-bold text-red-800">Something BIG is coming to MBA… Stay Tuned!</p>
      </section>
      <p className="mt-6 text-center text-sm font-semibold text-primary">{t("tagline")}</p>
    </AppShell>
  );
}
