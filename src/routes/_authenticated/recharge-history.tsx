import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, ReceiptText, RefreshCw, Smartphone, XCircle } from "lucide-react";
import { AppShell } from "@/components/mba/AppShell";
import { rechargeHistoryQuery } from "@/components/mba/recharge-history-data";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { creditedSaving, effectivePaymentStatus, rechargeMeta } from "@/lib/recharge-history";
import { inr } from "@/lib/savings";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/recharge-history")({
  head: () => ({ meta: [
    { title: "Recharge Payment History – MBA Savings" },
    { name: "description", content: "Your recharge saving payments, dates, review status and payment receipts." },
    { property: "og:title", content: "Recharge Payment History – MBA Savings" },
    { property: "og:description", content: "View your recharge payment records and receipts securely." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureInfiniteQueryData(rechargeHistoryQuery(context.user.id)),
  pendingComponent: () => <AppShell title="…" back><p className="py-8 text-center text-muted-foreground">…</p></AppShell>,
  component: RechargeHistoryPage,
});

function RechargeHistoryPage() {
  const { lang } = useT();
  const hi = lang === "hi";
  const text = (en: string, hindi: string) => hi ? hindi : en;
  const { user } = Route.useRouteContext();
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, refetch, isFetching, isError } = useSuspenseInfiniteQuery(rechargeHistoryQuery(user.id));
  const payments = data.pages.flat();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = payments.find((p) => p.id === selectedId);
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 30_000); return () => window.clearInterval(timer); }, []);
  const date = (value: string | null) => value ? new Date(value).toLocaleString(hi ? "hi-IN" : "en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
  const status = (value: string) => {
    switch (value) {
      case "verified": return { label: text("Verified", "सत्यापित"), cls: "bg-success/10 text-success", Icon: CheckCircle2 };
      case "submitted": return { label: text("Under review", "जाँच जारी"), cls: "bg-primary-soft text-accent", Icon: Clock3 };
      case "rejected": return { label: text("Rejected", "अस्वीकृत"), cls: "bg-destructive/10 text-destructive", Icon: XCircle };
      case "expired": return { label: text("Expired", "समय समाप्त"), cls: "bg-muted text-muted-foreground", Icon: Clock3 };
      default: return { label: text("Awaiting payment", "भुगतान बाकी"), cls: "bg-muted text-muted-foreground", Icon: Clock3 };
    }
  };
  const badge = (value: string) => { const s = status(value); return <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold ${s.cls}`}><s.Icon className="h-3.5 w-3.5" />{s.label}</span>; };
  const selectedStatus = selected ? effectivePaymentStatus(selected, now) : "pending";
  const receiptRows = selected ? [
    [text("Order number", "आदेश संख्या"), selected.provider_order_id],
    [text("Operator", "सिम कंपनी"), rechargeMeta(selected.saving_goals.meta).operator],
    [text("Mobile number", "मोबाइल नंबर"), rechargeMeta(selected.saving_goals.meta).mobile],
    [text("Order date (IST)", "आदेश की तारीख (IST)"), date(selected.created_at)],
    [text("Submitted on", "जाँच के लिए भेजा"), date(selected.submitted_at)],
    [text("Reviewed on", "जाँच की तारीख"), date(selected.reviewed_at)],
    [text("Verified on", "सत्यापित तारीख"), date(selected.verified_at)],
    [text("Payment reference", "भुगतान संदर्भ"), selected.utr ?? selected.provider_transaction_id ?? "—"],
    [text("Payment amount", "भुगतान राशि"), inr(Number(selected.amount))],
    [text("Service fee", "सेवा शुल्क"), inr(Number(selected.fee))],
    [text("Credited to savings", "बचत में जोड़ा गया"), inr(creditedSaving({ payment_status: selected.payment_status, amount: Number(selected.amount), fee: Number(selected.fee) }))],
    [text("Recharge completed on", "रिचार्ज पूरा हुआ"), date(selected.saving_goals.fulfilled_at)],
    [text("Recharge reference", "रिचार्ज संदर्भ"), selected.saving_goals.fulfilled_ref ?? "—"],
  ] : [];

  return <AppShell title={text("Recharge history", "रिचार्ज इतिहास")} back>
    <div className="mb-4 flex items-center justify-between gap-2">
      <p className="text-sm text-muted-foreground">{text("Payment records", "भुगतान विवरण")}</p>
      <Button variant="outline" size="icon" aria-label={text("Refresh payments", "भुगतान अपडेट करें")} title={text("Refresh payments", "भुगतान अपडेट करें")} disabled={isFetching} onClick={() => refetch()}><RefreshCw className={isFetching ? "animate-spin motion-reduce:animate-none" : ""} /></Button>
    </div>
    {isError && <p role="alert" className="mb-3 text-sm text-destructive">{text("Could not update payments. Please retry.", "भुगतान अपडेट नहीं हुए। दोबारा कोशिश करें।")}</p>}
    {!payments.length ? <div className="flex flex-col items-center gap-3 py-12 text-center">
      <ReceiptText className="h-12 w-12 text-primary" /><h2 className="text-xl font-bold">{text("No recharge payments yet", "अभी कोई रिचार्ज भुगतान नहीं")}</h2>
      <Button asChild><Link to="/recharge">{text("Browse recharge plans", "रिचार्ज प्लान देखें")}</Link></Button>
    </div> : <div className="space-y-3">{payments.map((payment) => {
      const meta = rechargeMeta(payment.saving_goals.meta);
      return <article key={payment.id} className="rounded-lg border bg-card p-4 shadow-card">
        <div className="flex items-start justify-between gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary"><Smartphone className="h-5 w-5" /></span><div className="min-w-0 flex-1"><p className="font-bold text-accent">{meta.operator} · {meta.mobile}</p><p className="mt-1 break-words text-xs text-muted-foreground">{payment.saving_goals.goal_name}</p></div><b className="shrink-0 text-base">{inr(Number(payment.amount))}</b></div>
        <p className="my-3 text-xs text-muted-foreground">{date(payment.created_at)} IST</p>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">{badge(effectivePaymentStatus(payment, now))}<Button variant="ghost" size="sm" onClick={() => setSelectedId(payment.id)}><ReceiptText />{text("View receipt", "रसीद देखें")}</Button></div>
      </article>;
    })}</div>}
    {hasNextPage && <Button variant="outline" className="mt-4 w-full" disabled={isFetchingNextPage} onClick={() => fetchNextPage()}>{isFetchingNextPage ? "…" : text("Load more", "और देखें")}</Button>}
    <Dialog open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelectedId(null); }}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-lg">
        <DialogHeader><DialogTitle className="text-accent">{selectedStatus === "verified" ? text("Payment receipt", "भुगतान रसीद") : text("Payment record", "भुगतान विवरण")}</DialogTitle><DialogDescription>{text("MBA · Recharge savings", "MBA · रिचार्ज बचत")}</DialogDescription></DialogHeader>
        {selected && <><div className="flex items-center justify-between gap-2"><b className="text-2xl text-accent">{inr(Number(selected.amount))}</b>{badge(selectedStatus)}</div>
          <p className="break-words text-sm">{selected.saving_goals.goal_name}</p>
          {selectedStatus !== "verified" && <p className="rounded-md bg-muted p-3 text-xs text-muted-foreground">{text("This record is not proof of a verified payment.", "यह विवरण सत्यापित भुगतान का प्रमाण नहीं है।")}</p>}
          <dl className="divide-y">{receiptRows.map(([label, value]) => <div key={label} className="grid grid-cols-2 gap-3 py-2.5 text-sm"><dt className="text-muted-foreground">{label}</dt><dd className="break-words text-right font-medium [overflow-wrap:anywhere]">{value}</dd></div>)}</dl>
          <Button variant="outline" onClick={() => setSelectedId(null)}>{text("Close", "बंद करें")}</Button></>}
      </DialogContent>
    </Dialog>
  </AppShell>;
}