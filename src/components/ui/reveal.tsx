import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Scroll-triggered entrance wrapper with capped stagger delay via CSS `--stagger-i`.
 * Uses one-shot IntersectionObserver and respects `prefers-reduced-motion`.
 */
export function Reveal({
  children,
  index = 0,
  className,
}: {
  children: ReactNode;
  index?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window === "undefined" ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    let revealed = false;
    let observer: IntersectionObserver | null = null;

    const reveal = () => {
      if (revealed) return;
      revealed = true;
      setVisible(true);
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
    };

    // Catch elements skipped by an instant scroll jump (e.g. restored scroll position): they can
    // move from below the viewport to above it without the observer ever reporting an intersection.
    const onScroll = () => {
      if (el.getBoundingClientRect().top < window.innerHeight - 24) reveal();
    };

    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) reveal();
      },
      { threshold: 0.06, rootMargin: "0px 0px -24px 0px" },
    );

    observer.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-visible={visible ? "true" : "false"}
      style={{ "--stagger-i": index } as CSSProperties}
      className={cn("kt-reveal", className)}
    >
      {children}
    </div>
  );
}
