import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TECHNICAL_ARTICLES, getArticleBySlug } from "@/articles/data";
import { ArticleDetailView } from "@/components/ArticleDetailView";

export function generateStaticParams() {
  return TECHNICAL_ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    return { title: "Article Not Found" };
  }
  return {
    title: article.title,
    description: article.summary,
    alternates: {
      canonical: `/guides/${article.slug}`,
    },
    openGraph: {
      title: article.title,
      description: article.summary,
      url: `/guides/${article.slug}`,
      type: "article",
      images: [
        {
          url: article.posterPath,
          width: 1200,
          height: 900,
          alt: article.posterAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.summary,
      images: [article.posterPath],
    },
  };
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

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.summary,
    image: `https://vibecalc.myalfian.me${article.posterPath}`,
    articleSection: article.category,
    publisher: {
      "@type": "Organization",
      name: "VibeCalc Technical Review",
      url: "https://vibecalc.myalfian.me",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <ArticleDetailView article={article} />
    </>
  );
}
