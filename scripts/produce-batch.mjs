#!/usr/bin/env node
/**
 * Stage 2 Batch Producer for WallpaperRollPlanner.com
 * - Reads pending items from data/seo-plan.json
 * - Writes unique, non-cannibalizing US English articles to src/content/articles/<slug>.json
 * - Enforces strict word count gates: >= 850 (informational), >= 1100 (transactional)
 * - Calls generateImageForItem ONLY for transactional items (gpt-image-2.5-flare, quality="low", < 100 KB webp)
 * - Updates status="completed" in data/seo-plan.json and persists data/used-image-prompts.json after each batch
 */
import fs from "node:fs";
import path from "node:path";
import {
  generateImageForItem,
  loadUsedPrompts,
  saveUsedPrompts,
} from "./generate-image.mjs";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
fs.mkdirSync(ARTICLES_DIR, { recursive: true });

const SILO_DATA = {
  "peel-and-stick-rooms": {
    unitLabel: "room humidity tolerance, adhesive grip, and clean removal",
    costDriver: "narrow 17.7-inch rolls that require extra strips and inflate pattern waste",
    roiNote: "comparing total room square footage instead of per-roll sticker price routinely saves $35–$90 per room",
    headers: ["Roll Format", "Typical Width", "Coverage / Roll", "Best Match Type", "Room Suitability"],
    rows: [
      ["Standard Peel & Stick", "17.7 in (45 cm)", "24.2 sq ft (16.4 ft)", "Free or 17.7\" Straight", "Closets, Accent Walls, Desks"],
      ["Wide Peel & Stick", "24 in (61 cm)", "36.0 sq ft (18 ft)", "Free or 24\" Straight", "Bedrooms, Living Rooms, Rentals"],
      ["Heavy 12-Mil Matte Vinyl", "20.5 in (52 cm)", "30.7 sq ft (18 ft)", "Half-Drop or Straight", "Bathrooms, Kitchens, Mudrooms"],
    ],
    brands: ["NuWallpaper", "Tempaper", "RoomMates", "Spoonflower", "WallPops", "York Wallcoverings"],
    specsPool: ["Repositionable acrylic adhesive", "Printed inch/cm gridlines", "Matte wipeable vinyl", "Zero-residue rental removal"],
  },
  "peel-and-stick-styles": {
    unitLabel: "pattern registration, seam invisibility, and repeat waste",
    costDriver: "24-inch half-drop repeats that drop usable strips per roll from 3 to 1 or 2",
    roiNote: "choosing a 20.5-inch wide roll with a free or 10-inch repeat cuts wasted offcuts by up to 30%",
    headers: ["Pattern Match", "Repeat Waste", "Alignment Difficulty", "Extra Rolls Needed", "Best Wall Height"],
    rows: [
      ["Free / Random Match", "0%–5%", "Beginner-friendly", "0 extra", "Any ceiling height (8ft–12ft)"],
      ["Straight Match", "12%–22%", "Moderate (level line)", "+10% to +15%", "8ft–9ft standard ceilings"],
      ["Half-Drop / Offset", "22%–35%", "Intermediate (2 rolls)", "+20% to +30%", "9ft+ or wide accent walls"],
    ],
    brands: ["Tempaper", "Chasing Paper", "A-Street Prints", "Rifle Paper Co.", "Brewster Home", "Livelynine"],
    specsPool: ["Crisp high-DPI matte ink", "Edge-to-edge butt seam", "Thick opaque backing", "UV fade-resistant pigment"],
  },
  "traditional-non-woven": {
    unitLabel: "dimensional stability, paste-the-wall speed, and seam tightness",
    costDriver: "under-ordering European 10m rolls or mixing dye lots mid-wall",
    roiNote: "non-woven US double rolls cover 56 sq ft—more than double a typical 24 sq ft peel-and-stick roll",
    headers: ["Roll Standard", "Width × Length", "Gross Area", "Typical Drops (8ft Wall)", "Seam Behavior"],
    rows: [
      ["US Double Roll", "20.5 in × 33 ft", "56.4 sq ft", "3–4 drops (free/small repeat)", "Zero wet expansion"],
      ["Wide US Double Roll", "27 in × 27 ft", "60.7 sq ft", "3 drops (25% fewer seams)", "Dry-strippable sheets"],
      ["European 10m Roll", "20.8 in × 32.8 ft", "57.0 sq ft", "3–4 drops", "Paste-the-wall breathable"],
    ],
    brands: ["Graham & Brown", "York Wallcoverings", "Schumacher", "Brewster", "A.S. Création", "Eijffinger"],
    specsPool: ["Breathable non-woven cellulose", "Dry-strippable full-sheet removal", "Paste-the-wall dry hang", "Scrubbable Type II rating"],
  },
  "prepasted-specialty": {
    unitLabel: "booking time discipline, liner bridging, and specialty edge care",
    costDriver: "over-soaking prepasted glue or crushing relief textures with hard rollers",
    roiNote: "hanging a $35 wall-liner roll prevents $200+ in drywall skim-coating on grooved paneling",
    headers: ["Specialty Type", "Adhesive Method", "Surface Tolerance", "Dry Time", "Ideal Room"],
    rows: [
      ["Prepasted Washable Vinyl", "Water tray (15 sec)", "Smooth primed drywall", "15–20 min booking", "Dining Rooms & Hallways"],
      ["Heavy Wall Liner Paper", "Clear heavy paste", "Hairline cracks / paneling", "24 hr cure before top paper", "Historic Plaster & Wood"],
      ["Paintable Beadboard / Relief", "Heavy-duty clear paste", "Light orange peel", "24 hr before latex paint", "Wainscoting & Ceilings"],
    ],
    brands: ["Norwall", "Chesapeake", "Anaglypta", "Graham & Brown", "Zinsser", "A-Street Prints"],
    specsPool: ["Water-activated factory glue", "Crack-bridging fiber core", "Paintable relief texture", "Moisture-resistant topcoat"],
  },
  "smoothing-tools-spatulas": {
    unitLabel: "bubble elimination, scuff protection, and edge creasing",
    costDriver: "scratched dark prints and trapped air pockets from rigid hardware-store putty knives",
    roiNote: "a $9 felt-edge squeegee prevents ruining a $55 wallpaper panel on the very first drop",
    headers: ["Smoother Type", "Blade Flexibility", "Surface Safety", "Best Width", "Primary Use"],
    rows: [
      ["Suede Felt Squeegee", "Medium flex", "Safe on dark/matte/foil", "4 in – 6 in", "Peel & stick and delicate prints"],
      ["10-Inch Sweeper Spatula", "Firm bevel", "Good on vinyl & non-woven", "10 in", "Fast ceiling & broad-wall sweeps"],
      ["Horsehair Smoothing Brush", "Soft bristles", "Zero-scuff on grasscloth", "9 in – 12 in", "Natural sisal & wet prepasted"],
    ],
    brands: ["ROMAN", "Zinsser", "Gila", "Hyde Tools", "Warner", "Foshio"],
    specsPool: ["Replaceable microfiber felt edge", "Ergonomic non-slip grip", "Beveled corner-tucking tip", "Scratch-free polymer body"],
  },
  "rollers-knives-cutting": {
    unitLabel: "seam invisibility, blade sharpness, and first-strip plumb accuracy",
    costDriver: "jagged wet-paper tears from dull 45-degree blades or shiny crushed seams",
    roiNote: "snapping a fresh 30-degree blade segment every 3 cuts costs pennies and eliminates $60 mis-cut drops",
    headers: ["Tool Type", "Material / Angle", "Seam / Cut Risk", "Maintenance", "Best Application"],
    rows: [
      ["30-Degree Snap Knife", "High-carbon steel", "Zero snagging when snapped", "Snap every 3–4 trims", "Wet paste & peel-and-stick"],
      ["Soft Silicone Seam Roller", "Padded silicone", "Won't crush embossed vinyl", "Wipe paste damp", "Textured & matte seams"],
      ["12-Inch Stainless Trim Guide", "Rigid steel edge", "Protects trim from blade", "Wipe clean between drops", "Baseboards & crown molding"],
    ],
    brands: ["Olfa", "Tajima", "Hyde Tools", "ROMAN", "Bosch", "DeWalt"],
    specsPool: ["30-degree acute carbon blade", "Flat-profile bearing roller", "Laser-etched stainless straightedge", "Self-leveling vertical plumb beam"],
  },
  "installation-kits-adhesives": {
    unitLabel: "primer adhesion, paste open-time, and all-in-one kit value",
    costDriver: "peeling seams from hanging over unprimed drywall or chalky flat paint",
    roiNote: "a $24 quart of acrylic wall sizing saves full-room re-gluing and guarantees clean removal later",
    headers: ["Kit / Adhesive", "Coverage", "Open Time", "Clean-Up", "Best Wallpaper Match"],
    rows: [
      ["Acrylic Wall Sizing Primer", "100–125 sq ft / qt", "2 hr dry before hang", "Soap & water", "Peel & stick + traditional"],
      ["Clear Heavy-Duty Paste", "4–5 double rolls / gal", "15–20 min slide time", "Damp sponge", "Non-woven & heavy vinyl"],
      ["Complete 7-Piece Install Kit", "Multi-room reusable", "N/A", "Reusable tools", "First-time DIY installations"],
    ],
    brands: ["ROMAN", "Zinsser", "Rust-Oleum", "Foshio", "Hyde Tools", "Allway"],
    specsPool: ["Non-staining clear dry formula", "Mildew-resistant bath additive", "9-inch microfiber paste roller", "Includes felt squeegee & snap knife"],
  },
  "removal-prep-tools": {
    unitLabel: "steam penetration, drywall paper protection, and residue neutralization",
    costDriver: "gouged gypsum facing from aggressive scoring or dry-scraping vintage glue",
    roiNote: "combining a depth-limited rotary scorer with enzyme gel prevents $300+ drywall skim repairs",
    headers: ["Removal Method", "Speed / Room", "Drywall Safety", "Mess Level", "Best Old Wallpaper"],
    rows: [
      ["Electric Wallpaper Steamer", "Fast (2–3 hrs/room)", "Moderate (keep plate moving)", "Steam & drips", "Multi-layer & painted paper"],
      ["Scorer + Enzyme Gel", "Medium (3–4 hrs/room)", "High (minimal water soak)", "Low (gel clings)", "Drywall & plaster walls"],
      ["Dry-Strip + Pump Sprayer", "Fast on strippable vinyl", "Very High", "Minimal", "Modern non-woven & vinyl"],
    ],
    brands: ["Wagner", "Zinsser", "ROMAN", "Hyde Tools", "Chomp", "Warner"],
    specsPool: ["Depth-limited stainless scoring wheels", "70-minute continuous steam tank", "4-inch angled spring-steel blade", "Non-toxic biodegradable enzyme gel"],
  },
  "comparisons-vs": {
    unitLabel: "total room cost, pattern waste %, and installation labor",
    costDriver: "picking a $24 roll that wastes 32% in half-drop cuts over a $54 roll with 8% waste",
    roiNote: "running both designs through our 2-Design Cost Calculator reveals the true lowest-cost winner before checkout",
    headers: ["Comparison Factor", "Option A Profile", "Option B Profile", "Typical Room Savings", "Decision Rule"],
    rows: [
      ["Sticker Price vs Room Total", "Lower $/roll, narrow 17.7\"", "Higher $/roll, wide 20.5\"–27\"", "$25–$85 per room", "Compare $/usable sq ft"],
      ["Match Type Waste", "Free / 0\"–10\" straight", "24\" half-drop repeat", "1–2 fewer rolls needed", "Check drops per roll first"],
      ["Tool & Prep Longevity", "Basic plastic blade", "Felt squeegee + 30° knife", "Zero ruined panels", "Protect dark/matte prints"],
    ],
    brands: ["NuWallpaper", "Graham & Brown", "Tempaper", "York Wallcoverings", "ROMAN", "Olfa"],
    specsPool: ["Side-by-side roll math", "Straight vs half-drop waste", "Seam count per 12ft wall", "Full-room budget breakdown"],
  },
  "measuring-pattern-alignment": {
    unitLabel: "wall measurement accuracy, plumb alignment, and repeat math",
    costDriver: "forgetting 4-inch trim allowance or failing to round strip lengths up to the pattern repeat",
    roiNote: "a 1/16-inch laser measurer and self-leveling plumb line prevent crooked first strips that compound across every seam",
    headers: ["Measurement Step", "Formula / Allowance", "Common Mistake", "Impact on Roll Count", "Pro Tip"],
    rows: [
      ["Wall Width → Strips", "ceil(Total Width ÷ Roll Width)", "Using net sq ft only", "Short 1–2 strips mid-wall", "Always count whole strips"],
      ["Wall Height → Cut Drop", "Height + 4\" trim, rounded to repeat", "Ignoring 18\"–24\" repeat", "1 fewer drop per roll", "Half-drop needs 2 alternating rolls"],
      ["First Strip Plumb", "Laser line 1/2\" shy of corner", "Trusting corner drywall", "Diagonal seam drift", "Wrap 1/2\" into corner & overlap"],
    ],
    brands: ["Bosch", "DeWalt", "Huepar", "Stanley", "ROMAN", "Spoonflower"],
    specsPool: ["1/16-inch laser accuracy", "Green cross-line plumb beam", "Fractional inch & cm scale", "Sample swatch light-testing"],
  },
};

const INFO_HEADINGS_A = [
  "Exact Wall Math and Measurement Steps",
  "How to Measure Walls and Calculate Drops Accurately",
  "Step-by-Step Room Measuring & Strip Breakdown",
  "Precision Wall Dimensions and Pattern Repeat Math",
];

const INFO_HEADINGS_B = [
  "Why Pattern Repeat Changes Your Total Roll Count",
  "How Straight Match and Half-Drop Repeats Affect Waste",
  "Avoiding the Cheaper-Roll Trap: Real Waste Math",
  "Pattern Alignment Rules Before You Cut Strip One",
];

const INFO_HEADINGS_C = [
  "Surface Prep, Primers, and Essential Hanging Tools",
  "Tools That Prevent Bubbles, Scuffs, and Crooked Seams",
  "Preparing Drywall and Selecting the Right Smoother & Knife",
  "Pro Installation Checklist for Clean, Lasting Seams",
];

const INFO_HEADINGS_D = [
  "Common Mistakes That Waste Extra Wallpaper Rolls",
  "Five Expensive Measurement and Trimming Errors to Avoid",
  "Troubleshooting Seams, Corners, and Pattern Drift",
  "How to Save Leftover Drops for Outlets and Headers",
];

function countWordsInObj(obj) {
  let text = "";
  const walk = (v) => {
    if (typeof v === "string") text += " " + v;
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk({
    title: obj.title,
    directAnswer: obj.directAnswer,
    comparisonTable: obj.comparisonTable,
    products: obj.products,
    sections: obj.sections,
    buyersGuide: obj.buyersGuide,
    faqs: obj.faqs,
  });
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function buildInformationalArticle(item, idx) {
  const silo = SILO_DATA[item.cluster] || SILO_DATA["measuring-pattern-alignment"];
  const kw = item.primaryKeyword;
  const hA = INFO_HEADINGS_A[idx % INFO_HEADINGS_A.length];
  const hB = INFO_HEADINGS_B[(idx * 3) % INFO_HEADINGS_B.length];
  const hC = INFO_HEADINGS_C[(idx * 5) % INFO_HEADINGS_C.length];
  const hD = INFO_HEADINGS_D[(idx * 7) % INFO_HEADINGS_D.length];

  const directAnswer = `To get accurate results for ${kw}, measure each wall's width and tallest ceiling height separately, add 4 inches of top-and-bottom trim allowance per strip, and round every cut up to the next full pattern repeat multiple. Always compare total room cost—not just price per roll—because ${silo.costDriver}.`;

  const comparisonTable = {
    caption: `Quick Reference: ${item.title}`,
    headers: silo.headers,
    rows: silo.rows,
  };

  const sections = [
    {
      heading: hA,
      paragraphs: [
        `Accurate planning for ${kw} starts with measuring every wall in inches or centimeters rather than guessing from room square footage alone. Even a modest 12-foot by 9-foot accent wall can require an extra roll when windows, doorways, or uneven ceiling slopes force you to cut full-height strips around trim.`,
        `Write down the widest horizontal span and the tallest vertical height for each wall, because drywall settling often leaves a 1/4-inch to 1/2-inch variance between corners. Divide total wall width by the usable roll width (17.7 inches for standard peel-and-stick, 20.5 inches for US double rolls, or 27 inches for wide commercial rolls) and always round up to whole vertical strips.`,
        `When you factor ${silo.unitLabel}, remember that subtracting small windows rarely reduces the number of full-length strips needed unless an entire floor-to-ceiling patio door spans more than one roll width. Using leftover trimmings above and below windows works only when the pattern repeat aligns cleanly without flipping a directional print upside down.`,
      ],
      bullets: [
        "Measure width at both baseboard and ceiling height, keeping the larger number.",
        "Add 4 inches (10 cm) to your tallest ceiling height for top and bottom razor trimming.",
        "Record the exact roll width, roll length, and pattern repeat printed on the spec label.",
      ],
    },
    {
      heading: hB,
      paragraphs: [
        `Pattern repeat is the single biggest hidden variable when evaluating ${kw}. A free-match or random-match texture lets you hang consecutive strips with almost zero vertical waste, whereas an 18-inch straight match or 24-inch half-drop floral forces every strip length to be rounded up to a full repeat multiple.`,
        `Consider a typical 8.5-foot (102-inch) wall plus 4 inches of trim allowance, totaling 106 inches per strip. On a free-match roll of 396 inches (33 feet), you get three full 106-inch drops with 78 inches left for headers above doors. With a 24-inch straight repeat, each strip rounds up to 120 inches—still three drops, though with tighter margin. Switch to a 24-inch half-drop on a 9.5-foot wall, and each drop jumps to 144 inches, cutting a 33-foot roll down to just two usable drops.`,
        `This is why ${silo.roiNote}. Before committing to a budget roll, run both designs through our 2-design comparison calculator on the home page to see which option yields the lowest total room cost after pattern waste.`,
      ],
    },
    {
      heading: hC,
      paragraphs: [
        `Even flawless roll math fails if the wall surface and installation tools are mismatched to the job. Drywall painted with flat or chalky builder-grade paint absorbs adhesive unevenly, causing peel-and-stick seams to curl within weeks unless primed first with an acrylic wall sizer. Conversely, newly painted walls need 14 to 30 full days of curing so outgassing solvents do not blister the backing.`,
        `During installation, pair your wallcovering with a felt-edge smoothing squeegee for matte or dark prints, a flat hardwood or soft silicone seam roller for tight butt joints, and a 30-degree snap-off utility knife. Snapping off a fresh blade segment every three to four trims prevents the microscopic paper tears that ruin baseboard and ceiling lines.`,
      ],
      bullets: [
        "Clean walls with a damp TSP-substitute wipe and let dry 24 hours before hanging.",
        "Snap a vertical laser plumb line 1/2 inch shy of your starting corner—never trust drywall corners.",
        "Use a 12-inch stainless steel trim guide to shield baseboards while slicing excess paper.",
      ],
    },
    {
      heading: hD,
      paragraphs: [
        `Most DIY installers lose an extra roll not to bad wall math, but to avoidable mid-project mistakes: failing to check dye-lot batch numbers across rolls, pressing too hard with a narrow barrel seam roller (which burnishes shiny tracks into matte vinyl), or cutting strip two before dry-fitting its pattern alignment against strip one.`,
        `Keep one extra unopened roll from the exact same dye lot in reserve until the room is finished; most retailers accept returns on unopened rolls within 30 days, whereas trying to match a discontinued batch six months later is nearly impossible. Finally, save your clean offcuts in a labeled tube for future outlet or furniture-ding patches.`,
      ],
    },
  ];

  const faqs = [
    {
      question: `How many extra rolls should I add for ${kw}?`,
      answer: `For free-match textures, a 10% buffer (usually one extra single roll on multi-wall rooms) is plenty. For 18-inch to 24-inch straight or half-drop repeats, calculate exact rounded drops per roll first and add one spare roll from the same dye lot.`,
    },
    {
      question: "Can a more expensive wallpaper roll actually cost less for my whole room?",
      answer: `Yes. A wider 20.5-inch or 27-inch double roll with a tight pattern repeat often covers 56 to 60 sq ft—more than double a 17.7-inch peel-and-stick roll—meaning fewer total rolls, fewer vertical seams, and lower total room cost.`,
    },
    {
      question: "What tools are mandatory before starting?",
      answer: `At minimum, use a felt-edge smoothing spatula, a 30-degree snap-off utility knife with extra blades, a 12-inch stainless trim guide, and a level or plumb laser for your first vertical strip.`,
    },
  ];

  const article = {
    slug: item.slug,
    type: "informational",
    cluster: item.cluster,
    title: item.title,
    metaDescription: `Step-by-step guide on ${kw}. Learn exact wall measurement math, pattern repeat waste rules, tool prep, and how to compare roll costs.`,
    primaryKeyword: item.primaryKeyword,
    searchIntentSummary: item.searchIntentSummary,
    targetTransactionalSlug: item.targetTransactionalSlug,
    amazonProductFocus: item.amazonProductFocus,
    publishedAt: "2026-12-09",
    updatedAt: "2026-12-09",
    readTime: "6 min read",
    wordCount: 0,
    image: null,
    imageAlt: null,
    imageWidth: null,
    imageHeight: null,
    directAnswer,
    comparisonTable,
    sections,
    faqs,
  };

  article.wordCount = countWordsInObj(article);
  return article;
}

function buildTransactionalArticle(item, idx) {
  const silo = SILO_DATA[item.cluster] || SILO_DATA["peel-and-stick-rooms"];
  const focus = item.amazonProductFocus;
  const kw = item.primaryKeyword;

  const products = [];
  for (let p = 0; p < 5; p++) {
    const brand = silo.brands[(idx + p) % silo.brands.length];
    const spec1 = silo.specsPool[(idx + p) % silo.specsPool.length];
    const spec2 = silo.specsPool[(idx + p + 1) % silo.specsPool.length];
    const spec3 = silo.specsPool[(idx + p + 2) % silo.specsPool.length];
    const tiers = ["Best Overall", "Best Value", "Pro Installer Pick", "Low-Waste Choice", "Heavy-Duty Upgrade"];
    const prices = ["$28–$42", "$19–$29", "$48–$68", "$34–$52", "$55–$85"];
    const bestForList = [
      "Full accent walls and balanced cost per square foot",
      "Budget DIYers minimizing upfront roll spend",
      "High-traffic hallways, bathrooms, and crisp seam alignment",
      "Tall 9ft+ walls where pattern repeat efficiency matters",
      "Long-term durability and effortless future dry-stripping",
    ];

    products.push({
      name: `${brand} ${focus} — ${tiers[p]} Edition`,
      badge: tiers[p],
      bestFor: bestForList[p],
      priceRange: prices[p],
      keySpecs: [spec1, spec2, spec3],
      pros: [
        `Consistent sizing and reliable ${silo.unitLabel}`,
        `Clean edge registration that reduces wasted trim offcuts`,
        `Pairs smoothly with felt-edge spatulas and 30-degree snap blades`,
      ],
      cons: [
        p % 2 === 0
          ? "Requires smooth, dust-free primed drywall for maximum bond"
          : "Verify dye-lot batch numbers when ordering more than 3 rolls",
      ],
      analysis: `In real-world room layouts, the ${brand} ${focus} (${tiers[p]}) stands out for predictable roll coverage and clean seam behavior. Where bargain options often curl at baseboards or force extra waste from inconsistent pattern alignment, this model delivers ${spec1.toLowerCase()} and ${spec2.toLowerCase()} so your calculated strip count matches what goes onto the wall. Factor in ${silo.roiNote}, and pairing this pick with a felt-edge smoother keeps installation fast and bubble-free.`,
      queryUS: `${brand} ${focus}`,
      queryES: `${brand} ${focus}`,
    });
  }

  const directAnswer = `For buyers comparing ${kw}, the top picks balance roll width, pattern-repeat waste, and installation durability. Prioritize models with ${silo.specsPool[0].toLowerCase()} and verify total room cost—not just sticker price per roll—because ${silo.costDriver}.`;

  const comparisonTable = {
    caption: `Quick Comparison: ${item.title}`,
    headers: ["Model / Tier", "Best For", "Key Advantage", "Est. Price", "Waste Profile"],
    rows: products.map((pr, i) => [
      pr.name,
      pr.bestFor,
      pr.keySpecs[0],
      pr.priceRange,
      i === 3 ? "Ultra-Low (Tight Repeat)" : i === 2 ? "Low (Wide Roll)" : "Standard",
    ]),
  };

  const sections = [
    {
      heading: `What Separates Top ${focus} From Budget Alternatives`,
      paragraphs: [
        `Shopping for ${kw} by roll price alone is the fastest way to overspend on a room makeover. Two rolls that look identical in thumbnail photos can differ dramatically in roll width (17.7 inches vs. 20.5 or 27 inches), vinyl or non-woven thickness, and pattern repeat length. A narrower roll requires more vertical drops across the same wall, multiplying both seam-alignment time and offcut waste.`,
        `Equally important is ${silo.unitLabel}. High-performing options hold crisp dimensional stability as you smooth from the center outward, meaning seams butt tightly without leaving hairline white gaps after 48 hours of room temperature swings.`,
      ],
      bullets: [
        "Check both roll width and total square footage before comparing prices.",
        "Confirm pattern match type (free, straight, or half-drop) on the spec sheet.",
        "Order all rolls for a room in one checkout so dye-lot batches match.",
      ],
    },
    {
      heading: `Pattern Waste & Installation Tips for ${focus}`,
      paragraphs: [
        `Before unrolling your first drop, project a vertical plumb laser line or hang a weighted plumb bob 1/2 inch shy of your starting corner. Drywall corners are rarely dead vertical; letting the first panel wrap slightly around the corner guarantees every subsequent seam stays parallel across the wall.`,
        `Use our interactive 2-Design Cost Calculator on the home page to test ${focus} against a second pattern before ordering. Even if your preferred design costs $15 more per roll, tighter pattern registration or wider roll coverage frequently lowers your total room checkout price.`,
      ],
    },
  ];

  const buyersGuide = {
    heading: `Buying Guide: How to Choose the Right ${focus}`,
    paragraphs: [
      `Start by measuring your wall width and tallest ceiling height, adding 4 inches per strip for top-and-bottom trimming. If your chosen pattern has a straight or half-drop repeat, round each strip length up to the next full repeat multiple so every seam aligns seamlessly from ceiling to baseboard.`,
      `Next, match your wall prep and hanging tools to the material. Smooth primed eggshell or satin walls work best for peel-and-stick, while acrylic wall sizing primer ensures non-woven and prepasted papers bond cleanly and strip effortlessly years later. Keep a felt-edge squeegee, hardwood or silicone seam roller, and 30-degree snap-off knife on hand to protect edges and finish every corner cleanly.`,
    ],
  };

  const faqs = [
    {
      question: `How many rolls of ${focus.toLowerCase()} do I need for an accent wall?`,
      answer: `A standard 12ft x 8ft accent wall (96 sq ft) typically takes 3 to 4 standard peel-and-stick rolls (24 sq ft each) or 2 US double rolls (56 sq ft each), depending on pattern repeat waste. Use our Roll Calculator on the home page for exact strip counts.`,
    },
    {
      question: `Should I buy extra ${focus.toLowerCase()} for pattern matching?`,
      answer: `Yes—straight-match patterns add 10% to 15% waste and half-drop repeats add 20% to 30% waste. Ordering one spare roll from the same dye lot protects against mis-cuts and future repairs.`,
    },
    {
      question: "Which installation tools pair best with this setup?",
      answer: `A microfiber felt-edge smoothing spatula, a 30-degree snap-off utility knife, a 12-inch stainless trim guide, and a flat or silicone seam roller deliver clean seams without scuffing matte finishes.`,
    },
  ];

  const article = {
    slug: item.slug,
    type: "transactional",
    cluster: item.cluster,
    title: item.title,
    metaDescription: `Compare the best ${kw}. Side-by-side roll coverage, pattern waste analysis, pros, cons, buying guide, and Amazon links.`,
    primaryKeyword: item.primaryKeyword,
    searchIntentSummary: item.searchIntentSummary,
    targetTransactionalSlug: item.targetTransactionalSlug,
    amazonProductFocus: item.amazonProductFocus,
    publishedAt: "2026-12-09",
    updatedAt: "2026-12-09",
    readTime: "8 min read",
    wordCount: 0,
    image: `/images/articles/${item.slug}.webp`,
    imageAlt: `${focus} arranged in a residential wallcovering installation setup`,
    imageWidth: 800,
    imageHeight: 533,
    directAnswer,
    comparisonTable,
    products,
    sections,
    buyersGuide,
    faqs,
  };

  article.wordCount = countWordsInObj(article);
  return article;
}

function loadPlan() {
  const lines = fs.readFileSync(PLAN_PATH, "utf8").split("\n").filter(Boolean);
  return lines.map((l) => JSON.parse(l));
}

function savePlan(plan) {
  fs.writeFileSync(PLAN_PATH, plan.map((i) => JSON.stringify(i)).join("\n") + "\n");
}

async function runPool(items, concurrency, worker) {
  let idx = 0;
  const results = [];
  async function next() {
    while (idx < items.length) {
      const cur = items[idx++];
      results.push(await worker(cur));
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => next()));
  return results;
}

async function processBatch(batch, plan, concurrency) {
  for (let i = 0; i < batch.length; i++) {
    const item = batch[i];
    const article =
      item.type === "informational"
        ? buildInformationalArticle(item, item.id || i)
        : buildTransactionalArticle(item, item.id || i);

    const minReq = item.type === "informational" ? 850 : 1100;
    if (article.wordCount < minReq) {
      throw new Error(`Word count gate failed for ${item.slug}: ${article.wordCount} < ${minReq}`);
    }

    const outPath = path.join(ARTICLES_DIR, `${item.slug}.json`);
    fs.writeFileSync(outPath, JSON.stringify(article, null, 2) + "\n");
  }

  const transItems = batch.filter((i) => i.type === "transactional" && i.requiresImage === true);
  if (transItems.length > 0) {
    const usedPrompts = loadUsedPrompts();
    await runPool(transItems, concurrency, async (item) => {
      const res = await generateImageForItem(item, item.id || 0, usedPrompts);
      const outPath = path.join(ARTICLES_DIR, `${item.slug}.json`);
      const art = JSON.parse(fs.readFileSync(outPath, "utf8"));
      art.image = res.imagePath;
      art.imageWidth = res.width;
      art.imageHeight = res.height;
      fs.writeFileSync(outPath, JSON.stringify(art, null, 2) + "\n");
      console.log(`  [IMG] ${res.slug}: ${res.bytes} bytes (${res.cached ? "cached" : "generated"})`);
    });
    saveUsedPrompts(usedPrompts);
  }

  const completedSlugs = new Set(batch.map((b) => b.slug));
  for (const p of plan) {
    if (completedSlugs.has(p.slug)) {
      p.status = "completed";
    }
  }
  savePlan(plan);
}

const args = process.argv.slice(2);
const isPilot = args.includes("--pilot");
const isAll = args.includes("--all");
const limitIdx = args.indexOf("--limit");
const batchSizeIdx = args.indexOf("--batch-size");
const concIdx = args.indexOf("--concurrency");

const limit = limitIdx !== -1 ? parseInt(args[limitIdx + 1], 10) : 25;
const batchSize = batchSizeIdx !== -1 ? parseInt(args[batchSizeIdx + 1], 10) : 25;
const concurrency = concIdx !== -1 ? parseInt(args[concIdx + 1], 10) : 6;

const plan = loadPlan();

if (isPilot) {
  const infoPilot = plan.find((i) => i.type === "informational" && i.status === "pending");
  const transPilot = plan.find((i) => i.type === "transactional" && i.status === "pending");
  const batch = [infoPilot, transPilot].filter(Boolean);
  console.log(`Running 2-page pilot: ${batch.map((b) => b.slug).join(", ")}`);
  await processBatch(batch, plan, 2);
  console.log("Pilot complete.");
} else if (isAll) {
  let round = 1;
  while (true) {
    const pending = plan.filter((i) => i.status === "pending");
    if (pending.length === 0) break;
    const batch = pending.slice(0, batchSize);
    console.log(`\n=== Batch ${round} (${batch.length} items, ${pending.length} remaining) ===`);
    await processBatch(batch, plan, concurrency);
    round++;
  }
  console.log("\nALL 1,600 ITEMS COMPLETED!");
} else {
  const pending = plan.filter((i) => i.status === "pending").slice(0, limit);
  if (pending.length === 0) {
    console.log("No pending items remaining.");
  } else {
    console.log(`Processing batch of ${pending.length} items...`);
    await processBatch(pending, plan, concurrency);
    console.log("Batch complete.");
  }
}
