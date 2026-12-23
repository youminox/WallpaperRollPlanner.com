export const SITE_NAME = "WallpaperRollPlanner";
export const SITE_DOMAIN = "WallpaperRollPlanner.com";
export const SITE_URL = "https://wallpaperrollplanner.com";
export const SITE_TAGLINE = "Wallpaper Roll Calculator, Pattern Waste & 2-Design Cost Comparison";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  location: "Lima, Peru",
  email: "info@charlielingan.com",
};

export interface ClusterDef {
  id: string;
  name: string;
  shortName: string;
  description: string;
  transactionalTarget: number;
  informationalTarget: number;
}

export const CLUSTERS: ClusterDef[] = [
  {
    id: "peel-and-stick-rooms",
    name: "Peel & Stick by Room & Surface",
    shortName: "Rooms & Surfaces",
    description:
      "Self-adhesive removable wallpapers engineered for bathrooms, kitchens, rentals, ceilings, textured drywall, closets, and RVs.",
    transactionalTarget: 220,
    informationalTarget: 12,
  },
  {
    id: "peel-and-stick-styles",
    name: "Peel & Stick Styles & Finishes",
    shortName: "Styles & Finishes",
    description:
      "Removable botanical, geometric, faux brick, shiplap, grasscloth, marble, stripe, and mural wallpapers compared by repeat waste.",
    transactionalTarget: 210,
    informationalTarget: 10,
  },
  {
    id: "traditional-non-woven",
    name: "Traditional & Non-Woven Wallpaper",
    shortName: "Traditional Paper",
    description:
      "Paste-the-wall non-woven, heavy-duty scrubbable vinyl, commercial-grade, and extra-wide traditional wallpaper rolls.",
    transactionalTarget: 200,
    informationalTarget: 12,
  },
  {
    id: "prepasted-specialty",
    name: "Prepasted & Specialty Wallcoverings",
    shortName: "Prepasted & Specialty",
    description:
      "Water-activated prepasted rolls, paintable textured beadboard, cork, metallic foil, acoustic, and wall-liner papers.",
    transactionalTarget: 150,
    informationalTarget: 10,
  },
  {
    id: "smoothing-tools-spatulas",
    name: "Smoothing Spatulas & Squeegees",
    shortName: "Smoothing Tools",
    description:
      "Felt-edge squeegees, flexible plastic spatulas, horsehair smoothing brushes, and corner tucking tools for bubble-free installs.",
    transactionalTarget: 140,
    informationalTarget: 8,
  },
  {
    id: "rollers-knives-cutting",
    name: "Seam Rollers, Knives & Levels",
    shortName: "Rollers & Cutting",
    description:
      "Hardwood and silicone seam rollers, 30-degree snap-off utility knives, stainless trim guides, and self-leveling laser lines.",
    transactionalTarget: 140,
    informationalTarget: 8,
  },
  {
    id: "installation-kits-adhesives",
    name: "Installation Kits, Pastes & Primers",
    shortName: "Kits & Adhesives",
    description:
      "Complete peel-and-stick and traditional hanging kits, clear heavy-duty adhesives, wall primers/sizers, and pasting tables.",
    transactionalTarget: 150,
    informationalTarget: 10,
  },
  {
    id: "removal-prep-tools",
    name: "Wallpaper Removal & Wall Prep",
    shortName: "Removal & Prep",
    description:
      "Electric wallpaper steamers, rotary scoring tools, enzyme stripping gels, wide scrapers, and drywall skim-coat prep kits.",
    transactionalTarget: 110,
    informationalTarget: 10,
  },
  {
    id: "comparisons-vs",
    name: "Head-to-Head Comparisons",
    shortName: "X vs Y Comparisons",
    description:
      "Side-by-side comparisons of peel-and-stick vs traditional, US double vs Euro rolls, straight vs half-drop, and tool materials.",
    transactionalTarget: 100,
    informationalTarget: 10,
  },
  {
    id: "measuring-pattern-alignment",
    name: "Measuring & Pattern Alignment",
    shortName: "Measuring & Patterns",
    description:
      "Laser distance measurers, digital tape measures, sample packs, and step-by-step guides on wall math and pattern matching.",
    transactionalTarget: 80,
    informationalTarget: 10,
  },
];

export function getClusterById(id: string): ClusterDef | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
