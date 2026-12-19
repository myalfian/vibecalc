import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Technical Review & Field Handbook",
  description:
    "Editorial magazine of 23 illustrated engineering guides covering Lean Manufacturing, Six Sigma, PLC Automation, HVAC, Pumps, Fire Protection, and Applied Science.",
  alternates: {
    canonical: "/guides",
  },
  openGraph: {
    title: "VibeCalc Technical Review & Field Handbook",
    description:
      "Illustrated engineering magazine with realistic reference plates, interactive diagrams, and linked calculators.",
    url: "/guides",
    type: "website",
    images: [
      {
        url: "/posters/industrial-engineering-lean-digital-twin.jpg",
        width: 1200,
        height: 900,
        alt: "VibeCalc Technical Review Engineering Handbook",
      },
    ],
  },
};

export default function GuidesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
