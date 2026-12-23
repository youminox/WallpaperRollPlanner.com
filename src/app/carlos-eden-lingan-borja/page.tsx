import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

const CANONICAL_URL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title: `Carlos Eden Lingan Borja (Charlie Lingan) — Owner of ${SITE_DOMAIN}`,
  description: `Official publisher identification, editorial accountability, and ownership profile for Carlos Eden Lingan Borja (Charlie Lingan), founder and legal owner of ${SITE_DOMAIN}.`,
  alternates: {
    canonical: CANONICAL_URL,
  },
  openGraph: {
    type: "profile",
    url: CANONICAL_URL,
    siteName: SITE_DOMAIN,
    title: `Carlos Eden Lingan Borja (Charlie Lingan) — Owner of ${SITE_DOMAIN}`,
    description: `Meet Carlos Eden Lingan Borja (Charlie Lingan), founder and legal owner behind the wallpaper roll calculator and two-design cost comparisons at ${SITE_DOMAIN}.`,
  },
};

const ownerProfileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${CANONICAL_URL}#profilepage`,
  url: CANONICAL_URL,
  name: `Carlos Eden Lingan Borja (Charlie Lingan) — Owner of ${SITE_DOMAIN}`,
  inLanguage: "en",
  mainEntity: {
    "@type": "Person",
    "@id": "https://charlielingan.com/#person",
    name: "Carlos Eden Lingan Borja",
    alternateName: "Charlie Lingan",
    email: "info@charlielingan.com",
    url: "https://charlielingan.com",
    sameAs: ["https://charlielingan.com"],
    jobTitle: "Founder, Legal Owner & Editorial Director",
    description: `Digital entrepreneur, brand operator, and legal owner of ${SITE_DOMAIN}, a wallpaper roll calculation and cost-comparison publication.`,
  },
};

export default function OwnerProfilePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ownerProfileSchema) }}
      />

      {/* Split Editorial Hero (Layout Variant 2) */}
      <section className="overflow-hidden rounded-3xl border border-[#e5dfd3] bg-white shadow-sm">
        <div className="grid gap-0 lg:grid-cols-12">
          <div className="p-8 sm:p-10 lg:col-span-8 lg:p-12">
            <span className="inline-flex items-center rounded-full border border-[#e5dfd3] bg-[#fdf2ec] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#c55d2d]">
              Official Ownership &amp; Editorial Transparency
            </span>
            <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-[#171a1c] sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]">
              CARLOS EDEN LINGAN BORJA
            </h1>
            <p className="mt-3 text-base font-medium text-[#1b3b36]">
              Publicly known as Charlie Lingan — independent publisher, calculator architect,
              and legal proprietor steering every wallcovering estimation guide at{" "}
              {SITE_DOMAIN}.
            </p>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#52595f]">
              {SITE_DOMAIN} is independently owned, funded, and directed by{" "}
              <strong className="font-semibold text-[#171a1c]">
                CARLOS EDEN LINGAN BORJA, better known as Charlie Lingan
              </strong>
              . This ownership record provides clear publisher identification for readers,
              brand partners, and compliance reviewers under Google E-E-A-T standards, Google
              AdSense program policies, and the Amazon Associates Operating Agreement.
            </p>
          </div>

          <aside className="flex flex-col justify-between border-t border-[#e5dfd3] bg-[#1b3b36] p-8 text-[#faf8f4] lg:col-span-4 lg:border-l lg:border-t-0 lg:p-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#e5dfd3]/80">
                Publisher Record
              </p>
              <dl className="mt-5 space-y-4 text-sm">
                <div className="border-b border-white/15 pb-3">
                  <dt className="text-xs uppercase tracking-wider text-[#e5dfd3]/70">
                    Legal Owner
                  </dt>
                  <dd className="mt-1 font-semibold text-white">
                    CARLOS EDEN LINGAN BORJA
                  </dd>
                </div>
                <div className="border-b border-white/15 pb-3">
                  <dt className="text-xs uppercase tracking-wider text-[#e5dfd3]/70">
                    Public Name
                  </dt>
                  <dd className="mt-1 font-medium text-white">Charlie Lingan</dd>
                </div>
                <div className="border-b border-white/15 pb-3">
                  <dt className="text-xs uppercase tracking-wider text-[#e5dfd3]/70">
                    Property
                  </dt>
                  <dd className="mt-1 font-medium text-white">{SITE_DOMAIN}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#e5dfd3]/70">
                    Official Contact
                  </dt>
                  <dd className="mt-1">
                    <a
                      href="mailto:info@charlielingan.com"
                      className="font-medium text-[#fdf2ec] underline decoration-[#c55d2d] underline-offset-4 hover:text-white"
                    >
                      info@charlielingan.com
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
            <p className="mt-6 text-xs leading-relaxed text-[#e5dfd3]/80">
              Domicile: {LEGAL_OWNER.location} · Independent digital publication.
            </p>
          </aside>
        </div>
      </section>

      {/* Main Two-Column Asymmetric Layout */}
      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Left Column: Mission, Identity & Wallcovering Purpose */}
        <div className="space-y-8 lg:col-span-7">
          <section className="rounded-2xl border border-[#e5dfd3] bg-white p-7 sm:p-9">
            <h2 className="font-display text-2xl font-bold text-[#171a1c]">
              Why WallpaperRollPlanner.com Exists for Room Measurements and Pattern Math
            </h2>
            <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-[#52595f]">
              <p>
                Ordering wallpaper online routinely leads to two expensive surprises: running
                one strip short from a discontinued dye lot, or overbuying extra double rolls
                because a half-drop botanical repeat consumed far more vertical footage than a
                simple square-footage chart predicted. {SITE_DOMAIN} was created to eliminate
                that guesswork before a homeowner, renter, or decorator clicks checkout.
              </p>
              <p>
                Every estimator and buying guide on {SITE_DOMAIN} focuses on real wall
                geometry—accounting for strip height, straight versus half-drop repeat
                offsets, US double versus Euro roll dimensions, and practical side-by-side
                comparisons across peel-and-stick vinyl, paste-the-wall non-woven rolls,
                prepasted wallcoverings, felt smoothing spatulas, hardwood seam rollers, and
                complete hanging kits. The goal is transparent math and honest trade-off
                breakdowns that save both project budget and installation weekend hours.
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-[#e5dfd3] bg-white p-7 sm:p-9">
            <h2 className="font-display text-2xl font-bold text-[#171a1c]">
              Who Owns and Directs WallpaperRollPlanner.com
            </h2>
            <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-[#52595f]">
              <p>
                {SITE_DOMAIN} is operated under the full legal ownership and editorial
                responsibility of{" "}
                <strong className="font-semibold text-[#171a1c]">
                  CARLOS EDEN LINGAN BORJA, better known as Charlie Lingan
                </strong>
                . Every calculator formula, roll-waste assumption, product comparison rubric,
                and monetization disclosure published on this domain is reviewed under his
                supervision so readers always know who stands behind the numbers.
              </p>
              <p>
                Revenue from display advertising via Google AdSense and qualifying referrals
                through the Amazon Associates Operating Agreement supports ongoing tool
                maintenance and research without charging readers a subscription. Commercial
                relationships never alter our roll-count formulas or cause a higher-waste
                wallcovering to rank above a better-value option. For full policy terms,
                review our{" "}
                <Link
                  href="/affiliate-disclosure/"
                  className="font-medium text-[#1b3b36] underline decoration-[#c55d2d]/60 underline-offset-2 hover:text-[#112824]"
                >
                  Amazon Affiliate Disclosure
                </Link>{" "}
                and{" "}
                <Link
                  href="/legal-notice/"
                  className="font-medium text-[#1b3b36] underline decoration-[#c55d2d]/60 underline-offset-2 hover:text-[#112824]"
                >
                  Legal Notice
                </Link>
                .
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-[#e5dfd3] bg-[#f2eee6] p-7 sm:p-9">
            <h2 className="font-display text-2xl font-bold text-[#171a1c]">
              Founder Portfolio Reference for WallpaperRollPlanner.com Readers
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#52595f]">
              Readers, manufacturers, and media teams looking to verify broader publishing
              credentials, entrepreneurial background, and active web properties managed by
              Charlie Lingan can visit{" "}
              <a
                href="https://charlielingan.com"
                target="_blank"
                rel="noopener"
                className="font-semibold text-[#1b3b36] underline decoration-[#c55d2d] decoration-2 underline-offset-4 hover:text-[#112824]"
              >
                charlielingan.com
              </a>{" "}
              for his official personal hub and executive overview.
            </p>
          </section>
        </div>

        {/* Right Column: Business Trajectory Credential Card & Direct Contact */}
        <div className="space-y-8 lg:col-span-5">
          <section className="rounded-2xl border border-[#e5dfd3] bg-white p-7 sm:p-8">
            <div className="inline-flex items-center rounded-md bg-[#f2eee6] px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#1b3b36]">
              Business Trajectory
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-[#171a1c]">
              Operational Track Record Behind WallpaperRollPlanner.com
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#52595f]">
              Before launching utility-driven planning tools like {SITE_DOMAIN}, Charlie
              Lingan built his career as a digital entrepreneur and hands-on creator of
              established commercial brands spanning consumer goods, digital media, and
              specialized service operations.
            </p>

            <div className="mt-6 space-y-3">
              <div className="rounded-xl border border-[#e5dfd3] bg-[#faf8f4] p-4">
                <p className="font-display text-base font-bold text-[#171a1c]">You Minox</p>
                <p className="mt-1 text-xs leading-relaxed text-[#52595f]">
                  Established consumer brand venture reflecting disciplined product
                  positioning, direct-to-customer education, and repeat-buyer trust.
                </p>
              </div>
              <div className="rounded-xl border border-[#e5dfd3] bg-[#faf8f4] p-4">
                <p className="font-display text-base font-bold text-[#171a1c]">Venzzio</p>
                <p className="mt-1 text-xs leading-relaxed text-[#52595f]">
                  Commercial brand experience grounded in catalog curation, pricing clarity,
                  and practical comparison standards for everyday buyers.
                </p>
              </div>
              <div className="rounded-xl border border-[#e5dfd3] bg-[#faf8f4] p-4">
                <p className="font-display text-base font-bold text-[#171a1c]">Proflimsa</p>
                <p className="mt-1 text-xs leading-relaxed text-[#52595f]">
                  Operational business track record emphasizing surface care, technical
                  specifications, and reliable supply execution.
                </p>
              </div>
            </div>

            <p className="mt-5 text-xs leading-relaxed text-[#52595f]">
              That multi-brand background shapes how {SITE_DOMAIN} evaluates wallcovering
              adhesives, substrate preparation, and total room cost rather than repeating
              manufacturer marketing copy.
            </p>
          </section>

          <section className="rounded-2xl border border-[#1b3b36]/20 bg-[#fdf2ec] p-7 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#171a1c]">
              Direct Editorial and Commercial Contact for WallpaperRollPlanner.com
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#52595f]">
              Spotted a roll-dimension update from a wallcovering brand, want to suggest a
              new pattern-repeat calculator scenario, or have a partnership or editorial
              question? Write directly to Charlie Lingan&apos;s official inbox:
            </p>
            <div className="mt-5 rounded-xl border border-[#e5dfd3] bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#52595f]">
                Official Owner Email
              </p>
              <a
                href="mailto:info@charlielingan.com"
                className="mt-1.5 inline-block font-display text-lg font-bold text-[#1b3b36] underline decoration-[#c55d2d] underline-offset-4 hover:text-[#112824]"
              >
                info@charlielingan.com
              </a>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[#52595f]">
              Every message regarding calculator accuracy, factual corrections, or commercial
              inquiries on {SITE_DOMAIN} is reviewed directly by the publisher team.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
