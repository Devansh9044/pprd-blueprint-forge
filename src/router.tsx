import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  // staleTime: screens reuse cached data for 60s instead of refetching on every visit (faster navigation).
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { staleTime: 60_000, gcTime: 10 * 60_000, refetchOnWindowFocus: false, retry: 1 },
    },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Preload a page's code + data when a link is hovered/touched, so taps open instantly.
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
  });

  return router;
};
