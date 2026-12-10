import Link from "next/link";
import type { ArticleData, ArticleIndexEntry } from "@/lib/articles";
import { getClusterById, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { getProductsForArticle } from "@/lib/amazon";
import AmazonButton from "@/components/AmazonButton";
import AmazonProductCard from "@/components/AmazonProductCard";

export default function ArticleLayout({
  article,
  relatedArticles,
  targetTransactional,
}: {
  article: ArticleData;
  relatedArticles: ArticleIndexEntry[];
  targetTransactional: ArticleIndexEntry | null;
}) {
  const cluster = getClusterById(article.cluster);
  const { sectionTitle, sectionSubtitle, products } = getProductsForArticle(
    article.cluster,
    article.amazonProductFocus,
    article.title
  );

  const canonicalUrl = `${SITE_URL}/${article.slug}/`;
  const isTransactional = article.type === "transactional";

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.metaDescription,
    mainEntityOfPage: canonicalUrl,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_DOMAIN,
      url: SITE_URL,
    },
    ...(isTransactional && article.image
      ? { image: [`${SITE_URL}${article.image}`] }
      : {}),
  };

  const faqLd =
    article.faqs && article.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: article.faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: f.answer,
            },
          })),
        }
      : null;

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      ...(cluster
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: cluster.name,
              item: `${SITE_URL}/category/${cluster.id}/`,
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: cluster ? 3 : 2,
        name: article.title,
        item: canonicalUrl,
      },
    ],
  };

  const itemListLd =
    isTransactional && article.products && article.products.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: article.title,
          itemListElement: article.products.map((p, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: p.name,
          })),
        }
      : null;

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />
      {faqLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      {itemListLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }}
        />
      )}

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[#52595f]">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-[#171a1c]">
              Home
            </Link>
          </li>
          <li>/</li>
          {cluster && (
            <>
              <li>
                <Link
                  href={`/category/${cluster.id}/`}
                  className="hover:text-[#171a1c]"
                >
                  {cluster.shortName}
                </Link>
              </li>
              <li>/</li>
            </>
          )}
          <li className="truncate font-medium text-[#171a1c]">{article.title}</li>
        </ol>
      </nav>

      {/* Header */}
      <header className="border-b border-[#e5dfd3] pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
              isTransactional
                ? "bg-[#fdf2ec] text-[#c55d2d]"
                : "bg-[#edf4f2] text-[#1b3b36]"
            }`}
          >
            {isTransactional ? "Buying Guide & Comparison" : "Measurement & Planning Guide"}
          </span>
          {cluster && (
            <Link
              href={`/category/${cluster.id}/`}
              className="rounded-full border border-[#e5dfd3] bg-white px-3 py-1 text-xs font-medium text-[#52595f] hover:border-[#1b3b36]"
            >
              {cluster.shortName}
            </Link>
          )}
          <span className="text-xs text-[#6a7279]">
            {article.readTime} · Updated {article.updatedAt}
          </span>
        </div>

        <h1 className="font-display mt-4 text-3xl font-bold leading-tight text-[#171a1c] sm:text-4xl">
          {article.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#52595f]">
          {article.metaDescription}
        </p>
      </header>

      {/* Direct Answer Box (AI Overviews / Featured Snippets) */}
      <section className="mt-6 rounded-2xl border border-[#d6cfc2] bg-[#f4f8f7] p-5 sm:p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#1b3b36]">
          Quick Answer
        </p>
        <p className="mt-2 text-base font-medium leading-relaxed text-[#171a1c]">
          {article.directAnswer}
        </p>
      </section>

      {/* Transactional ONLY: Realistic WebP Image (< 100 KB) */}
      {isTransactional && article.image && (
        <figure className="mt-7 overflow-hidden rounded-2xl border border-[#e5dfd3] bg-white">
          <img
            src={article.image}
            alt={article.imageAlt || article.title}
            width={article.imageWidth || 800}
            height={article.imageHeight || 533}
            className="h-auto w-full object-cover"
          />
          <figcaption className="border-t border-[#f0ebe1] px-4 py-2.5 text-xs text-[#52595f]">
            {article.imageAlt || article.title}
          </figcaption>
        </figure>
      )}

      {/* Quick Comparison / Data Table */}
      {article.comparisonTable && article.comparisonTable.rows.length > 0 && (
        <section className="mt-8 overflow-hidden rounded-2xl border border-[#e5dfd3] bg-white">
          {article.comparisonTable.caption && (
            <div className="border-b border-[#e5dfd3] bg-[#faf8f4] px-5 py-3">
              <h2 className="font-display text-lg font-bold text-[#171a1c]">
                {article.comparisonTable.caption}
              </h2>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e5dfd3] bg-[#f2eee6]">
                  {article.comparisonTable.headers.map((h, i) => (
                    <th key={i} className="px-4 py-3 font-semibold text-[#171a1c]">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {article.comparisonTable.rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="border-b border-[#f0ebe1] last:border-none hover:bg-[#faf8f4]"
                  >
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-4 py-3 text-[#171a1c]">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Transactional Product Reviews */}
      {isTransactional && article.products && article.products.length > 0 && (
        <section className="mt-10 space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#171a1c]">
            Top-Rated Picks &amp; Detailed Analysis
          </h2>
          {article.products.map((prod, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[#e5dfd3] bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#fdf2ec] px-3 py-1 text-xs font-semibold text-[#c55d2d]">
                  #{idx + 1} {prod.badge || "Recommended"}
                </span>
                {prod.priceRange && (
                  <span className="text-xs font-semibold text-[#52595f]">
                    Est. {prod.priceRange}
                  </span>
                )}
              </div>

              <h3 className="font-display mt-3 text-xl font-bold text-[#171a1c]">
                {prod.name}
              </h3>
              <p className="mt-1 text-xs font-medium text-[#1b3b36]">
                Best for: {prod.bestFor}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-[#171a1c]">
                {prod.analysis}
              </p>

              {prod.keySpecs.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {prod.keySpecs.map((spec, sIdx) => (
                    <span
                      key={sIdx}
                      className="rounded-lg bg-[#faf8f4] px-2.5 py-1 text-xs text-[#52595f] border border-[#e5dfd3]"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-[#f4f8f7] p-3.5">
                  <p className="text-xs font-bold uppercase text-[#1b3b36]">Pros</p>
                  <ul className="mt-1.5 space-y-1 text-xs text-[#171a1c]">
                    {prod.pros.map((p, i) => (
                      <li key={i}>+ {p}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-[#fdf2ec] p-3.5">
                  <p className="text-xs font-bold uppercase text-[#c55d2d]">Cons</p>
                  <ul className="mt-1.5 space-y-1 text-xs text-[#171a1c]">
                    {prod.cons.map((c, i) => (
                      <li key={i}>- {c}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#f0ebe1] pt-4">
                <span className="text-xs text-[#6a7279]">
                  Compare roll sizes &amp; verified buyer reviews
                </span>
                <AmazonButton
                  queryUS={prod.queryUS}
                  queryES={prod.queryES}
                  asinUS={prod.asinUS}
                  asinES={prod.asinES}
                />
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Main Editorial Sections */}
      <div className="prose prose-neutral mt-10 max-w-none">
        {article.sections.map((sec, idx) => (
          <section key={idx} className="mb-8">
            <h2 className="font-display text-2xl font-bold text-[#171a1c]">
              {sec.heading}
            </h2>
            {sec.paragraphs.map((p, pIdx) => (
              <p key={pIdx} className="mt-3 text-base leading-relaxed text-[#171a1c]">
                {p}
              </p>
            ))}
            {sec.bullets && sec.bullets.length > 0 && (
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-[#171a1c]">
                {sec.bullets.map((b, bIdx) => (
                  <li key={bIdx}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        {isTransactional && article.buyersGuide && (
          <section className="mb-8 rounded-2xl border border-[#e5dfd3] bg-white p-6">
            <h2 className="font-display mt-0 text-2xl font-bold text-[#171a1c]">
              {article.buyersGuide.heading}
            </h2>
            {article.buyersGuide.paragraphs.map((p, idx) => (
              <p key={idx} className="mt-3 text-base leading-relaxed text-[#171a1c]">
                {p}
              </p>
            ))}
          </section>
        )}
      </div>

      {/* Mandatory Contextual Amazon Affiliate Section (ALL pages) */}
      <section className="mt-10 rounded-2xl border border-[#e5dfd3] bg-[#faf8f4] p-5 sm:p-6">
        <h2 className="font-display text-xl font-bold text-[#171a1c]">
          {sectionTitle}
        </h2>
        <p className="mt-1 text-sm text-[#52595f]">{sectionSubtitle}</p>
        <div className="mt-4">
          {products.slice(0, isTransactional ? 2 : 1).map((p) => (
            <AmazonProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Calculator CTA */}
      <section className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#1b3b36] p-6 text-white sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#b7d6cf]">
            Free Room Roll &amp; Pattern-Waste Tool
          </p>
          <p className="font-display mt-1 text-xl font-bold">
            Compare Two Designs Before You Order Rolls
          </p>
          <p className="mt-1 text-xs text-[#e5efe9]">
            Check whether a lower per-roll price actually costs more once straight or
            half-drop pattern repeat waste is factored in.
          </p>
        </div>
        <Link
          href="/#calculator"
          className="shrink-0 rounded-full bg-[#c55d2d] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#a84b20] transition-colors"
        >
          Open Roll Calculator →
        </Link>
      </section>

      {/* FAQs */}
      {article.faqs && article.faqs.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-[#171a1c]">
            Frequently Asked Questions
          </h2>
          <div className="mt-4 space-y-3">
            {article.faqs.map((faq, idx) => (
              <details
                key={idx}
                className="rounded-2xl border border-[#e5dfd3] bg-white p-5"
                open={idx === 0}
              >
                <summary className="cursor-pointer font-semibold text-[#171a1c]">
                  {faq.question}
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-[#52595f]">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* Silo Interlinking */}
      {(targetTransactional || relatedArticles.length > 0) && (
        <section className="mt-10 border-t border-[#e5dfd3] pt-8">
          <h2 className="font-display text-xl font-bold text-[#171a1c]">
            Related Wallpaper Guides &amp; Comparisons
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {targetTransactional && targetTransactional.slug !== article.slug && (
              <Link
                href={`/${targetTransactional.slug}/`}
                className="rounded-2xl border border-[#1b3b36]/30 bg-[#f4f8f7] p-4 hover:border-[#1b3b36] transition-colors"
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1b3b36]">
                  Recommended Buying Guide
                </span>
                <p className="mt-1 font-semibold text-[#171a1c]">
                  {targetTransactional.title}
                </p>
              </Link>
            )}
            {relatedArticles.map((rel) => (
              <Link
                key={rel.slug}
                href={`/${rel.slug}/`}
                className="rounded-2xl border border-[#e5dfd3] bg-white p-4 hover:border-[#1b3b36] transition-colors"
              >
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#52595f]">
                  {rel.type === "transactional" ? "Product Guide" : "How-To Guide"}
                </span>
                <p className="mt-1 font-semibold text-[#171a1c]">{rel.title}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
