/** Shared motion tokens — keep durations short for 60fps-friendly UI. */
export const motionEase = [0.25, 0.1, 0.25, 1] as const;

export const fadeUp = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 4 },
};

export const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

export const listStagger = {
  animate: {
    transition: { staggerChildren: 0.05, delayChildren: 0.02 },
  },
};

export const listItem = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
};
