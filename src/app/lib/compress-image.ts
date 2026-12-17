const MAX_DIMENSION = 1400;
const OUTPUT_QUALITY = 0.82;
const SKIP_COMPRESSION_THRESHOLD = 350 * 1024; // 350 KB

/**
 * Compress a user-selected screenshot in the browser so uploads stay fast
 * and well below the Vercel 4.5 MB serverless body limit.
 */
export async function compressImageForUpload(file: File): Promise<File> {
  if (file.size <= SKIP_COMPRESSION_THRESHOLD) {
    return file;
  }

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Unable to read image file."));
      el.src = bitmapUrl;
    });

    const scale = Math.min(
      1,
      MAX_DIMENSION / Math.max(img.naturalWidth || 1, img.naturalHeight || 1),
    );
    const targetW = Math.max(1, Math.round(img.naturalWidth * scale));
    const targetH = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", OUTPUT_QUALITY),
    );

    if (!blob || blob.size >= file.size) {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "screenshot";
    return new File([blob], `${baseName}.webp`, { type: "image/webp" });
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}
