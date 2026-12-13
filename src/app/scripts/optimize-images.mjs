import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const GALLERY_INPUT_DIR = path.join(ROOT, "src/app/scripts/input/gallery");
const GALLERY_OUTPUT_DIR = path.join(ROOT, "public/gallery");
const TECH_INPUT_DIR = path.join(ROOT, "src/app/scripts/input/technicians");
const TECH_OUTPUT_DIR = path.join(ROOT, "public/technicians");

const SUPPORTED_EXTS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".heic",
  ".avif",
]);
const MAX_RECOMMENDED_BYTES = 250 * 1024;

function toSlug(filename) {
  const base = path.basename(filename, path.extname(filename));
  return base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function listImages(dir) {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    return entries
      .filter(
        (entry) =>
          entry.isFile() &&
          SUPPORTED_EXTS.has(path.extname(entry.name).toLowerCase()),
      )
      .map((entry) => entry.name)
      .sort();
  } catch (err) {
    if (
      err &&
      typeof err === "object" &&
      "code" in err &&
      err.code === "ENOENT"
    ) {
      return null;
    }
    throw err;
  }
}

async function warnIfOversized(filePath) {
  const stats = await fs.stat(filePath);
  if (stats.size > MAX_RECOMMENDED_BYTES) {
    const kb = Math.round(stats.size / 1024);
    console.warn(
      `Warning: ${path.relative(ROOT, filePath)} is ${kb} KB (> 250 KB)`,
    );
  }
}

async function processGallery() {
  const files = await listImages(GALLERY_INPUT_DIR);
  if (!files || files.length === 0) {
    console.log(
      `No gallery inputs found in ${path.relative(ROOT, GALLERY_INPUT_DIR)}. Skipping gallery.`,
    );
    return;
  }

  await fs.mkdir(GALLERY_OUTPUT_DIR, { recursive: true });

  for (const file of files) {
    const slug = toSlug(file);
    const inputPath = path.join(GALLERY_INPUT_DIR, file);
    const fullOut = path.join(GALLERY_OUTPUT_DIR, `${slug}.webp`);
    const thumbOut = path.join(GALLERY_OUTPUT_DIR, `${slug}-thumb.webp`);

    // .rotate() applies EXIF orientation before sharp strips all metadata by default.
    await sharp(inputPath)
      .rotate()
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(fullOut);

    await sharp(inputPath)
      .rotate()
      .resize({ width: 480, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(thumbOut);

    await warnIfOversized(fullOut);
    await warnIfOversized(thumbOut);
    console.log(
      `Processed gallery: ${file} -> ${slug}.webp + ${slug}-thumb.webp`,
    );
  }
}

async function processTechnicians() {
  const files = await listImages(TECH_INPUT_DIR);
  if (!files || files.length === 0) {
    console.log(
      `No technician inputs found in ${path.relative(ROOT, TECH_INPUT_DIR)}. Skipping technicians.`,
    );
    return;
  }

  await fs.mkdir(TECH_OUTPUT_DIR, { recursive: true });

  for (const file of files) {
    const slug = toSlug(file);
    const inputPath = path.join(TECH_INPUT_DIR, file);
    const outPath = path.join(TECH_OUTPUT_DIR, `${slug}.webp`);

    await sharp(inputPath)
      .rotate()
      .resize({
        width: 800,
        height: 800,
        fit: "cover",
        position: "attention",
      })
      .webp({ quality: 82 })
      .toFile(outPath);

    await warnIfOversized(outPath);
    console.log(`Processed technician: ${file} -> ${slug}.webp`);
  }
}

async function main() {
  await processGallery();
  await processTechnicians();
}

main().catch((err) => {
  console.error("Image optimization failed:", err);
  process.exit(1);
});
