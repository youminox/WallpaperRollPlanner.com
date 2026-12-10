import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleLayout from "@/components/ArticleLayout";
import {
  getAllArticleSlugs,
  getArticleBySlug,
  getArticlesByCluster,
} from "@/lib/articles";
import { SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllArticleSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return {};

  const canonical = `${SITE_URL}/${article.slug}/`;
  return {
    title: article.title,
    description: article.metaDescription,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title: article.title,
      description: article.metaDescription,
      ...(article.type === "transactional" && article.image
        ? { images: [{ url: `${SITE_URL}${article.image}` }] }
        : {}),
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const clusterArticles = getArticlesByCluster(article.cluster);
  const targetTransactional =
    clusterArticles.find((a) => a.slug === article.targetTransactionalSlug) || null;

  const related = clusterArticles
    .filter(
      (a) =>
        a.slug !== article.slug &&
        a.slug !== article.targetTransactionalSlug
    )
    .slice(0, 3);

  return (
    <ArticleLayout
      article={article}
      relatedArticles={related}
      targetTransactional={targetTransactional}
    />
  );
}
