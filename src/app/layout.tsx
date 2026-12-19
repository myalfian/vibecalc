import type { Metadata } from "next";
import "./globals.css";
import { BottomNav } from "@/components/BottomNav";
import { CommandPaletteProvider } from "@/components/CommandPalette";
import { MotionShell } from "@/components/MotionShell";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: {
    default: "VibeCalc — Engineering Field Calculators & Technical Magazine",
    template: "%s | VibeCalc",
  },
  description:
    "44 code-aligned engineering calculators (Civil, Structural, MEP, HVAC, Electrical, Industrial Engineering) and 23 illustrated technical guides with SI ↔ Imperial unit invariance.",
  metadataBase: new URL("https://vibecalc.myalfian.me"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://vibecalc.myalfian.me",
    siteName: "VibeCalc",
    title: "VibeCalc — Engineering Field Calculators & Technical Magazine",
    description:
      "Deterministic engineering calculators and illustrated field guides for Civil, Structural, MEP, PLC Automation, and Industrial Engineering.",
    images: [
      {
        url: "/posters/industrial-engineering-lean-digital-twin.jpg",
        width: 1200,
        height: 900,
        alt: "VibeCalc Engineering Field Calculators and Technical Reference Posters",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VibeCalc — Engineering Field Calculators & Technical Magazine",
    description:
      "44 engineering calculators and 23 illustrated technical guides with SI ↔ Imperial support.",
    images: ["/posters/industrial-engineering-lean-digital-twin.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "VibeCalc",
    url: "https://vibecalc.myalfian.me",
    description:
      "Code-aligned engineering calculators and illustrated technical field guides.",
  };

  return (
    <html lang="en">
      <body className="min-h-screen bg-vc-bg pb-20 font-sans text-vc-text antialiased vc-grid-bg md:pb-0">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <CommandPaletteProvider>
          <Navbar />
          <MotionShell>{children}</MotionShell>
          <BottomNav />
        </CommandPaletteProvider>
      </body>
    </html>
  );
}
