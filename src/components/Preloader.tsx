"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";

const WORD = "AURUM";

/**
 * Covers the page while the hero frames load. The brass line tracks real
 * loading progress; when `ready` turns true the letters lift away and the
 * cover slides up. `onReveal` fires as the cover starts to move, so the hero
 * intro plays underneath it; `onDone` fires once it is fully out of the way.
 */
export function Preloader({
  progress,
  ready,
  onReveal,
  onDone,
}: {
  progress: number;
  ready: boolean;
  onReveal: () => void;
  onDone: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);

  // Letters arrive once, on mount.
  useGSAP(
    () => {
      gsap.from(".pl-letter", {
        yPercent: 110,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.07,
        delay: 0.15,
      });
      gsap.from(".pl-meta", { opacity: 0, duration: 0.8, delay: 0.6 });
    },
    { scope: root },
  );

  // The line follows loading progress.
  useGSAP(
    () => {
      gsap.to(line.current, {
        scaleX: Math.max(progress, 0.02),
        duration: 0.6,
        ease: "power2.out",
      });
    },
    { dependencies: [progress], scope: root },
  );

  // Exit.
  useGSAP(
    () => {
      if (!ready) return;
      const tl = gsap.timeline({ onComplete: onDone, delay: 0.25 });
      tl.to(line.current, { scaleX: 1, duration: 0.4, ease: "power2.out" })
        .to(".pl-letter", {
          yPercent: -110,
          duration: 0.8,
          ease: "expo.in",
          stagger: 0.04,
        })
        .to(".pl-meta", { opacity: 0, duration: 0.4 }, "<")
        .addLabel("lift", "-=0.2")
        .call(onReveal, [], "lift+=0.35")
        .to(
          root.current,
          { clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "expo.inOut" },
          "lift",
        );
    },
    { dependencies: [ready], scope: root },
  );

  return (
    <div
      ref={root}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-paper"
      style={{ clipPath: "inset(0 0 0% 0)" }}
      aria-hidden
    >
      <div className="display flex overflow-hidden text-[clamp(3rem,9vw,7rem)] tracking-[0.18em]">
        {WORD.split("").map((letter, i) => (
          <span key={i} className="pl-letter inline-block">
            {letter}
          </span>
        ))}
      </div>
      <div className="pl-meta mt-8 w-[min(16rem,60vw)]">
        <div className="h-px w-full bg-hairline">
          <div
            ref={line}
            className="h-px w-full origin-left bg-brass"
            style={{ transform: "scaleX(0.02)" }}
          />
        </div>
        <p className="eyebrow mt-4 text-center">Reference 01</p>
      </div>
    </div>
  );
}
