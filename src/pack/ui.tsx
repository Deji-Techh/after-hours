// Shared website design-pack primitives. Copied into every website pack kit
// (src/pack/ui.tsx) and styled entirely by the pack's own pack.css utilities.
// No dependencies beyond React — motion is CSS + IntersectionObserver so a
// pack never pulls an animation library into the app.
import React, { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/** Join class names, skipping falsy parts. */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/** True when the user asked the OS to reduce motion. */
export function usePrefersReducedMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);
  return reduce;
}

/** Fires once when the element first scrolls into view. */
export function useInView<T extends Element>(rootMargin = "0px 0px -10% 0px") {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inView, rootMargin]);
  return { ref, inView };
}

/**
 * Scroll reveal: fades and lifts children in once, using the pack's motion
 * tokens (--motion-reveal, --motion-ease). Instant under reduced motion.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "article";
}) {
  const reduce = usePrefersReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>();
  const shown = reduce || inView;
  const style: CSSProperties = {
    opacity: shown ? 1 : 0,
    transform: shown ? "none" : "translateY(14px)",
    transition: reduce
      ? "none"
      : `opacity var(--motion-reveal, 600ms) var(--motion-ease, cubic-bezier(.2,.7,.2,1)) ${delay}ms, transform var(--motion-reveal, 600ms) var(--motion-ease, cubic-bezier(.2,.7,.2,1)) ${delay}ms`,
  };
  return React.createElement(Tag, { ref, className, style }, children);
}

/** Centered page container at the pack's max width and gutters. */
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[var(--container,1200px)] px-[var(--gutter,24px)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Vertical section rhythm from the pack (--section-y). */
export function Section({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn("py-[var(--section-y,96px)]", className)}>
      {children}
    </section>
  );
}

/** Infinite horizontal marquee for logo strips; static under reduced motion. */
export function Marquee({
  children,
  className,
  speed = 40,
}: {
  children: ReactNode;
  className?: string;
  speed?: number;
}) {
  const reduce = usePrefersReducedMotion();
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <div
        className="flex w-max items-center gap-[var(--marquee-gap,56px)]"
        style={reduce ? undefined : { animation: `pack-marquee ${speed}s linear infinite` }}
      >
        {children}
        <span aria-hidden className="contents">
          {children}
        </span>
      </div>
      <style>
        {"@keyframes pack-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}"}
      </style>
    </div>
  );
}
