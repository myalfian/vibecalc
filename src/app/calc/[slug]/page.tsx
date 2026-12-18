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
    return { title: "Calculator Not Found — VibeCalc" };
  }
  return {
    title: `${calc.title} — VibeCalc`,
    description: calc.summary,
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

  return <CalculatorWorkspace slug={calc.slug} snapshotId={snapshot} />;
}
