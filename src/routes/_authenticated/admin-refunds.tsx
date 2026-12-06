import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/mba/AppShell";
import { meQuery } from "@/components/mba/data";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { inr } from "@/lib/savings";

export const Route = createFileRoute("/_authenticated/admin-refunds")({
  head: () => ({ meta: [{ title: "Refunds – MBA Admin" }, { name: "description", content: "Process goal refund requests." }] }),
  component: AdminRefundsPage,
});

// Refund wale naye DB functions abhi generated types me nahi hain, isliye rpc ko seedha is tarah call karte hain.
type RpcResult = { data: unknown; error: { message: string } | null };
const rpc = (fn: string, args: Record<string, unknown>) =>
  (supabase as unknown as { rpc: (f: string, a: Record<string, unknown>) => Promise<RpcResult> }).rpc(fn, args);

type RefundRow = {
  id: string; goal_id: string; amount: number; refund_upi: string | null; reason: string | null; status: string;
  refund_ref: string | null; created_at: string; processed_at: string | null; goal_name: string; module: string;
  full_name: string | null; mobile_number: string | null;
};

function AdminRefundsPage() {
  const { data: me } = useQuery(meQuery);
  if (!me) return <AppShell title="Refunds" back><p className="py-10 text-center text-muted-foreground">…</p></AppShell>;
  if (!me.isAdmin) return <AppShell title="Refunds" back><p className="py-10 text-center text-muted-foreground">Admins only.</p></AppShell>;
  return <Refunds />;
}

function Refunds() {
  const qc = useQueryClient();
  const [show, setShow] = useState<"todo" | "done">("todo");
  const [refs, setRefs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const { data, isLoading } = useQuery({
    queryKey: ["admin-refunds", show],
    queryFn: async () => {
      const { data, error } = await rpc("admin_list_refunds", { _show: show });
      if (error) throw new Error(error.message);
      return (data ?? []) as RefundRow[];
    },
  });
  const done = async (r: RefundRow) => {
    const ref = (refs[r.id] ?? "").trim();
    if (!window.confirm(`Mark ${inr(Number(r.amount))} as refunded to ${r.refund_upi}? Do this only after you have sent the money. It cannot be undone.`)) return;
    setBusy(r.id);
    const { error } = await rpc("admin_complete_refund", { _request_id: r.id, _ref: ref });
    setBusy(null);
    if (error) toast.error(error.message); else { toast.success("Refund marked as done"); qc.invalidateQueries(); }
  };
  const list = data ?? [];
  return (
    <AppShell title="Refunds" back>
      <div className="space-y-2">
        <a href="/admin" className="block text-xs font-semibold text-primary underline">← Back to Admin</a>
        <div className="grid grid-cols-2 rounded-2xl bg-card p-1 text-xs font-bold shadow-card">
          {([["todo", "To refund"], ["done", "Refunded"]] as const).map(([k, l]) => (
            <button key={k} onClick={() => setShow(k)} className={`rounded-xl py-2 ${show === k ? "bg-accent text-accent-foreground" : "text-muted-foreground"}`}>{l}</button>
          ))}
        </div>
        {show === "todo" && <p className="text-xs text-muted-foreground">These members cancelled a goal and asked for their saved amount back. Send the amount shown to their UPI ID from your UPI app, then type the refund UTR and tap Done. Refund within the days promised in your Terms. The service fee they already paid is not refunded.</p>}
        {list.map((r) => (
          <div key={r.id} className="space-y-2 rounded-xl bg-card p-3 text-sm shadow-card">
            <div className="flex justify-between gap-2">
              <span className="min-w-0"><b>{r.full_name || "—"}</b> <span className="text-xs text-muted-foreground">{r.mobile_number}</span><br /><span className="text-xs text-muted-foreground">{r.goal_name} · asked {new Date(r.created_at).toLocaleString("en-IN")}</span></span>
              <span className="text-right"><b>{inr(Number(r.amount))}</b><br /><span className="text-xs text-muted-foreground">to refund</span></span>
            </div>
            {r.reason && <p className="text-xs text-muted-foreground">Reason: {r.reason}</p>}
            {show === "todo" ? (
              <>
                <div className="flex items-center justify-between rounded-lg bg-primary-soft px-3 py-2">
                  <span><span className="text-xs text-muted-foreground">Refund to this UPI ID</span><br /><b className="font-mono text-base break-all">{r.refund_upi ?? "—"}</b></span>
                  {r.refund_upi && <Button size="sm" variant="outline" onClick={() => { navigator.clipboard?.writeText(r.refund_upi!); toast.success("UPI ID copied"); }}>Copy</Button>}
                </div>
                <div className="flex gap-2">
                  <Input placeholder="Refund UTR / reference" value={refs[r.id] ?? ""} onChange={(e) => setRefs((x) => ({ ...x, [r.id]: e.target.value }))} />
                  <Button size="sm" className="shrink-0" disabled={busy === r.id || (refs[r.id] ?? "").trim().length < 4} onClick={() => done(r)}>Done</Button>
                </div>
              </>
            ) : (
              <p className="text-xs">Refunded {r.processed_at ? new Date(r.processed_at).toLocaleString("en-IN") : ""} · Ref <b className="font-mono">{r.refund_ref}</b></p>
            )}
          </div>
        ))}
        {!list.length && !isLoading && <p className="py-10 text-center text-muted-foreground">{show === "todo" ? "No refund requests waiting." : "No refunds done yet."}</p>}
      </div>
    </AppShell>
  );
}
