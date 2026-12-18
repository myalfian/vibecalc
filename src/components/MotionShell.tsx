"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { AnimateUIProvider } from "@animate-ui/react/provider";
import {
  ScrollProgress,
  ScrollProgressProvider,
} from "@animate-ui/react/primitives/scroll-progress";
import { MotionConfig, motion } from "motion/react";
import { softSpring } from "@/lib/motion";

export function MotionShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <AnimateUIProvider reducedMotion="user">
      <MotionConfig reducedMotion="user">
        <ScrollProgressProvider global>
          <ScrollProgress
            mode="scaleX"
            className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-vc-emerald"
          />
          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 10, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              ...softSpring,
              opacity: { duration: 0.2 },
            }}
          >
            {children}
          </motion.main>
        </ScrollProgressProvider>
      </MotionConfig>
    </AnimateUIProvider>
  );
}
