import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve("public");
const EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

/** @type {{ maxWidth: number; quality: number }} */
const PRESETS = {
  founder: { maxWidth: 1600, quality: 68 },
  product: { maxWidth: 1200, quality: 70 },
  services: { maxWidth: 1400, quality: 70 },
  franchise: { maxWidth: 1400, quality: 70 },
  beforeafter: { maxWidth: 1400, quality: 72 },
  video: { maxWidth: 1280, quality: 72 },
  default: { maxWidth: 1600, quality: 72 },
};

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (EXTS.has(path.extname(entry.name).toLowerCase())) out.push(full);
  }
  return out;
}

function presetFor(file) {
  const rel = path.relative(ROOT, file).replaceAll("\\", "/");
  if (rel.startsWith("founder/")) return PRESETS.founder;
  if (rel.startsWith("product/")) return PRESETS.product;
  if (rel.startsWith("services/")) return PRESETS.services;
  if (rel.startsWith("franchise/")) return PRESETS.franchise;
  if (rel.startsWith("beforeafter/")) return PRESETS.beforeafter;
  if (rel.startsWith("video/")) return PRESETS.video;
  return PRESETS.default;
}

async function optimizeOne(file) {
  const before = fs.statSync(file).size;
  if (before < 120_000) return { file, before, after: before, skipped: true };

  const { maxWidth, quality } = presetFor(file);
  const ext = path.extname(file).toLowerCase();
  const input = fs.readFileSync(file);
  const image = sharp(input, { failOn: "none" }).rotate();
  const meta = await image.metadata();
  const width = meta.width && meta.width > maxWidth ? maxWidth : meta.width;

  let pipeline = sharp(input, { failOn: "none" }).rotate();
  if (width) pipeline = pipeline.resize({ width, withoutEnlargement: true });

  let out;
  if (ext === ".png") {
    // Keep PNG for logos/overlays with transparency; otherwise convert heavy PNGs to JPEG
    const hasAlpha = Boolean(meta.hasAlpha);
    if (hasAlpha || before < 400_000) {
      out = await pipeline.png({ compressionLevel: 9, palette: true, quality: 80 }).toBuffer();
    } else {
      const jpgPath = file.replace(/\.png$/i, ".jpg");
      out = await pipeline.jpeg({ quality, mozjpeg: true }).toBuffer();
      if (out.length < before) {
        fs.writeFileSync(jpgPath, out);
        // keep original png only if still referenced as png; overwrite in place as jpeg bytes under same name is wrong
        // For atelier-neon-bg.png used as background — convert file to optimized jpeg and update later if needed
        fs.writeFileSync(file, await sharp(out).png({ compressionLevel: 9, quality: 80 }).toBuffer());
        const afterPng = fs.statSync(file).size;
        return { file, before, after: afterPng, skipped: false };
      }
      return { file, before, after: before, skipped: true };
    }
  } else if (ext === ".webp") {
    out = await pipeline.webp({ quality, effort: 6 }).toBuffer();
  } else {
    out = await pipeline.jpeg({ quality, mozjpeg: true }).toBuffer();
  }

  if (out.length >= before * 0.98) {
    return { file, before, after: before, skipped: true };
  }

  fs.writeFileSync(file, out);
  return { file, before, after: out.length, skipped: false };
}

const files = walk(ROOT);
let saved = 0;
let bytesBefore = 0;
let bytesAfter = 0;

for (const file of files) {
  try {
    const result = await optimizeOne(file);
    bytesBefore += result.before;
    bytesAfter += result.after;
    if (!result.skipped) {
      saved += 1;
      const mb = (n) => (n / 1e6).toFixed(2);
      console.log(
        `✓ ${path.relative(process.cwd(), file)}  ${mb(result.before)}MB → ${mb(result.after)}MB`
      );
    }
  } catch (err) {
    console.error(`✗ ${file}:`, err.message);
  }
}

console.log(
  `\nOptimized ${saved} files. ${(bytesBefore / 1e6).toFixed(1)}MB → ${(bytesAfter / 1e6).toFixed(1)}MB (saved ${((bytesBefore - bytesAfter) / 1e6).toFixed(1)}MB)`
);
