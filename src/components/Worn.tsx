"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { LoopVideo } from "./LoopVideo";

gsap.registerPlugin(ScrollTrigger);

const lines = ["A fine watch", "should not live", "in a drawer."];

/**
 * The wrist film opens from a small window into a large frame on the right
 * (on top, on phones) while the quote rises in beside it on the paper, so the
 * text never sits on the picture.
 */
export function Worn() {
  const section = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.8,
        },
      });

      tl.fromTo(
        ".wo-frame",
        { clipPath: "inset(30% 28% 30% 28% round 28px)" },
        { clipPath: "inset(0% 0% 0% 0% round 28px)", duration: 0.5, ease: "power2.inOut" },
        0,
      )
        .fromTo(".wo-frame video", { scale: 1.35 }, { scale: 1, duration: 0.5, ease: "power2.inOut" }, 0)
        .fromTo(".wo-eyebrow", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.12 }, 0.3)
        .fromTo(
          ".wo-quote-line",
          { yPercent: 110 },
          { yPercent: 0, duration: 0.2, stagger: 0.06, ease: "power3.out" },
          0.38,
        )
        .fromTo(".wo-cite", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.14 }, 0.7);
    },
    { scope: section },
  );

  return (
    <section
      id="worn"
      ref={section}
      className="relative h-[300vh] bg-paper motion-reduce:h-auto"
      aria-labelledby="worn-title"
    >
      <div className="sticky top-0 h-svh overflow-hidden motion-reduce:relative motion-reduce:h-auto motion-reduce:min-h-svh">
        <div className="wo-frame absolute inset-x-5 top-[11vh] h-[34vh] overflow-hidden rounded-[28px] md:inset-x-auto md:top-[9vh] md:right-[4vw] md:bottom-[9vh] md:left-[44vw] md:h-auto">
          <LoopVideo
            src="/video/reflecting-web.mp4"
            label="The watch on a wrist with a navy suit cuff, catching the light"
            className="absolute inset-0 h-full w-full object-cover object-[38%_50%]"
          />
        </div>

        <blockquote className="absolute inset-x-5 bottom-[7vh] md:inset-x-auto md:top-1/2 md:bottom-auto md:left-[5vw] md:w-[34vw] md:-translate-y-1/2">
          <p className="wo-eyebrow eyebrow mb-6 flex items-center gap-3">
            <span className="seal" aria-hidden />
            05 — Worn, not kept
          </p>
          <h2 id="worn-title" className="display text-[clamp(2.25rem,4.6vw,4.75rem)] leading-[1]">
            {lines.map((line, i) => (
              <span key={line} className="line-mask">
                <span className={`wo-quote-line block ${i === lines.length - 1 ? "italic text-malachite" : ""}`}>
                  {line}
                </span>
              </span>
            ))}
          </h2>
          <p className="wo-cite mt-7 max-w-[24rem] text-[1rem] leading-[1.75] font-light text-ink/75">
            Wear it to the office and to the wedding. Every mark it gathers is
            polished away at its first service. The stories stay with you.
            <span className="eyebrow mt-4 block">From the AURUM care card</span>
          </p>
        </blockquote>
      </div>
    </section>
  );
}
