import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy for ${SITE_DOMAIN}, operated by ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/privacy-policy/` },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#171a1c]">Privacy Policy</h1>
      <p className="mt-2 text-sm text-[#52595f]">
        Last updated: December 9, 2026 · Owner: {LEGAL_OWNER.name} ({LEGAL_OWNER.location})
      </p>

      <div className="prose prose-neutral mt-8 max-w-none text-sm leading-relaxed text-[#171a1c]">
        <p>
          <strong>{SITE_DOMAIN}</strong> is owned and operated by{" "}
          <strong>{LEGAL_OWNER.name}</strong>, domiciled in {LEGAL_OWNER.location} (email:{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`}>{LEGAL_OWNER.email}</a>). This Privacy
          Policy explains how we collect, use, and safeguard information when you visit{" "}
          {SITE_URL}.
        </p>

        <h2>1. Information We Collect</h2>
        <p>
          Our wallpaper roll calculator runs directly in your browser without requiring
          account registration. If you use our online AI Wallpaper Advisor chat, your
          messages and an anonymous browser session identifier are stored securely in our
          Supabase database so we can respond to questions and improve guide accuracy.
        </p>

        <h2>2. Cookies, Analytics &amp; Advertising</h2>
        <p>
          We may use essential cookies and third-party advertising partners, including
          Google AdSense, which use cookies to serve relevant ads based on prior visits.
          You can opt out of personalized advertising through Google Ads Settings or your
          browser cookie controls.
        </p>

        <h2>3. Amazon Associates Program</h2>
        <p>
          When you click an outbound product link to Amazon.com or Amazon.es, Amazon may
          place a tracking cookie to attribute qualifying purchases under the Amazon
          Services LLC Associates Program.
        </p>

        <h2>4. Your Rights &amp; Contact</h2>
        <p>
          You may request deletion of chat session data or ask privacy questions at any
          time by emailing{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`}>{LEGAL_OWNER.email}</a>.
        </p>
      </div>
    </div>
  );
}
