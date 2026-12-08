import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import {
  ChevronRight,
  FileText,
  Flame,
  Gift,
  History,
  Languages,
  LogOut,
  ShieldCheck,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/mba/AppShell";
import { meQuery } from "@/components/mba/data";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useT } from "@/lib/i18n";
import { liveStreak } from "@/lib/savings";
import { DeleteAccountPanel } from "@/components/mba/DeleteAccount";
import { InstallApp } from "@/components/mba/InstallApp";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: "Profile & Settings – MBA Savings" },
      {
        name: "description",
        content: "Manage your MBA profile, language, saving history and account preferences.",
      },
      { property: "og:title", content: "Profile & Settings – MBA Savings" },
      {
        property: "og:description",
        content: "Your profile, language and savings account preferences in MBA.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsPage,
});

const Row = ({
  icon: I,
  label,
  to,
  onClick,
  right,
}: {
  icon: typeof User;
  label: string;
  to?: "/goals" | "/rewards" | "/admin" | "/privacy" | "/terms";
  onClick?: () => void;
  right?: ReactNode;
}) => {
  const inner = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-accent">
        <I className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1 truncate text-sm font-semibold">{label}</span>
      {right ?? <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />}
    </>
  );
  const cls = "flex w-full items-center gap-3 px-4 py-3 text-left";
  if (to)
    return (
      <Link to={to} className={cls}>
        {inner}
      </Link>
    );
  return (
    <Button
      variant="ghost"
      onClick={onClick}
      className={`${cls} h-auto justify-start rounded-none whitespace-normal hover:bg-primary-soft hover:text-accent`}
    >
      {inner}
    </Button>
  );
};
const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="mt-5">
    <p className="mb-2 px-1 text-xs font-bold uppercase text-muted-foreground">{title}</p>
    <div className="divide-y overflow-hidden rounded-3xl bg-card shadow-card">{children}</div>
  </div>
);

function SettingsPage() {
  const { t, lang, setLang } = useT();
  const { data: me } = useQuery(meQuery);
  const qc = useQueryClient();
  const nav = useNavigate();
  const [f, setF] = useState({ full_name: "", mobile_number: "" });
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState(false);
  useEffect(() => {
    if (me?.profile)
      setF({
        full_name: me.profile.full_name ?? "",
        mobile_number: me.profile.mobile_number ?? "",
      });
  }, [me?.profile]);
  const save = async () => {
    if (!me || busy) return;
    const full_name = f.full_name.trim();
    if (!full_name) {
      toast.error("Enter your name");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(f.mobile_number)) {
      toast.error("Enter a valid 10-digit mobile number");
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ full_name, mobile_number: f.mobile_number })
        .eq("id", me.id);
      if (error) toast.error(error.message);
      else {
        toast.success("Saved");
        qc.invalidateQueries({ queryKey: ["me"] });
      }
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const out = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await qc.cancelQueries();
      qc.clear();
      await supabase.auth.signOut();
      nav({ to: "/auth", replace: true });
    } catch (e) {
      toast.error((e as Error).message);
      setBusy(false);
    }
  };
  const name = me?.profile?.full_name || "Member";
  return (
    <AppShell title={t("settings")}>
      <div className="rounded-3xl bg-accent p-5 text-accent-foreground shadow-card">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary text-2xl font-extrabold text-primary-foreground">
            {name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-lg font-extrabold">{name}</p>
            <p className="truncate text-xs opacity-80">{me?.email}</p>
            {me?.profile?.mobile_number && (
              <p className="text-xs opacity-80">+91 {me.profile.mobile_number}</p>
            )}
          </div>
        </div>
        <div className="mt-4 flex gap-2 text-xs font-bold">
          <span className="rounded-full bg-accent-foreground/15 px-3 py-1">
            <Flame className="mr-1 inline h-3.5 w-3.5 text-gold" />
            {liveStreak(me?.streak)} day streak
          </span>
          <span className="rounded-full bg-accent-foreground/15 px-3 py-1">
            <Gift className="mr-1 inline h-3.5 w-3.5 text-gold" />
            {me?.rewards.length ?? 0} rewards
          </span>
        </div>
      </div>

      <Group title="Account">
        <Row
          icon={User}
          label="Edit profile"
          onClick={() => setEdit(!edit)}
          right={
            <ChevronRight
              className={`h-4 w-4 text-muted-foreground transition ${edit ? "rotate-90" : ""}`}
            />
          }
        />
        {edit && (
          <div className="space-y-3 p-4">
            <div className="space-y-1">
              <Label>{t("fullName")}</Label>
              <Input
                value={f.full_name}
                onChange={(e) => setF({ ...f, full_name: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>{t("mobileNumber")}</Label>
              <Input
                inputMode="numeric"
                maxLength={10}
                value={f.mobile_number}
                onChange={(e) => setF({ ...f, mobile_number: e.target.value.replace(/\D/g, "") })}
              />
            </div>
            <Button disabled={busy} onClick={save} className="w-full">
              {t("saveProfile")}
            </Button>
          </div>
        )}
      </Group>

      <Group title="Preferences">
        <div className="flex items-center gap-3 px-4 py-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-accent">
            <Languages className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1 text-sm font-semibold">{t("language")}</span>
          <div className="flex shrink-0 rounded-full bg-muted p-1 text-xs font-bold">
            {(["en", "hi"] as const).map((l) => (
              <Button
                variant="ghost"
                aria-pressed={lang === l}
                key={l}
                onClick={() => setLang(l)}
                className={`h-7 rounded-full px-3 py-1 text-xs ${lang === l ? "bg-accent text-accent-foreground" : "text-muted-foreground"}`}
              >
                {l === "en" ? "English" : "हिंदी"}
              </Button>
            ))}
          </div>
        </div>
      </Group>

      <Group title={lang === "hi" ? "Android ऐप" : "Android App"}>
        <InstallApp />
      </Group>

      <Group title="Savings">
        <Row icon={History} label="My Goals & History" to="/goals" />
        <Row icon={Gift} label="Rewards" to="/rewards" />
        {me?.isAdmin && <Row icon={ShieldCheck} label="Admin Panel" to="/admin" />}
      </Group>

      <Group title="Help & Legal">
        <Row icon={FileText} label="Privacy Policy" to="/privacy" />
        <Row icon={FileText} label="Terms & Refund" to="/terms" />
      </Group>

      <Button
        variant="outline"
        disabled={busy}
        onClick={out}
        className="mt-6 h-12 w-full rounded-2xl border-destructive font-bold text-destructive hover:bg-destructive/10"
      >
        <LogOut className="h-4 w-4" />
        {t("signOut")}
      </Button>

      <div className="mt-6 space-y-3">
        <p className="text-xs text-muted-foreground">
          Deleting your account removes your login and data. Money still saved in a goal must be
          settled first.
        </p>
        <DeleteAccountPanel />
      </div>
      <p className="mt-4 text-center text-[11px] text-muted-foreground">
        MBA – My Budget Assistant · v1.0
      </p>
    </AppShell>
  );
}
