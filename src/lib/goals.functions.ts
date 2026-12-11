import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { FEE_KEYS, moduleFee, parseCustomTarget, paymentFor, productDaily, round2, validateCustomAmount } from "./savings";
import { receivingUpiId } from "./payment-settings";

// App ka din IST (UTC+5:30) me chalta hai (streak bhi IST me hai), isliye goal ki dates bhi IST se.
const istDate = (addDays = 0) => new Date(Date.now() + 19800000 + addDays * 86400000).toISOString().slice(0, 10);

type CreateGoalInput =
  | { kind: "product"; productId: string; mobileNumber?: string }
  | { kind: "custom"; name: string; target: string; daily: string };

export const createGoal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: CreateGoalInput) => {
    // Client se aaya data trust nahi karte: type/shape yahin check hota hai.
    if (d?.kind === "product") {
      if (typeof d.productId !== "string" || !d.productId) throw new Error("Product not available");
      if (d.mobileNumber != null && typeof d.mobileNumber !== "string") throw new Error("Enter a valid 10-digit mobile number");
      return d;
    }
    if (d?.kind === "custom" && typeof d.name === "string" && typeof d.target === "string" && typeof d.daily === "string") return d;
    throw new Error("Invalid request");
  })
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    let row: {
      module: string; product_id: string | null; goal_name: string; goal_amount: number | null;
      daily_saving: number; fee_per_day: number; start_date: string; end_date: string | null; meta: Record<string, string>;
    };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Owner's extra charge per module is admin config; read it server-side so the client can't change it.
    const { data: feeCfg } = await supabaseAdmin.from("app_config").select("key,value").in("key", [...new Set(Object.values(FEE_KEYS))]);
    const fees = Object.fromEntries((feeCfg ?? []).map((c) => [c.key, c.value]));
    if (data.kind === "product") {
      const { data: p, error } = await supabase.from("products").select("*").eq("id", data.productId).eq("enabled", true).single();
      if (error || !p) throw new Error("Product not available");
      const meta: Record<string, string> = {};
      if (p.module === "recharge") {
        const mobileNumber = data.mobileNumber;
        if (!mobileNumber || !/^[6-9]\d{9}$/.test(mobileNumber)) throw new Error("Enter a valid 10-digit mobile number");
        meta["mobile_number"] = mobileNumber;
        meta["operator"] = p.brand;
        meta["plan"] = `${p.variant ?? ""} · ${p.name} · ${p.duration_days} days`;
      }
      const priced = { price: Number(p.price), duration_days: p.duration_days, display_daily: p.display_daily == null ? null : Number(p.display_daily) };
      const end = istDate(p.duration_days);
      row = {
        module: p.module, product_id: p.id,
        goal_name: p.module === "recharge" ? `${p.brand} ${p.variant ?? ""} recharge · ${p.name} · ${p.duration_days} days` : `${p.name}${p.variant ? ` (${p.variant})` : ""}`,
        // Save exactly the price; daily is price ÷ days rounded up (last payment is capped at what's left).
        goal_amount: round2(Number(p.price)),
        daily_saving: productDaily(priced),
        fee_per_day: moduleFee(p.module, fees),
        start_date: istDate(), end_date: end, meta,
      };
    } else {
      const { data: cfg } = await supabase.from("app_config").select("key,value").in("key", ["custom_min", "custom_max"]);
      // Admin ne galti se "abc" ya khali daal diya to limit gayab na ho: NaN pe default pe wapas.
      const rawMin = Number(cfg?.find((c) => c.key === "custom_min")?.value ?? 10);
      const rawMax = Number(cfg?.find((c) => c.key === "custom_max")?.value ?? 10000);
      const min = Number.isFinite(rawMin) && rawMin > 0 ? rawMin : 10;
      const max = Number.isFinite(rawMax) && rawMax >= min ? rawMax : 10000;
      const err = validateCustomAmount(data.daily, min, max);
      if (err) throw new Error(err);
      // Khaali target = koi goal nahi, bas paisa jama hota rahe (open saving).
      const target = parseCustomTarget(data.target, Number(data.daily));
      if (target === "invalid") throw new Error("Enter a valid target amount");
      const name = data.name.trim().slice(0, 60) || (target == null ? "My Savings" : "Custom Saving");
      row = {
        module: "custom", product_id: null, goal_name: name, goal_amount: target,
        daily_saving: round2(Number(data.daily)), fee_per_day: moduleFee("custom", fees), start_date: istDate(),
        end_date: target == null ? null : istDate(Math.ceil(target / Number(data.daily))), meta: {},
      };
    }
    const { data: g, error } = await supabaseAdmin.from("saving_goals").insert({ ...row, user_id: userId }).select("id").single();
    if (error) throw new Error("Could not create goal");
    return { id: g.id };
  });

// Purane/galat goal hatane ke liye. Sirf wahi goal delete hota hai jisme koi paisa nahi aaya:
// saved_amount 0 ho aur payments sirf adhoore (pending/expired) hon. Paisa wala goal yahan se nahi hatega.
export const deleteGoal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { goalId: string }) => {
    if (typeof d?.goalId !== "string" || !d.goalId) throw new Error("Goal not found");
    return d;
  })
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: g } = await supabaseAdmin.from("saving_goals").select("id, saved_amount").eq("id", data.goalId).eq("user_id", userId).maybeSingle();
    if (!g) throw new Error("Goal not found");
    if (Number(g.saved_amount) > 0) throw new Error("This goal already has savings, so it cannot be deleted. Please contact support.");
    const { data: tx } = await supabaseAdmin.from("transactions").select("payment_status, expires_at").eq("goal_id", g.id);
    const rows = tx ?? [];
    if (rows.some((x) => ["submitted", "verified", "rejected"].includes(x.payment_status))) throw new Error("This goal has payment records, so it cannot be deleted. Please contact support.");
    // Abhi QR ka 15 min ka window khula ho to user paisa bhej sakta hai; tab delete nahi.
    if (rows.some((x) => x.payment_status === "pending" && new Date(x.expires_at).getTime() > Date.now())) throw new Error("A payment window for this goal is still open. Please try again after 15 minutes.");
    const { error } = await supabaseAdmin.from("saving_goals").delete().eq("id", g.id).eq("user_id", userId).eq("saved_amount", 0);
    if (error) throw new Error("Could not delete goal");
    return { ok: true };
  });

export const createDemoOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { goalId: string; amount?: string | undefined; mode?: "real" | "demo" }) => {
    if (typeof d?.goalId !== "string" || !d.goalId) throw new Error("Goal not found");
    if (d.amount != null && typeof d.amount !== "string") throw new Error("Enter a valid amount");
    if (d.mode != null && d.mode !== "real" && d.mode !== "demo") throw new Error("Invalid payment mode");
    return d;
  })
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: g } = await supabase.from("saving_goals").select("*").eq("id", data.goalId).eq("user_id", userId).single();
    if (!g) throw new Error("Goal not found");
    if (g.status !== "active") throw new Error("This goal is not active");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Jo payment "submitted" hai (admin approval baaki) wo bhi goal ka hissa banne wali hai; usse hatakar hi remaining nikalo,
    // warna approval se pehle dobara pay karne par goal target se upar chala jata hai.
    const { data: waitingTx } = await supabaseAdmin.from("transactions").select("amount, fee")
      .eq("goal_id", g.id).eq("user_id", userId).eq("payment_status", "submitted");
    const waiting = round2((waitingTx ?? []).reduce((s, x) => s + Number(x.amount) - Number(x.fee ?? 0), 0));
    const remaining = g.goal_amount == null ? Infinity : round2(Number(g.goal_amount) - Number(g.saved_amount) - waiting);
    if (remaining <= 0) throw new Error("Your earlier payment is still being checked. This goal will be complete once it is approved.");
    // Member pays the saving part + the owner's fee; only the saving part is credited to the goal.
    // Bina target wali custom saving: member har baar apna amount (admin ki min/max limit me) chun sakta hai.
    let daily = Number(g.daily_saving);
    if (g.goal_amount == null && g.module === "custom" && data.amount) {
      const { data: lim } = await supabaseAdmin.from("app_config").select("key,value").in("key", ["custom_min", "custom_max"]);
      const rawMin = Number(lim?.find((c) => c.key === "custom_min")?.value ?? 10);
      const rawMax = Number(lim?.find((c) => c.key === "custom_max")?.value ?? 10000);
      const min = Number.isFinite(rawMin) && rawMin > 0 ? rawMin : 10;
      const max = Number.isFinite(rawMax) && rawMax >= min ? rawMax : 10000;
      const err = validateCustomAmount(data.amount, min, max);
      if (err) throw new Error(err);
      daily = round2(Number(data.amount));
    }
    const { amount, fee, saving } = paymentFor(daily, Number(g.fee_per_day ?? 0), remaining);
    // Demo sirf server-calculated preview hai: koi transaction insert, UPI link, saving, streak ya reward credit nahi.
    if (data.mode === "demo") {
      return { orderId: `DEMO${Date.now()}`, amount, fee, saving, query: "", upi: "", payeeId: "Not applicable", payeeName: "MBA Demo", demo: true };
    }
    // Real order se pehle receiving account fail-closed validate hota hai.
    const { data: cfg, error: configError } = await supabaseAdmin.from("app_config").select("key,value").in("key", ["upi_id", "upi_name"]);
    if (configError) throw new Error("Payments are temporarily unavailable");
    const payeeId = receivingUpiId(cfg?.find((c) => c.key === "upi_id")?.value);
    const payeeName = (cfg?.find((c) => c.key === "upi_name")?.value?.trim() || "MBA Savings").slice(0, 50);
    // Dialog baar-baar kholne pe naya order nahi banta: wahi pending (15 min ke andar) order dobara use hota hai.
    const { data: open } = await supabaseAdmin.from("transactions").select("provider_order_id")
      .eq("goal_id", g.id).eq("user_id", userId).eq("payment_status", "pending").eq("amount", amount)
      .gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false }).limit(1).maybeSingle();
    const orderId = open?.provider_order_id ?? "MBA" + Date.now() + Math.random().toString(36).slice(2, 8).toUpperCase();
    if (!open) {
      const { error } = await supabaseAdmin.from("transactions").insert({ user_id: userId, goal_id: g.id, provider_order_id: orderId, amount, fee });
      if (error) throw new Error("Could not create order");
    }
    const query = new URLSearchParams({
      pa: payeeId, pn: payeeName, am: amount.toFixed(2), cu: "INR", tr: orderId, tn: `MBA ${g.goal_name}`.slice(0, 50),
    }).toString().replace(/\+/g, "%20");
    return { orderId, amount, fee, saving, query, upi: `upi://pay?${query}`, payeeId, payeeName, demo: false };
  });
