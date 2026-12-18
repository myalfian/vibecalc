import type { Transition, Variants } from "motion/react";

/**
 * Central Motion configuration for VibeCalc (Animate UI-inspired spring physics).
 * All durations are kept <= 500ms and exit transitions are ~30% faster than entrances.
 */

export const defaultSpring: Transition = {
  type: "spring",
  stiffness: 300,
  damping: 30,
  mass: 0.8,
};

export const snappySpring: Transition = {
  type: "spring",
  stiffness: 500,
  damping: 35,
};

export const softSpring: Transition = {
  type: "spring",
  stiffness: 200,
  damping: 28,
};

export const fastExit: Transition = {
  duration: 0.12,
  ease: [0.22, 1, 0.36, 1],
};

export const viewportOnce = {
  once: true,
  margin: "-80px",
} as const;

export const pageTransition: Variants = {
  initial: {
    opacity: 0,
    y: 12,
    scale: 0.99,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      ...softSpring,
      opacity: { duration: 0.22 },
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    scale: 0.99,
    transition: {
      duration: 0.11,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export const fadeUp: Variants = {
  initial: {
    opacity: 0,
    y: 12,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: defaultSpring,
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: fastExit,
  },
};

export const scaleIn: Variants = {
  initial: {
    opacity: 0,
    scale: 0.95,
  },
  animate: {
    opacity: 1,
    scale: 1,
    transition: defaultSpring,
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: fastExit,
  },
};

export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.05,
    },
  },
  exit: {
    transition: {
      staggerChildren: 0.03,
      staggerDirection: -1,
    },
  },
};

export const backdropFade: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.14 } },
};

export const modalPanel: Variants = {
  initial: {
    opacity: 0,
    scale: 0.95,
    y: 10,
  },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: defaultSpring,
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: 6,
    transition: fastExit,
  },
};

export const drawerSlide: Variants = {
  initial: {
    x: "100%",
    opacity: 0.85,
  },
  animate: {
    x: 0,
    opacity: 1,
    transition: defaultSpring,
  },
  exit: {
    x: "100%",
    opacity: 0.85,
    transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] },
  },
};

export const toastSlide: Variants = {
  initial: {
    opacity: 0,
    y: 16,
    scale: 0.96,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: snappySpring,
  },
  exit: {
    opacity: 0,
    x: 24,
    scale: 0.96,
    transition: { duration: 0.12, ease: [0.22, 1, 0.36, 1] },
  },
};
