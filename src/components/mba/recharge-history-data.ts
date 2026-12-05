import { infiniteQueryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { RECHARGE_PAGE_SIZE } from "@/lib/recharge-history";

export const rechargeHistoryQuery = (userId: string) => infiniteQueryOptions({
  queryKey: ["recharge-history", userId],
  initialPageParam: 0,
  queryFn: async ({ pageParam }) => {
    const { data, error } = await supabase.from("transactions")
      .select("*, saving_goals!inner(goal_name, module, meta, fulfilled_at, fulfilled_ref)")
      .eq("user_id", userId).eq("saving_goals.module", "recharge")
      .order("created_at", { ascending: false }).order("id", { ascending: false })
      .range(pageParam, pageParam + RECHARGE_PAGE_SIZE - 1);
    if (error) throw new Error("Could not load recharge payments");
    return data ?? [];
  },
  getNextPageParam: (lastPage, _pages, offset) => lastPage.length === RECHARGE_PAGE_SIZE ? offset + RECHARGE_PAGE_SIZE : undefined,
});
