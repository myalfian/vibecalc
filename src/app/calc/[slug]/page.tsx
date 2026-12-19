import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CALCULATOR_MODULES, getCalculatorBySlug } from "@/calculators/registry";
import { CalculatorWorkspace } from "@/components/CalculatorWorkspace";

interface CalcPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ snapshot?: string }>;
}

export async function generateStaticParams() {
  return CALCULATOR_MODULES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: CalcPageProps): Promise<Metadata> {
  const { slug } = await params;
  const calc = getCalculatorBySlug(slug);
  if (!calc) {
    return { title: "Calculator Not Found" };
  }
  return {
    title: calc.title,
    description: calc.summary,
    keywords: calc.keywords,
    alternates: {
      canonical: `/calc/${calc.slug}`,
    },
    openGraph: {
      title: `${calc.title} — VibeCalc`,
      description: calc.summary,
      url: `/calc/${calc.slug}`,
      type: "website",
    },
  };
}

export default async function CalcPage({
  params,
  searchParams,
}: CalcPageProps) {
  const { slug } = await params;
  const { snapshot } = await searchParams;
  const calc = getCalculatorBySlug(slug);

  if (!calc) {
    notFound();
  }

  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: calc.title,
    applicationCategory: "EngineeringApplication",
    operatingSystem: "Web",
    description: calc.summary,
    url: `https://vibecalc.myalfian.me/calc/${calc.slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
      />
      <CalculatorWorkspace slug={calc.slug} snapshotId={snapshot} />
    </>
  );
}
