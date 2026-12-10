import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, getClusterById, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return CLUSTERS.map((c) => ({ cluster: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string }>;
}): Promise<Metadata> {
  const { cluster: clusterId } = await params;
  const cluster = getClusterById(clusterId);
  if (!cluster) return {};

  const canonical = `${SITE_URL}/category/${cluster.id}/`;
  return {
    title: `${cluster.name} — Wallpaper Guides & Comparisons`,
    description: cluster.description,
    alternates: { canonical },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ cluster: string }>;
}) {
  const { cluster: clusterId } = await params;
  const cluster = getClusterById(clusterId);
  if (!cluster) notFound();

  const articles = getArticlesByCluster(cluster.id);
  const transactional = articles.filter((a) => a.type === "transactional");
  const informational = articles.filter((a) => a.type === "informational");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[#52595f]">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-[#171a1c]">
              Home
            </Link>
          </li>
          <li>/</li>
          <li className="font-medium text-[#171a1c]">{cluster.name}</li>
        </ol>
      </nav>

      <header className="border-b border-[#e5dfd3] pb-6">
        <span className="inline-flex rounded-full bg-[#edf4f2] px-3 py-1 text-xs font-semibold text-[#1b3b36]">
          Category Silo · {articles.length} Guides
        </span>
        <h1 className="font-display mt-3 text-3xl font-bold text-[#171a1c] sm:text-4xl">
          {cluster.name}
        </h1>
        <p className="mt-2 max-w-2xl text-base text-[#52595f]">{cluster.description}</p>
      </header>

      {informational.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-[#171a1c]">
            How-To &amp; Planning Guides
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {informational.map((a) => (
              <Link
                key={a.slug}
                href={`/${a.slug}/`}
                className="rounded-2xl border border-[#e5dfd3] bg-white p-5 hover:border-[#1b3b36] transition-colors"
              >
                <span className="text-[11px] font-semibold uppercase text-[#1b3b36]">
                  {a.readTime}
                </span>
                <h3 className="font-display mt-1.5 text-lg font-bold text-[#171a1c]">
                  {a.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs text-[#52595f]">
                  {a.metaDescription}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-[#171a1c]">
          Product Reviews &amp; Comparisons ({transactional.length})
        </h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {transactional.map((a) => (
            <Link
              key={a.slug}
              href={`/${a.slug}/`}
              className="group overflow-hidden rounded-2xl border border-[#e5dfd3] bg-white hover:border-[#1b3b36] transition-colors"
            >
              {a.image && (
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#f2eee6]">
                  <img
                    src={a.image}
                    alt={a.title}
                    width={640}
                    height={400}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="p-5">
                <span className="inline-block rounded-full bg-[#fdf2ec] px-2.5 py-0.5 text-[11px] font-semibold text-[#c55d2d]">
                  Buying Guide
                </span>
                <h3 className="font-display mt-2 text-lg font-bold text-[#171a1c] group-hover:text-[#1b3b36]">
                  {a.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs text-[#52595f]">
                  {a.metaDescription}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
