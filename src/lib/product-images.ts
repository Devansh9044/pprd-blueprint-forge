export const STORAGE_PREFIX = "storage:";

/** Only catalog-linked images are served; disabled products require an admin. */
export function allowedImagePaths(
  requested: string[],
  products: { image_url: string | null; enabled: boolean }[],
  isAdmin: boolean,
): string[] {
  const allowed = new Set(products
    .filter((p) => p.enabled || isAdmin)
    .map((p) => p.image_url));
  return [...new Set(requested)].filter((path) => allowed.has(STORAGE_PREFIX + path));
}