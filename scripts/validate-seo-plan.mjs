#!/usr/bin/env node
/**
 * Validates data/seo-plan.json for:
 * - Exact counts: 1500 transactional + 100 informational = 1600 total
 * - 0 duplicate slugs, 0 duplicate primaryKeywords, 0 duplicate titles
 * - Valid targetTransactionalSlug references in the same cluster
 * - Strict image rule: requiresImage === false on informational, true on transactional
 */
import fs from "node:fs";
import path from "node:path";

const PLAN_PATH = path.join(process.cwd(), "data", "seo-plan.json");

if (!fs.existsSync(PLAN_PATH)) {
  console.error("Missing data/seo-plan.json");
  process.exit(1);
}

const lines = fs.readFileSync(PLAN_PATH, "utf8").split("\n").filter(Boolean);
const items = lines.map((l, i) => {
  try {
    return JSON.parse(l);
  } catch (err) {
    console.error(`Invalid JSON at line ${i + 1}: ${err.message}`);
    process.exit(1);
  }
});

const transactional = items.filter((x) => x.type === "transactional");
const informational = items.filter((x) => x.type === "informational");

const errors = [];
if (items.length !== 1600) errors.push(`Expected 1600 total items, found ${items.length}`);
if (transactional.length !== 1500)
  errors.push(`Expected 1500 transactional items, found ${transactional.length}`);
if (informational.length !== 100)
  errors.push(`Expected 100 informational items, found ${informational.length}`);

const slugs = new Set();
const keywords = new Set();
const titles = new Set();
const transBySlug = new Map(transactional.map((t) => [t.slug, t]));

for (const item of items) {
  if (slugs.has(item.slug)) errors.push(`Duplicate slug: ${item.slug}`);
  slugs.add(item.slug);

  const kw = item.primaryKeyword.toLowerCase().trim();
  if (keywords.has(kw)) errors.push(`Duplicate primaryKeyword: ${kw}`);
  keywords.add(kw);

  const tt = item.title.toLowerCase().trim();
  if (titles.has(tt)) errors.push(`Duplicate title: ${item.title}`);
  titles.add(tt);

  if (item.type === "informational") {
    if (item.requiresImage !== false) {
      errors.push(`Informational item has requiresImage !== false: ${item.slug}`);
    }
    if (item.uniqueVisualBrief !== null) {
      errors.push(`Informational item has non-null uniqueVisualBrief: ${item.slug}`);
    }
    if (item.minWords !== 850) {
      errors.push(`Informational item minWords !== 850: ${item.slug}`);
    }
    const target = transBySlug.get(item.targetTransactionalSlug);
    if (!target) {
      errors.push(`Missing targetTransactionalSlug ${item.targetTransactionalSlug} for ${item.slug}`);
    } else if (target.cluster !== item.cluster) {
      errors.push(
        `Cross-cluster targetTransactionalSlug for ${item.slug}: ${item.cluster} -> ${target.cluster}`
      );
    }
  } else if (item.type === "transactional") {
    if (item.requiresImage !== true) {
      errors.push(`Transactional item has requiresImage !== true: ${item.slug}`);
    }
    if (!item.uniqueVisualBrief) {
      errors.push(`Transactional item missing uniqueVisualBrief: ${item.slug}`);
    }
    if (item.minWords !== 1100) {
      errors.push(`Transactional item minWords !== 1100: ${item.slug}`);
    }
  } else {
    errors.push(`Unknown type ${item.type} on ${item.slug}`);
  }
}

if (errors.length > 0) {
  console.error(`VALIDATION FAILED with ${errors.length} errors:`);
  for (const e of errors.slice(0, 30)) console.error("  -", e);
  process.exit(1);
}

console.log(
  `VALIDATION PASSED: ${items.length} total (${transactional.length} transactional, ${informational.length} informational), 0 duplicate slugs, 0 duplicate keywords, 0 duplicate titles, 0 cannibalization.`
);
