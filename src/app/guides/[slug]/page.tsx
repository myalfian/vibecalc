import React from "react";
import { notFound } from "next/navigation";
import { TECHNICAL_ARTICLES, getArticleBySlug } from "@/articles/data";
import { ArticleDetailView } from "@/components/ArticleDetailView";

export function generateStaticParams() {
  return TECHNICAL_ARTICLES.map((a) => ({ slug: a.slug }));
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    notFound();
  }
  return <ArticleDetailView article={article} />;
}
