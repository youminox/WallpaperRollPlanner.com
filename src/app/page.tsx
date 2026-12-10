import Link from "next/link";
import WallpaperCalculator from "@/components/WallpaperCalculator";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticles,
} from "@/lib/articles";
import { CLUSTERS, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export default function HomePage() {
  const featuredTransactional = getFeaturedTransactionalArticles(6);
  const featuredInformational = getFeaturedInformationalArticles(6);

  const webAppLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${SITE_DOMAIN} Roll & Pattern Waste Calculator`,
    url: SITE_URL,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "All",
    description:
      "Calculate how many wallpaper rolls you need based on wall dimensions, roll size, and pattern repeat, and compare two designs side-by-side to find the lowest total room cost.",
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppLd) }}
      />

      {/* Hero */}
      <section className="py-6 sm:py-10" data-reveal>
        <div className="max-w-3xl">
          <span className="inline-flex items-center rounded-full bg-[#edf4f2] px-3.5 py-1 text-xs font-semibold text-[#1b3b36]">
            Precision Room Math · Pattern Repeat Waste · 2-Design Cost Comparison
          </span>
          <h1 className="font-display mt-4 text-4xl font-bold leading-tight tracking-tight text-[#171a1c] sm:text-5xl">
            Stop Overbuying Wallpaper Rolls. Compare Two Designs by{" "}
            <span className="text-[#c55d2d]">True Room Cost</span>.
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-[#52595f]">
            Enter your wall measurements, roll dimensions, and pattern repeat.{" "}
            <strong>{SITE_DOMAIN}</strong> calculates exact strips and rolls needed—and
            reveals when a cheaper-per-roll design actually costs more because of
            straight or half-drop repeat waste.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-4 border-y border-[#e5dfd3] py-4 sm:max-w-xl">
            <div>
              <p
                className="font-display text-2xl font-bold text-[#171a1c]"
                data-counter="1500"
                data-suffix="+"
              >
                1,500+
              </p>
              <p className="text-xs text-[#52595f]">Product &amp; Tool Guides</p>
            </div>
            <div>
              <p
                className="font-display text-2xl font-bold text-[#1b3b36]"
                data-counter="100"
                data-suffix="+"
              >
                100+
              </p>
              <p className="text-xs text-[#52595f]">Measuring &amp; Pattern Guides</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-[#c55d2d]">US &amp; ES</p>
              <p className="text-xs text-[#52595f]">Imperial &amp; Metric Math</p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Calculator */}
      <div className="mt-2" data-reveal>
        <WallpaperCalculator />
      </div>

      {/* Featured Transactional Guides WITH Real WebP Photos */}
      <section className="mt-16" data-reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#c55d2d]">
              Tested Gear &amp; Wallpaper Reviews
            </span>
            <h2 className="font-display mt-1 text-2xl font-bold text-[#171a1c] sm:text-3xl">
              Featured Buying Guides &amp; Tool Comparisons
            </h2>
            <p className="mt-1 text-sm text-[#52595f]">
              Side-by-side reviews of peel-and-stick vinyl, paste-the-wall non-woven rolls,
              smoothing spatulas, seam rollers, and complete installation kits.
            </p>
          </div>
          <Link
            href="/category/peel-and-stick-rooms/"
            className="text-sm font-semibold text-[#1b3b36] hover:underline"
          >
            Browse All Categories →
          </Link>
        </div>

        {featuredTransactional.length > 0 ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredTransactional.map((art) => (
              <Link
                key={art.slug}
                href={`/${art.slug}/`}
                className="group overflow-hidden rounded-2xl border border-[#e5dfd3] bg-white shadow-sm hover:border-[#1b3b36] transition-all"
              >
                {art.image && (
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#f2eee6]">
                    <img
                      src={art.image}
                      alt={art.title}
                      width={640}
                      height={400}
                      loading="lazy"
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                )}
                <div className="p-5">
                  <span className="inline-block rounded-full bg-[#fdf2ec] px-2.5 py-0.5 text-[11px] font-semibold text-[#c55d2d]">
                    Buying Guide
                  </span>
                  <h3 className="font-display mt-2 text-lg font-bold text-[#171a1c] group-hover:text-[#1b3b36]">
                    {art.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs text-[#52595f]">
                    {art.metaDescription}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-[#e5dfd3] bg-white p-6 text-sm text-[#52595f]">
            Featured product comparisons with photographs appear here as guides are
            published.
          </div>
        )}
      </section>

      {/* Measuring & Pattern Alignment Educational Hub */}
      <section className="mt-16" data-reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#1b3b36]">
              Step-by-Step Room Prep
            </span>
            <h2 className="font-display mt-1 text-2xl font-bold text-[#171a1c] sm:text-3xl">
              How to Measure Walls &amp; Align Wallpaper Patterns
            </h2>
          </div>
          <Link
            href="/category/measuring-pattern-alignment/"
            className="text-sm font-semibold text-[#1b3b36] hover:underline"
          >
            All Measuring Guides →
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredInformational.map((art) => (
            <Link
              key={art.slug}
              href={`/${art.slug}/`}
              className="rounded-2xl border border-[#e5dfd3] bg-white p-5 hover:border-[#1b3b36] transition-colors"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#1b3b36]">
                Planning Guide · {art.readTime}
              </span>
              <h3 className="font-display mt-2 text-lg font-bold text-[#171a1c]">
                {art.title}
              </h3>
              <p className="mt-1.5 line-clamp-2 text-xs text-[#52595f]">
                {art.metaDescription}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 10 Semantic Clusters */}
      <section className="mt-16" data-reveal>
        <h2 className="font-display text-2xl font-bold text-[#171a1c] sm:text-3xl">
          Explore Wallpaper &amp; Installation Tool Categories
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CLUSTERS.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.id}/`}
              className="rounded-2xl border border-[#e5dfd3] bg-white p-5 hover:border-[#1b3b36] transition-colors"
            >
              <p className="font-display text-lg font-bold text-[#171a1c]">{c.name}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#52595f]">
                {c.description}
              </p>
              <p className="mt-3 text-xs font-semibold text-[#c55d2d]">
                Explore {c.shortName} →
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* E-E-A-T Methodology */}
      <section
        className="mt-16 rounded-3xl border border-[#e5dfd3] bg-[#f2eee6] p-6 sm:p-8"
        data-reveal
      >
        <h2 className="font-display text-2xl font-bold text-[#171a1c]">
          Why Pattern Repeat Changes Your Real Room Budget
        </h2>
        <div className="mt-4 grid gap-6 text-sm leading-relaxed text-[#52595f] md:grid-cols-3">
          <div>
            <p className="font-semibold text-[#171a1c]">1. Strip Rounding Math</p>
            <p className="mt-1">
              A 9-foot wall needs 112 inches of paper per strip. If your wallpaper has a
              24-inch straight repeat, every strip must be cut at 120 inches—turning a
              33-foot roll from 3 drops into 2 drops.
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#171a1c]">2. Narrow vs. Wide Rolls</p>
            <p className="mt-1">
              Many budget peel-and-stick rolls are only 17.7 inches wide and 16.4 feet
              long (~24 sq ft), whereas a US double non-woven roll covers 56 sq ft with
              half as many seams to align.
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#171a1c]">3. Right Tools Save Rolls</p>
            <p className="mt-1">
              Using a felt-edge smoothing spatula, sharp 30-degree snap-off blade, and
              plumb laser level prevents creased panels and crooked seams that force
              expensive replacement rolls.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
