import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Download, Share2, CheckCircle2, Copy, QrCode, Smartphone, ChevronRight, FlaskConical, Loader2, ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createDemoOrder } from "@/lib/goals.functions";
import { supabase } from "@/integrations/supabase/client";
import { inr } from "@/lib/savings";

type Order = { orderId: string; amount: number; fee: number; saving: number; upi: string; query: string; payeeId: string; payeeName: string; demo: boolean };

/** UPI apps, each opened with its own deep link carrying the same order details. */
export const UPI_APPS = [
  { id: "phonepe", name: "PhonePe", mark: "पे", scheme: "phonepe://pay?", color: "bg-brand-phonepe" },
  { id: "gpay", name: "Google Pay", mark: "G", scheme: "tez://upi/pay?", color: "bg-brand-gpay" },
  { id: "paytm", name: "Paytm", mark: "P", scheme: "paytmmp://pay?", color: "bg-brand-paytm" },
  { id: "cred", name: "CRED", mark: "C", scheme: "credpay://upi/pay?", color: "bg-brand-cred" },
  { id: "bhim", name: "BHIM", mark: "B", scheme: "upi://pay?", color: "bg-brand-bhim" },
  { id: "amazon", name: "Amazon Pay", mark: "a", scheme: "upi://pay?", color: "bg-brand-amazon" },
] as const;

export function PayDialog({ goalId, open, onOpenChange, amount }: { goalId: string | null; open: boolean; onOpenChange: (o: boolean) => void; amount?: string | undefined }) {
  const create = useServerFn(createDemoOrder);
  const qc = useQueryClient();
  const requestId = useRef(0);
  const [order, setOrder] = useState<Order | null>(null);
  const [qr, setQr] = useState("");
  const [loadError, setLoadError] = useState("");
  const [status, setStatus] = useState<"idle" | "pending" | "submitted" | "verified" | "demo">("idle");
  const [utr, setUtr] = useState("");
  const [sending, setSending] = useState(false);
  const [tab, setTab] = useState<"apps" | "qr" | "id">("apps");
  const [opened, setOpened] = useState<string | null>(null);

  async function loadOrder(mode: "real" | "demo") {
    if (!goalId) return;
    const id = ++requestId.current;
    setOrder(null); setQr(""); setLoadError(""); setStatus("idle"); setUtr(""); setTab("apps"); setOpened(null);
    try {
      const result = await create({ data: { goalId, amount, mode } });
      if (id !== requestId.current) return;
      setOrder(result);
      setStatus(result.demo ? "demo" : "pending");
    } catch (e) {
      if (id === requestId.current) setLoadError((e as Error).message);
    }
  }

  useEffect(() => {
    if (!open || !goalId) return;
    void loadOrder("real");
    return () => { requestId.current += 1; };
  }, [open, goalId]); // eslint-disable-line react-hooks/exhaustive-deps

  // QR library aur image sirf Scan QR tab par load hote hain, payment window turant khulta hai.
  useEffect(() => {
    if (!open || tab !== "qr" || !order || order.demo || qr) return;
    let cancelled = false;
    import("qrcode")
      .then(({ default: QRCode }) => QRCode.toDataURL(order.upi, { width: 260, margin: 1 }))
      .then((src) => { if (!cancelled) setQr(src); })
      .catch(() => { if (!cancelled) toast.error("Could not create QR. Please use a UPI app or UPI ID."); });
    return () => { cancelled = true; };
  }, [open, tab, order, qr]);

  const submitUtr = async () => {
    if (!order || order.demo || sending) return;
    const clean = utr.replace(/\s/g, "");
    if (!/^\d{12}$/.test(clean)) { toast.error("Enter the 12-digit UPI reference number (UTR)"); return; }
    setSending(true);
    try {
      const { error } = await supabase.rpc("submit_payment_utr", { _order_id: order.orderId, _utr: clean });
      if (error) { toast.error(error.message); return; }
      setStatus("submitted");
      qc.invalidateQueries();
    } catch (e) { toast.error((e as Error).message); } finally { setSending(false); }
  };
  const openApp = (app: (typeof UPI_APPS)[number]) => {
    if (!order || order.demo) return;
    setOpened(app.name);
    window.location.href = app.scheme + order.query;
  };
  const share = async () => {
    if (!order || order.demo) return;
    if (navigator.share) await navigator.share({ title: "MBA saving", text: order.upi }).catch(() => {});
    else await copy(order.upi, "Payment link");
  };
  const copy = async (text: string, label: string) => {
    try { await navigator.clipboard.writeText(text); toast.success(`${label} copied`); }
    catch { toast.error(`Could not copy ${label.toLowerCase()}`); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] max-w-sm overflow-y-auto rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-accent">{status === "demo" ? "Demo payment" : "Pay with UPI"}</DialogTitle>
          <DialogDescription>{status === "demo" ? "Preview only — no money or savings will move." : "Your balance updates only after the payment is confirmed."}</DialogDescription>
        </DialogHeader>
        {!order ? loadError ? (
          <div className="space-y-4 py-4 text-center">
            <ShieldCheck className="mx-auto h-12 w-12 text-primary" />
            <div><p className="font-bold text-accent">Real payment unavailable</p><p className="mt-1 text-sm text-muted-foreground">{loadError}</p></div>
            <Button className="w-full" onClick={() => void loadOrder("demo")}><FlaskConical />Try demo payment</Button>
            <Button variant="outline" className="w-full" onClick={() => onOpenChange(false)}>Close</Button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-10 text-center" role="status">
            <Loader2 className="h-8 w-8 animate-spin text-primary motion-reduce:animate-none" />
            <p className="text-sm font-medium text-muted-foreground">Preparing your payment…</p>
          </div>
        ) : status === "demo" ? (
          <div className="space-y-4 py-3 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-offer text-offer-foreground"><FlaskConical className="h-8 w-8" /></span>
            <span className="inline-block rounded-full bg-offer px-3 py-1 text-xs font-extrabold text-offer-foreground">DEMO ONLY · NO MONEY SENT</span>
            <div><p className="text-xl font-extrabold text-accent">Payment preview complete</p><p className="mt-2 text-3xl font-extrabold text-accent">{inr(order.amount)}</p></div>
            <div className="rounded-2xl bg-muted p-3 text-left text-sm">
              <div className="flex justify-between gap-3"><span className="text-muted-foreground">Demo reference</span><b>{order.orderId}</b></div>
              <div className="mt-2 flex justify-between gap-3"><span className="text-muted-foreground">Saving preview</span><b>{inr(order.saving)}</b></div>
              <div className="mt-2 flex justify-between gap-3"><span className="text-muted-foreground">Service fee preview</span><b>{inr(order.fee)}</b></div>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">No order was created. Savings, rewards and streak are unchanged. Only an admin-approved real payment can update them.</p>
            <Button className="w-full" onClick={() => void loadOrder("real")}>Back to real payment</Button>
            <Button variant="outline" className="w-full" onClick={() => onOpenChange(false)}>Done</Button>
          </div>
        ) : status === "verified" ? (
          <div className="flex flex-col items-center gap-3 py-6">
            <CheckCircle2 className="h-16 w-16 text-success" />
            <p className="text-lg font-bold">Payment verified</p>
            <p className="text-sm text-muted-foreground">Order {order.orderId}</p>
            <Button className="w-full" onClick={() => onOpenChange(false)}>Done</Button>
          </div>
        ) : status === "submitted" ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <CheckCircle2 className="h-16 w-16 text-primary" />
            <p className="text-lg font-bold">Payment sent for checking</p>
            <p className="text-sm text-muted-foreground">We will match your UPI reference with the money received. {inr(order.saving)} is added to your goal once it is confirmed.</p>
            <p className="text-xs text-muted-foreground">Order {order.orderId}</p>
            <Button className="w-full" onClick={() => onOpenChange(false)}>Done</Button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="rounded-2xl bg-primary-soft p-3 text-center">
              <p className="text-3xl font-extrabold text-accent">{inr(order.amount)}</p>
              {order.fee > 0 && <p className="text-xs font-medium">{inr(order.saving)} saving + {inr(order.fee)} service fee</p>}
              <p className="text-xs text-muted-foreground">to {order.payeeName} · {order.payeeId}</p>
            </div>

            <div className="grid grid-cols-3 rounded-2xl bg-muted p-1 text-xs font-bold">
              {([["apps", "UPI apps", Smartphone], ["qr", "Scan QR", QrCode], ["id", "UPI ID", Copy]] as const).map(([k, l, I]) => (
                <button key={k} onClick={() => setTab(k)} className={`flex items-center justify-center gap-1 rounded-xl py-2 ${tab === k ? "bg-card text-accent shadow-card" : "text-muted-foreground"}`}>
                  <I className="h-3.5 w-3.5" />{l}
                </button>
              ))}
            </div>

            {tab === "apps" && (
              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-2">
                  {UPI_APPS.map((a) => (
                    <button key={a.id} onClick={() => openApp(a)} className="flex flex-col items-center gap-1 rounded-2xl border bg-card p-2 transition active:scale-95">
                      <span className={`flex h-11 w-11 items-center justify-center rounded-xl text-lg font-extrabold text-primary-foreground ${a.color}`}>{a.mark}</span>
                      <span className="text-[11px] font-semibold">{a.name}</span>
                    </button>
                  ))}
                </div>
                <button onClick={() => { setOpened("UPI app"); window.location.href = order.upi; }} className="flex w-full items-center justify-between rounded-2xl border bg-card px-3 py-3 text-sm font-semibold">
                  <span>Other UPI apps <span className="font-normal text-muted-foreground">(WhatsApp, bank apps…)</span></span><ChevronRight className="h-4 w-4" />
                </button>
                <p className="text-center text-[11px] text-muted-foreground">Works on a phone with the app installed. On a computer, use Scan QR.</p>
                {opened && <p className="rounded-xl bg-primary-soft p-2 text-center text-xs">Opened {opened}. Finish paying there, then come back here.</p>}
              </div>
            )}

            {tab === "qr" && (
              <div className="flex flex-col items-center gap-2">
                {qr ? <img src={qr} alt="UPI QR code" width={224} height={224} className="h-56 w-56 rounded-xl border" /> : <div className="flex h-56 w-56 items-center justify-center rounded-xl border bg-muted" role="status"><Loader2 className="h-7 w-7 animate-spin text-primary motion-reduce:animate-none" /><span className="sr-only">Creating QR</span></div>}
                <p className="text-xs text-muted-foreground">Scan with any UPI app · expires in 15 min</p>
                {qr && <div className="flex w-full gap-2">
                  <Button variant="outline" className="flex-1" asChild><a href={qr} download={`${order.orderId}.png`}><Download className="h-4 w-4" />Download</a></Button>
                  <Button variant="outline" className="flex-1" onClick={share}><Share2 className="h-4 w-4" />Share</Button>
                </div>}
              </div>
            )}

            {tab === "id" && (
              <div className="space-y-2 text-sm">
                {([["UPI ID", order.payeeId], ["Amount", order.amount.toFixed(2)], ["Note / reference", order.orderId]] as const).map(([l, v]) => (
                  <button key={l} onClick={() => copy(v, l)} className="flex w-full items-center justify-between rounded-xl border bg-card px-3 py-2 text-left">
                    <span><span className="block text-xs text-muted-foreground">{l}</span><b>{v}</b></span><Copy className="h-4 w-4 text-muted-foreground" />
                  </button>
                ))}
                <p className="text-[11px] text-muted-foreground">Open any UPI app, choose "Pay UPI ID", paste the ID and add the reference in the note.</p>
              </div>
            )}

            <p className="text-center text-[11px] text-muted-foreground">Order {order.orderId}</p>
            <div className="space-y-2 rounded-2xl border bg-card p-3">
              <label htmlFor="utr" className="block text-sm font-bold">Paid? Enter the UPI reference number</label>
              <p className="text-[11px] text-muted-foreground">Find the 12-digit UTR / UPI Ref No. on the success screen of your UPI app.</p>
              <Input id="utr" inputMode="numeric" maxLength={14} placeholder="e.g. 412345678901" value={utr} onChange={(e) => setUtr(e.target.value.replace(/[^\d\s]/g, ""))} />
              <Button className="h-12 w-full bg-success text-primary-foreground hover:bg-success/90" disabled={sending} onClick={submitUtr}>{sending ? "Sending…" : "I have paid"}</Button>
            </div>
            <button onClick={() => void loadOrder("demo")} className="flex items-center justify-center gap-2 rounded-xl border border-dashed px-3 py-2 text-xs font-semibold text-muted-foreground transition hover:bg-muted">
              <FlaskConical className="h-4 w-4" />Testing? Try demo payment <span className="font-normal">(no credit)</span>
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
