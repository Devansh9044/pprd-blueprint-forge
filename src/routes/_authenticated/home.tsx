import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Smartphone, Laptop, Bike, GraduationCap, Wallet, Signal, Flame, Target, Gift } from "lucide-react";
import { AppShell } from "@/components/mba/AppShell";
import { goalsQuery, meQuery } from "@/components/mba/data";
import { useT, type Key } from "@/lib/i18n";
import { inr, liveStreak } from "@/lib/savings";
import logo from "@/assets/mba-logo.png";

export const Route = createFileRoute("/_authenticated/home")({
  head: () => ({ meta: [{ title: "Home – MBA Savings" }, { name: "description", content: "Your MBA savings dashboard." }] }),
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
  // Refund ho chuka paisa ab user ke paas wapas hai, isliye total saving me nahi gina jaata.
  const total = goals.filter((g) => g.status !== "refunded").reduce((s, g) => s + Number(g.saved_amount), 0);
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
        {modules.map(({ to, key, icon: I, tint }) => (
          <Link key={to} to={to} className={`flex items-center gap-3 rounded-2xl p-4 shadow-card transition active:scale-95 ${tint}`}>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-card/80"><I className="h-6 w-6" /></span>
            <span className="min-w-0 text-sm font-bold leading-tight">{t(key)}</span>
          </Link>
        ))}
      </div>
      <Link to="/custom" className="mt-5 flex items-center gap-4 rounded-3xl bg-linear-to-r from-violet-600 to-fuchsia-500 p-5 text-white shadow-card">
        <Gift className="h-12 w-12 shrink-0" />
        <span className="min-w-0">
          <span className="block font-display text-lg font-extrabold">Get Ready for Bigger Offers!</span>
          <span className="block text-sm opacity-90">Save daily and unlock rewards</span>
        </span>
      </Link>
      <p className="mt-6 text-center text-sm font-semibold text-primary">{t("tagline")}</p>
    </AppShell>
  );
}
