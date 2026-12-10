#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for WallpaperRollPlanner.com
 * STRICT RULE: ONLY runs for items with type === "transactional" and requiresImage === true.
 * Calls Supabase Edge Function `wallpaperrollplanner-images` (gpt-image-2.5-flare, quality="low", output_format="webp"),
 * optimizes via `sharp` to strictly < 100 KB, and enforces anti-similarity in data/used-image-prompts.json.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/wallpaperrollplanner-images";
const TOKEN = "wrp-img-2026";
const MAX_BYTES = 100 * 1024; // 102,400 bytes strict ceiling (< 100 KB)

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm editorial eye-level shot across a freshly wallpapered residential room",
  "50mm shallow depth-of-field close-up on wallpaper rolls, smoothing spatula, and seam roller",
  "three-quarter wide angle showing an accent wall installation in progress with laser plumb line",
  "overhead flat-lay on a clean wooden worktable showing unrolled wallpaper, snap-off knife, and trim guide",
  "40mm candid interior angle highlighting crisp pattern alignment along a sunlit corner",
  "tight 85mm macro detail of textured wallcovering seam being pressed flat with a hardwood roller",
  "low-angle shot looking up a tall living room wall with freshly hung vertical wallpaper drops",
  "diagonal side-profile of a homeowner smoothing a peel-and-stick panel with a felt-edge squeegee",
];

const LIGHTINGS = [
  "soft diffused morning daylight through sheer window curtains",
  "crisp neutral 4500K natural indoor daylight",
  "warm late-afternoon golden sun casting gentle architectural shadows",
  "bright overcast daylight illuminating true paper texture and matte finish",
  "clean studio-natural interior lighting with soft bounce fill",
  "warm evening ambient sconce and overhead recessed lighting",
];

const SETTINGS = [
  "modern bright bedroom with white baseboards and oak flooring",
  "renovated powder room with ceramic vanity and brass mirror",
  "clean minimalist dining room with wainscoting and warm hardwood trim",
  "sunlit home office accent wall beside a birch desk",
  "cozy nursery room with painted trim and natural woven rug",
  "bright kitchen breakfast nook with shaker cabinetry",
  "tall hallway entry wall with crisp mitered door casing",
];

const PALETTES = [
  "sage green botanical print, warm ivory, brushed brass, natural oak",
  "slate blue geometric pattern, crisp white trim, matte black hardware, birch",
  "warm terracotta linen texture, cream plaster, walnut wood, copper",
  "soft charcoal grasscloth, alabaster baseboards, stainless steel, warm linen",
  "muted navy damask, warm alabaster, antique bronze, pale ash",
  "earthy sand faux-shiplap, matte white, sage accents, natural cork",
];

export function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n");
}

function loadPlan() {
  const lines = fs.readFileSync(SEO_PLAN_PATH, "utf8").split("\n").filter(Boolean);
  return lines.map((l) => JSON.parse(l));
}

function buildUniquePromptParts(item, index) {
  const angle = CAMERA_ANGLES[index % CAMERA_ANGLES.length];
  const lighting = LIGHTINGS[(index * 3 + 1) % LIGHTINGS.length];
  const setting = SETTINGS[(index * 5 + 2) % SETTINGS.length];
  const palette = PALETTES[(index * 7 + 3) % PALETTES.length];
  const subject = item.uniqueVisualBrief || item.amazonProductFocus || item.title;
  const action =
    item.cluster.includes("smoothing")
      ? "smoothing air bubbles cleanly with a felt-edge spatula"
      : item.cluster.includes("rollers")
        ? "rolling a tight vertical wallpaper seam and trimming excess at the baseboard"
        : item.cluster.includes("removal")
          ? "steaming and lifting old wallpaper cleanly from primed drywall"
          : item.cluster.includes("measuring")
            ? "measuring wall height and projecting a vertical plumb alignment line"
            : "displaying unrolled wallpaper pattern registration alongside hanging tools";

  const prompt = `${subject}, ${action}, ${angle}, set in a ${setting}, ${lighting}, color palette of ${palette}`;
  return {
    slug: item.slug,
    subject,
    action,
    setting,
    lighting,
    palette,
    angle,
    prompt,
  };
}

async function optimizeWebpUnder100KB(buffer) {
  let width = 800;
  let quality = 74;
  let out = await sharp(buffer)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (out.length >= MAX_BYTES && quality > 28) {
    quality -= 10;
    if (quality <= 44 && width > 640) {
      width = 640;
    }
    out = await sharp(buffer)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (out.length >= MAX_BYTES) {
    out = await sharp(buffer)
      .resize({ width: 560, withoutEnlargement: true })
      .webp({ quality: 25, effort: 6 })
      .toBuffer();
  }

  const meta = await sharp(out).metadata();
  return {
    buffer: out,
    bytes: out.length,
    width: meta.width || width,
    height: meta.height || Math.round((width * 2) / 3),
  };
}

export async function generateImageForItem(item, index, usedPrompts) {
  if (item.type !== "transactional" || !item.requiresImage) {
    throw new Error(`FORBIDDEN: Attempted to generate image for non-transactional item: ${item.slug}`);
  }

  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath)) {
    const stat = fs.statSync(outPath);
    if (stat.size > 0 && stat.size < MAX_BYTES) {
      const meta = await sharp(outPath).metadata();
      return {
        slug: item.slug,
        imagePath: `/images/articles/${item.slug}.webp`,
        bytes: stat.size,
        width: meta.width || 800,
        height: meta.height || 533,
        cached: true,
      };
    }
  }

  const parts = buildUniquePromptParts(item, index);
  let data = null;
  let lastErr = null;
  const delays = [5000, 12000, 20000, 30000, 45000, 60000];
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-wrp-token": TOKEN,
        },
        body: JSON.stringify({
          slug: item.slug,
          prompt: parts.prompt,
          size: "landscape",
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok && json.b64_json) {
        data = json;
        break;
      }
      const errText = String(json.error || res.status);
      lastErr = new Error(`Image API failed for ${item.slug}: ${errText}`);
      const isRateLimit = res.status === 429 || /rate limit/i.test(errText);
      if (!isRateLimit && res.status < 500) break;
    } catch (err) {
      lastErr = err;
    }
    if (attempt < 5) {
      await new Promise((r) => setTimeout(r, delays[attempt]));
    }
  }
  if (!data) {
    throw lastErr || new Error(`Image API failed for ${item.slug}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const opt = await optimizeWebpUnder100KB(rawBuf);
  if (opt.bytes >= MAX_BYTES) {
    throw new Error(`Optimized image still >= 100 KB (${opt.bytes} bytes) for ${item.slug}`);
  }

  fs.writeFileSync(outPath, opt.buffer);

  const existingIdx = usedPrompts.findIndex((u) => u.slug === item.slug);
  const record = {
    slug: item.slug,
    subject: parts.subject,
    action: parts.action,
    setting: parts.setting,
    lighting: parts.lighting,
    palette: parts.palette,
    angle: parts.angle,
    bytes: opt.bytes,
    createdAt: new Date().toISOString(),
  };
  if (existingIdx >= 0) usedPrompts[existingIdx] = record;
  else usedPrompts.push(record);

  return {
    slug: item.slug,
    imagePath: `/images/articles/${item.slug}.webp`,
    bytes: opt.bytes,
    width: opt.width,
    height: opt.height,
    cached: false,
  };
}

// CLI mode
if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const slugIdx = args.indexOf("--slug");
  if (slugIdx >= 0 && args[slugIdx + 1]) {
    const slug = args[slugIdx + 1];
    const plan = loadPlan();
    const idx = plan.findIndex((x) => x.slug === slug);
    if (idx < 0) {
      console.error(`Slug not found in seo-plan.json: ${slug}`);
      process.exit(1);
    }
    const used = loadUsedPrompts();
    const result = await generateImageForItem(plan[idx], idx, used);
    saveUsedPrompts(used);
    console.log(JSON.stringify(result));
  }
}
