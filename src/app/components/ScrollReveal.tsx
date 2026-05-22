/**
 * Scroll-triggered section entrance (Duda-style slide on reveal).
 * SSR-safe: static until desktop mount confirms animations are allowed.
 */

import React, { useEffect, useRef, useState } from "react";
import { cn } from "./ui/utils";
import type { ScrollRevealVariant } from "../utils/scroll-reveal";
import { prefersStaticScrollReveal } from "../utils/scroll-reveal";

type ScrollRevealProps = {
  children: React.ReactNode;
  variant: ScrollRevealVariant;
  className?: string;
};

export function ScrollReveal({ children, variant, className }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [canAnimate, setCanAnimate] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (prefersStaticScrollReveal()) return;
    setCanAnimate(true);
  }, []);

  useEffect(() => {
    if (!canAnimate) return;

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [canAnimate]);

  if (!canAnimate) {
    return className ? <div className={className}>{children}</div> : <>{children}</>;
  }

  return (
    <div
      ref={ref}
      className={cn(
        "scroll-reveal",
        variant === "from-right"
          ? "scroll-reveal--from-right"
          : variant === "from-left"
            ? "scroll-reveal--from-left"
            : "scroll-reveal--from-bottom",
        visible && "scroll-reveal--visible",
        className
      )}
    >
      {children}
    </div>
  );
}
