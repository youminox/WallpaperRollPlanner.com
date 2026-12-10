import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Legal Notice",
  description: `Legal Notice and publisher information for ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/legal-notice/` },
};

export default function LegalNoticePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#171a1c]">Legal Notice</h1>
      <div className="mt-6 rounded-2xl border border-[#e5dfd3] bg-white p-6 text-sm leading-relaxed text-[#171a1c]">
        <p>
          <strong>Website:</strong> {SITE_DOMAIN} ({SITE_URL})
        </p>
        <p className="mt-2">
          <strong>Owner &amp; Publisher:</strong> {LEGAL_OWNER.name}
        </p>
        <p className="mt-2">
          <strong>Domicile:</strong> {LEGAL_OWNER.location}
        </p>
        <p className="mt-2">
          <strong>Contact Email:</strong>{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="text-[#1b3b36] underline">
            {LEGAL_OWNER.email}
          </a>
        </p>
      </div>
    </div>
  );
}
