import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Amazon Affiliate Disclosure",
  description: `Amazon Associates disclosure for ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/affiliate-disclosure/` },
};

export default function AffiliateDisclosurePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#171a1c]">
        Amazon Affiliate Disclosure
      </h1>
      <p className="mt-2 text-sm text-[#52595f]">
        Last updated: December 9, 2026 · {SITE_DOMAIN}
      </p>

      <div className="prose prose-neutral mt-8 max-w-none text-sm leading-relaxed text-[#171a1c]">
        <p>
          <strong>As an Amazon Associate, {SITE_DOMAIN} earns from qualifying purchases.</strong>
        </p>
        <p>
          {SITE_DOMAIN}, owned and operated by <strong>{LEGAL_OWNER.name}</strong> (
          {LEGAL_OWNER.location}, contact:{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`}>{LEGAL_OWNER.email}</a>), participates in
          the Amazon Services LLC Associates Program (United States — Amazon.com) and the
          Amazon EU Associates Programme (Spain — Amazon.es), affiliate advertising
          programs designed to provide a means for sites to earn advertising fees by
          advertising and linking to Amazon properties.
        </p>
        <p>
          Clicking an affiliate link never increases the price you pay on Amazon. Our
          calculator math, pattern-repeat waste comparisons, and editorial reviews are
          independent of affiliate commissions.
        </p>
      </div>
    </div>
  );
}
