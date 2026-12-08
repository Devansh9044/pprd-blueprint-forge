import { Link, useRouter } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ArrowLeft, Home, Target, Gift, UserRound, History } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useT } from "@/lib/i18n";
import { meQuery } from "./data";

export function AppShell({ title, back, children }: { title?: string; back?: boolean; children: ReactNode }) {
  const { t } = useT();
  const router = useRouter();
  useQuery(meQuery);
  const items = [
    { to: "/home", icon: Home, label: t("home") },
    { to: "/goals", icon: Target, label: t("goals") },
    { to: "/recharge-history", icon: History, label: t("history") },
    { to: "/rewards", icon: Gift, label: t("rewards") },
    { to: "/settings", icon: UserRound, label: t("profile") },
  ] as const;
  return (
    <div className="mx-auto min-h-screen max-w-md bg-background pb-28">
      {title && (
        <header className="sticky top-0 z-10 flex items-center gap-3 bg-background/90 px-4 py-4 backdrop-blur">
          {back && <button onClick={() => router.history.back()} aria-label="Back" className="rounded-full bg-card p-2 shadow-card"><ArrowLeft className="h-5 w-5 text-accent" /></button>}
          <h1 className="text-2xl font-bold text-accent">{title}</h1>
        </header>
      )}
      <div className="px-4">{children}</div>
      <nav aria-label="Main navigation" className="fixed bottom-0 left-1/2 z-20 flex w-full max-w-md -translate-x-1/2 items-start justify-around bg-background px-1 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        {items.map(({ to, icon: Icon, label }) => (
          <Link key={to} to={to} className="flex min-w-0 flex-1 flex-col items-center gap-1 px-1 py-1 text-[11px] font-medium text-muted-foreground transition-colors"
            activeProps={{ className: "text-primary font-semibold" }}>
            <Icon className={`h-6 w-6 ${to === "/home" ? "fill-current" : ""}`} strokeWidth={to === "/home" ? 2.2 : 1.9} />
            <span className="truncate">{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
