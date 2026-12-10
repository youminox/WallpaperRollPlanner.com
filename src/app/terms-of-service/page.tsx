import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of Service for ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/terms-of-service/` },
};

export default function TermsOfServicePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#171a1c]">
        Terms of Service
      </h1>
      <p className="mt-2 text-sm text-[#52595f]">
        Last updated: December 9, 2026 · Owner: {LEGAL_OWNER.name}
      </p>

      <div className="prose prose-neutral mt-8 max-w-none text-sm leading-relaxed text-[#171a1c]">
        <p>
          By accessing <strong>{SITE_DOMAIN}</strong> (operated by{" "}
          <strong>{LEGAL_OWNER.name}</strong>, {LEGAL_OWNER.location}), you agree to
          these Terms of Service.
        </p>

        <h2>1. Informational &amp; Estimation Purpose</h2>
        <p>
          The wallpaper roll calculator, pattern-repeat waste formulas, and product
          comparisons on {SITE_DOMAIN} are provided for planning and educational purposes.
          Always verify roll batch numbers, dye lots, and manufacturer repeat specs
          before ordering or cutting wallcoverings.
        </p>

        <h2>2. Intellectual Property</h2>
        <p>
          All original calculators, editorial guides, comparison tables, and site code on{" "}
          {SITE_DOMAIN} belong to {LEGAL_OWNER.name} and may not be republished or scraped
          for commercial redistribution without written permission.
        </p>

        <h2>3. External Links</h2>
        <p>
          Outbound links to Amazon.com, Amazon.es, or third-party manufacturers are subject
          to those third parties&apos; terms, pricing, and availability.
        </p>

        <h2>4. Contact</h2>
        <p>
          Questions regarding these terms may be sent to{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`}>{LEGAL_OWNER.email}</a>.
        </p>
      </div>
    </div>
  );
}
