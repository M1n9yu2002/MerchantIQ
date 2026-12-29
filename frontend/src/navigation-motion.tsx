import { type CSSProperties, type ReactNode } from "react";
import {
  motion,
  useIsPresent,
  useReducedMotion,
  type Transition,
} from "motion/react";

export const navigationDistance = {
  label: 4,
  menu: 4,
  drawer: 18,
  icon: 0.5,
  iconRotation: 30,
};
export const navigationFeedback = {
  pressScale: 0.99,
  menuScale: 0.98,
  checkScale: 0.8,
};

const ease: [number, number, number, number] = [0.2, 0.7, 0.2, 1];
export const navigationMotion = {
  indicator: {
    type: "spring",
    stiffness: 400,
    damping: 35,
    mass: 0.8,
  } satisfies Transition,
  sidebar: { type: "tween", duration: 0.26, ease } satisfies Transition,
  group: { type: "tween", duration: 0.2, ease } satisfies Transition,
  menu: { type: "tween", duration: 0.16, ease } satisfies Transition,
  drawer: { type: "tween", duration: 0.3, ease } satisfies Transition,
  micro: { type: "tween", duration: 0.12, ease } satisfies Transition,
};
export const transitionFor = (
  reduced: boolean | null,
  kind: keyof typeof navigationMotion,
): Transition => (reduced ? { duration: 0 } : navigationMotion[kind]);

export const controlFeedback = (reduced: boolean | null) => ({
  initial: false as const,
  animate: { backgroundColor: "rgba(0, 0, 0, 0)" },
  whileHover: { backgroundColor: "var(--surface-hover)" },
  whileTap: reduced ? undefined : { scale: navigationFeedback.pressScale },
  transition: transitionFor(reduced, "micro"),
});

/** Exiting text leaves flex layout, so it cannot move icons or stretch the workspace. */
export function NavigationLabel({
  children,
  className = "nav-label",
  offset = 43,
}: {
  children: ReactNode;
  className?: string;
  offset?: number;
}) {
  const present = useIsPresent();
  const reduced = useReducedMotion();
  return (
    <motion.span
      className={className}
      data-exiting={!present || undefined}
      aria-hidden={!present || undefined}
      style={{ "--exit-label-left": `${offset}px` } as CSSProperties}
      initial={{
        opacity: reduced ? 1 : 0,
        x: reduced ? 0 : -navigationDistance.label,
      }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: reduced ? 0 : -navigationDistance.label }}
      transition={transitionFor(reduced, "micro")}
    >
      {children}
    </motion.span>
  );
}
