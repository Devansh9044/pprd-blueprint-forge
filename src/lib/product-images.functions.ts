import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { allowedImagePaths, STORAGE_PREFIX } from "./product-images";

export const readProductImages = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ paths: z.array(z.string().min(1).max(1024)).max(100) }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError) throw new Error("Could not load product photos");
    const { data: products, error } = await context.supabase.from("products")
      .select("image_url,enabled").in("image_url", data.paths.map((path) => STORAGE_PREFIX + path));
    if (error) throw new Error("Could not load product photos");
    const paths = allowedImagePaths(data.paths, products ?? [], isAdmin === true);
    if (!paths.length) return [];
    // Privileged storage read only after the caller's catalog/role authorization.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    return Promise.all(paths.map(async (path) => {
      const { data: photo, error: photoError } = await supabaseAdmin.storage.from("product-images").download(path);
      if (photoError || !photo || !photo.type.startsWith("image/")) return { path, src: null };
      const bytes = new Uint8Array(await photo.arrayBuffer());
      let binary = "";
      for (const byte of bytes) binary += String.fromCharCode(byte);
      // No reusable signed link is issued, so every new read checks current access.
      return { path, src: `data:${photo.type};base64,${btoa(binary)}` };
    }));
  });