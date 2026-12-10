export const AMAZON_TAG_US = "wallpaperrollplanner.-20";
export const AMAZON_TAG_ES = "wallpaperrollplanner-21";

export type AmazonStoreRegion = "US" | "ES";

export interface AmazonProductRecommendation {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  features: string[];
  categoryType:
    | "peel-and-stick"
    | "traditional"
    | "prepasted"
    | "smoother"
    | "roller-knife"
    | "kit-adhesive"
    | "removal"
    | "measuring";
  asinUS?: string;
  asinES?: string;
  queryUS: string;
  queryES: string;
  ctaLabel: string;
}

/**
 * Generates an official Amazon Affiliate link with automatic geolocation store support:
 * - USA & International (US): amazon.com with tag=wallpaperrollplanner.-20
 * - Spain & Europe (ES): amazon.es with tag=wallpaperrollplanner-21
 */
export function buildAmazonUrl(
  product: Pick<AmazonProductRecommendation, "queryUS" | "queryES" | "asinUS" | "asinES">,
  region: AmazonStoreRegion
): string {
  if (region === "ES") {
    if (product.asinES) {
      return `https://www.amazon.es/dp/${product.asinES}?tag=${AMAZON_TAG_ES}`;
    }
    const q = encodeURIComponent(product.queryES);
    return `https://www.amazon.es/s?k=${q}&tag=${AMAZON_TAG_ES}`;
  }

  if (product.asinUS) {
    return `https://www.amazon.com/dp/${product.asinUS}?tag=${AMAZON_TAG_US}`;
  }
  const q = encodeURIComponent(product.queryUS);
  return `https://www.amazon.com/s?k=${q}&tag=${AMAZON_TAG_US}`;
}

export function buildAmazonSearchUrl(
  queryUS: string,
  region: AmazonStoreRegion,
  queryES?: string
): string {
  if (region === "ES") {
    const q = encodeURIComponent(queryES || queryUS);
    return `https://www.amazon.es/s?k=${q}&tag=${AMAZON_TAG_ES}`;
  }
  const q = encodeURIComponent(queryUS);
  return `https://www.amazon.com/s?k=${q}&tag=${AMAZON_TAG_US}`;
}

/**
 * Detects whether the user is browsing from Spain/Europe or Americas
 * based on browser timezone and language locale.
 */
export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") {
    return "US";
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();

    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      lang === "es-es"
    ) {
      return "ES";
    }
    if (tz.startsWith("Europe/")) {
      return "ES";
    }
    return "US";
  } catch {
    return "US";
  }
}

export const CATALOG: Record<string, AmazonProductRecommendation> = {
  PEEL_STICK_VINYL: {
    id: "peel-stick-vinyl",
    badge: "Top Peel & Stick",
    title: "Thick Matte Peel-and-Stick Vinyl Wallpaper (17.7\" x 393\" Roll)",
    subtitle: "Repositionable self-adhesive backing with gridlines for straight cuts",
    features: [
      "Waterproof matte vinyl resists bathroom humidity and kitchen splashes",
      "Printed metric & inch backing grid for clean DIY trimming",
      "Removable without adhesive residue on primed painted drywall",
    ],
    categoryType: "peel-and-stick",
    queryUS: "thick peel and stick wallpaper removable matte vinyl roll",
    queryES: "papel pintado autoadhesivo vinilico mate lavable rollo",
    ctaLabel: "Check Price on Amazon",
  },
  NON_WOVEN_TRADITIONAL: {
    id: "non-woven-traditional",
    badge: "Pro Choice",
    title: "Paste-the-Wall Non-Woven Wallpaper (20.5\" x 33 ft Double Roll)",
    subtitle: "Dimensionally stable European non-woven backing that never shrinks",
    features: [
      "Dry-hang paste-the-wall installation eliminates messy booking tables",
      "Tear-resistant breathable fibers strip cleanly in full sheets later",
      "56 sq ft US double roll coverage with crisp pattern registration",
    ],
    categoryType: "traditional",
    queryUS: "non woven paste the wall wallpaper double roll",
    queryES: "papel pintado tejido no woven tnt rollo pared",
    ctaLabel: "Check Price on Amazon",
  },
  PREPASTED_LINER: {
    id: "prepasted-liner",
    badge: "Specialty & Prepasted",
    title: "Prepasted Washable Wallpaper & Heavy-Duty Wall Liner Roll",
    subtitle: "Water-activated adhesive or paintable bridge liner for imperfect walls",
    features: [
      "Activates cleanly with a water tray or mist bottle in 15 seconds",
      "Bridges hairline plaster cracks and light orange-peel texture",
      "Ideal for dining rooms, hallways, and historic home renovations",
    ],
    categoryType: "prepasted",
    queryUS: "prepasted wallpaper roll washable wall liner",
    queryES: "papel pintado preencolado base alisadora pared",
    ctaLabel: "Check Price on Amazon",
  },
  FELT_SQUEEGEE_KIT: {
    id: "felt-squeegee-kit",
    badge: "Essential Smoother",
    title: "Professional Felt-Edge Wallpaper Squeegee & Smoothing Spatula Set",
    subtitle: "Microfiber felt buffer prevents scuffing dark or metallic prints",
    features: [
      "Flexible medium-durometer blade pushes trapped air bubbles to edges",
      "Replaceable suede-felt edge protects delicate matte and foil finishes",
      "Includes narrow corner tucking spatula for window casings",
    ],
    categoryType: "smoother",
    queryUS: "wallpaper smoothing tool kit felt squeegee spatula",
    queryES: "espatula alisadora papel pintado fieltro kit",
    ctaLabel: "Check Price on Amazon",
  },
  SEAM_ROLLER_KNIFE: {
    id: "seam-roller-knife",
    badge: "Precision Finishing",
    title: "Hardwood Seam Roller + 30-Degree Snap-Off Knife & Trim Guide",
    subtitle: "Crisp invisible seams and razor-clean baseboard trims",
    features: [
      "Flat-profile roller presses seams tight without bruising embossed vinyl",
      "30-degree acute snap blades slice wet or dry paper without snagging",
      "12-inch stainless steel straightedge shields trim during blade passes",
    ],
    categoryType: "roller-knife",
    queryUS: "wallpaper seam roller snap off utility knife trim guide",
    queryES: "rodillo juntas papel pintado cutter precision regla",
    ctaLabel: "Check Price on Amazon",
  },
  ADHESIVE_PRIMER_KIT: {
    id: "adhesive-primer-kit",
    badge: "Complete Install Kit",
    title: "Clear Heavy-Duty Wallpaper Adhesive, Wall Primer & Application Kit",
    subtitle: "High-tack non-staining paste with sizing primer for clean removal",
    features: [
      "Acrylic wall primer seals porous drywall and improves peel-and-stick grip",
      "Clear strippable paste works on non-woven, vinyl, and grasscloth",
      "Includes 9-inch paste roller, angled cut-in brush, and drop cloth",
    ],
    categoryType: "kit-adhesive",
    queryUS: "wallpaper adhesive paste primer installation kit",
    queryES: "cola papel pintado imprimacion pared kit instalacion",
    ctaLabel: "Check Price on Amazon",
  },
  REMOVAL_STEAMER_SCORER: {
    id: "removal-steamer-scorer",
    badge: "Fast Stripping",
    title: "Electric Wallpaper Steamer with Perforating Scorer & Wide Scraper",
    subtitle: "Loosens stubborn vintage paste without gouging drywall paper",
    features: [
      "Continuous 70-minute steam tank penetrates multi-layer painted paper",
      "Depth-limited rotary scorer perforates vinyl without cutting gypsum",
      "4-inch angled spring-steel scraper lifts strips cleanly",
    ],
    categoryType: "removal",
    queryUS: "wallpaper steamer removal kit scoring tool scraper",
    queryES: "decapador vapor papel pintado rodillo perforador espatula",
    ctaLabel: "Check Price on Amazon",
  },
  LASER_MEASURE_LEVEL: {
    id: "laser-measure-level",
    badge: "Zero-Math Errors",
    title: "Digital Laser Distance Measurer & Self-Leveling Cross-Line Laser",
    subtitle: "Accurate room dimensions and dead-plumb first strip alignment",
    features: [
      "Measures wall width and ceiling height to 1/16 inch in one click",
      "Projects vertical plumb line so crooked corners never ruin pattern match",
      "Compact pocket body with backlit display for dim hallways",
    ],
    categoryType: "measuring",
    queryUS: "laser distance measure cross line laser level wallpaper",
    queryES: "medidor laser distancia nivel laser cruzado pared",
    ctaLabel: "Check Price on Amazon",
  },
};

export function getProductsForArticle(
  cluster: string,
  amazonProductFocus: string,
  title: string
): {
  sectionTitle: string;
  sectionSubtitle: string;
  products: AmazonProductRecommendation[];
} {
  const focus = amazonProductFocus || title;
  const dynamicProduct: AmazonProductRecommendation = {
    id: "dynamic-focus",
    badge: "Best Match for This Guide",
    title: focus,
    subtitle: "Top-rated options verified for coverage, thickness, and installer reviews",
    features: [
      "Compare roll dimensions, pattern repeat, and price per square foot",
      "Eligible for fast shipping and verified buyer ratings on Amazon",
      "Pair with a felt-edge smoother and sharp 30-degree snap blades",
    ],
    categoryType:
      cluster === "smoothing-tools-spatulas"
        ? "smoother"
        : cluster === "rollers-knives-cutting"
          ? "roller-knife"
          : cluster === "installation-kits-adhesives"
            ? "kit-adhesive"
            : cluster === "removal-prep-tools"
              ? "removal"
              : cluster === "measuring-pattern-alignment"
                ? "measuring"
                : cluster === "traditional-non-woven"
                  ? "traditional"
                  : cluster === "prepasted-specialty"
                    ? "prepasted"
                    : "peel-and-stick",
    queryUS: focus,
    queryES: focus,
    ctaLabel: "View Top Picks on Amazon",
  };

  switch (cluster) {
    case "peel-and-stick-rooms":
    case "peel-and-stick-styles":
      return {
        sectionTitle: "Recommended Peel & Stick Wallpapers & Smoothing Tools",
        sectionSubtitle:
          "Compare roll dimensions, pattern repeat waste, and installation tools on Amazon:",
        products: [dynamicProduct, CATALOG.FELT_SQUEEGEE_KIT, CATALOG.SEAM_ROLLER_KNIFE],
      };
    case "traditional-non-woven":
      return {
        sectionTitle: "Recommended Non-Woven Wallpapers & Paste-the-Wall Gear",
        sectionSubtitle:
          "Top-rated traditional rolls, non-staining adhesives, and seam tools:",
        products: [dynamicProduct, CATALOG.NON_WOVEN_TRADITIONAL, CATALOG.ADHESIVE_PRIMER_KIT],
      };
    case "prepasted-specialty":
      return {
        sectionTitle: "Recommended Prepasted & Specialty Wallcoverings",
        sectionSubtitle:
          "Quality prepasted rolls, wall liners, and finishing tools on Amazon:",
        products: [dynamicProduct, CATALOG.PREPASTED_LINER, CATALOG.FELT_SQUEEGEE_KIT],
      };
    case "smoothing-tools-spatulas":
      return {
        sectionTitle: "Top Wallpaper Smoothing Spatulas & Squeegees",
        sectionSubtitle:
          "Bubble-free smoothing tools for delicate vinyl, non-woven, and foil papers:",
        products: [dynamicProduct, CATALOG.FELT_SQUEEGEE_KIT, CATALOG.SEAM_ROLLER_KNIFE],
      };
    case "rollers-knives-cutting":
      return {
        sectionTitle: "Precision Seam Rollers, Snap Knives & Laser Levels",
        sectionSubtitle:
          "Essential cutting and seam-finishing hardware for clean seams:",
        products: [dynamicProduct, CATALOG.SEAM_ROLLER_KNIFE, CATALOG.LASER_MEASURE_LEVEL],
      };
    case "installation-kits-adhesives":
      return {
        sectionTitle: "Complete Wallpaper Installation Kits, Primers & Pastes",
        sectionSubtitle:
          "Everything needed to size walls, hang cleanly, and lock seams:",
        products: [dynamicProduct, CATALOG.ADHESIVE_PRIMER_KIT, CATALOG.FELT_SQUEEGEE_KIT],
      };
    case "removal-prep-tools":
      return {
        sectionTitle: "Best Wallpaper Removal Steamers, Scorers & Prep Gear",
        sectionSubtitle:
          "Strip old wallpaper fast without damaging underlying drywall:",
        products: [dynamicProduct, CATALOG.REMOVAL_STEAMER_SCORER, CATALOG.ADHESIVE_PRIMER_KIT],
      };
    case "measuring-pattern-alignment":
      return {
        sectionTitle: "Wall Measuring Lasers, Plumb Tools & Sample Packs",
        sectionSubtitle:
          "Measure walls accurately and hang your first drop dead plumb:",
        products: [dynamicProduct, CATALOG.LASER_MEASURE_LEVEL, CATALOG.SEAM_ROLLER_KNIFE],
      };
    default:
      return {
        sectionTitle: "Compare Recommended Wallpapers & Installation Tools",
        sectionSubtitle:
          "Top-rated peel-and-stick, traditional non-woven, and pro hanging kits on Amazon:",
        products: [dynamicProduct, CATALOG.PEEL_STICK_VINYL, CATALOG.NON_WOVEN_TRADITIONAL],
      };
  }
}
