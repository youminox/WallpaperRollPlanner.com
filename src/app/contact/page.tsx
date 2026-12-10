import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${SITE_DOMAIN} and owner ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/contact/` },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#171a1c]">Contact</h1>
      <p className="mt-3 text-base text-[#52595f]">
        Have a question about wallpaper roll math, pattern repeat calculations, or an
        editorial correction on {SITE_DOMAIN}?
      </p>

      <div className="mt-6 rounded-2xl border border-[#e5dfd3] bg-white p-6 text-sm text-[#171a1c]">
        <p>
          <strong>Publisher:</strong> {LEGAL_OWNER.name}
        </p>
        <p className="mt-2">
          <strong>Location:</strong> {LEGAL_OWNER.location}
        </p>
        <p className="mt-2">
          <strong>Email:</strong>{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="text-[#1b3b36] underline">
            {LEGAL_OWNER.email}
          </a>
        </p>
      </div>
    </div>
  );
}
