const LOCAL_IMAGES = [
  "/img/destinationBg.webp",
  "/img/image_1863.webp",
  "/img/image_1864.webp",
] as const;

/** Local images from /public/img — no external API. */
export function aiImage(
  _prompt: string,
  opts: { width?: number; height?: number; seed?: number } = {},
) {
  const { seed = 1 } = opts;
  const index = Math.abs(seed) % LOCAL_IMAGES.length;
  return LOCAL_IMAGES[index];
}
