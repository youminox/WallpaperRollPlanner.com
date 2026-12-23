import Link from "next/link";
import { CLUSTERS, SITE_DOMAIN } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#e5dfd3] bg-[#f2eee6]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <p className="font-display text-lg font-bold text-[#171a1c]">
              {SITE_DOMAIN}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#52595f]">
              Precision wallpaper roll calculator, pattern-repeat waste math, and unbiased
              side-by-side cost comparisons for peel-and-stick, traditional non-woven, and
              hanging tools.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#171a1c]">
              Wallcoverings
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#52595f]">
              {CLUSTERS.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <Link href={`/category/${c.id}/`} className="hover:text-[#171a1c]">
                    {c.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#171a1c]">
              Tools &amp; Guides
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#52595f]">
              {CLUSTERS.slice(5).map((c) => (
                <li key={c.id}>
                  <Link href={`/category/${c.id}/`} className="hover:text-[#171a1c]">
                    {c.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#171a1c]">
              Legal &amp; Disclosure
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#52595f]">
              <li>
                <Link href="/privacy-policy/" className="hover:text-[#171a1c]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-service/" className="hover:text-[#171a1c]">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/affiliate-disclosure/" className="hover:text-[#171a1c]">
                  Amazon Affiliate Disclosure
                </Link>
              </li>
              <li>
                <Link href="/legal-notice/" className="hover:text-[#171a1c]">
                  Legal Notice
                </Link>
              </li>
              <li>
                <Link href="/contact/" className="hover:text-[#171a1c]">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#e5dfd3] pt-6 text-xs text-[#52595f] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {SITE_DOMAIN} · This website is owned by{" "}
            <Link
              href="/carlos-eden-lingan-borja/"
              className="font-semibold text-[#1b3b36] underline decoration-[#c55d2d]/60 underline-offset-4 hover:text-[#112824]"
            >
              CARLOS EDEN LINGAN BORJA
            </Link>
            .
          </p>
          <p>
            As an Amazon Associate, {SITE_DOMAIN} earns from qualifying purchases.
          </p>
        </div>
      </div>
    </footer>
  );
}
