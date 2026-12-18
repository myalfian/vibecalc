import type { Metadata } from "next";
import "./globals.css";
import { BottomNav } from "@/components/BottomNav";
import { CommandPaletteProvider } from "@/components/CommandPalette";
import { MotionShell } from "@/components/MotionShell";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "VibeCalc — Civil & Engineering Calculators",
  description:
    "Code-aligned engineering calculators for Civil & Structural, Quantity Surveying, Electrical, Mechanical, and SI/Imperial unit conversions.",
  metadataBase: new URL("https://vibecalc.myalfian.me"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-vc-bg font-sans text-vc-text antialiased vc-grid-bg pb-20 md:pb-0">
        <CommandPaletteProvider>
          <Navbar />
          <MotionShell>{children}</MotionShell>
          <BottomNav />
        </CommandPaletteProvider>
      </body>
    </html>
  );
}
