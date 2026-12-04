"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { LoopVideo } from "./LoopVideo";

gsap.registerPlugin(ScrollTrigger);

const stats = [
  { value: 72, unit: "h", label: "Power reserve" },
  { value: 31, unit: "", label: "Jewels" },
  { value: 186, unit: "", label: "Components" },
  { value: 100, unit: "m", label: "Water resistance" },
];

export function Craft() {
  const section = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      gsap.from(".cr-reveal", {
        y: 50,
        opacity: 0,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.1,
        scrollTrigger: { trigger: section.current, start: "top 65%" },
      });

      if (reduced) return;

      // The film opens from a framed window to the full width as you scroll in.
      gsap.fromTo(
        ".cr-film",
        { clipPath: "inset(12% 10% 12% 10% round 28px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)",
          ease: "none",
          scrollTrigger: {
            trigger: ".cr-film",
            start: "top 85%",
            end: "center 50%",
            scrub: 0.8,
          },
        },
      );
      gsap.fromTo(
        ".cr-film video",
        { scale: 1.25 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: ".cr-film", start: "top bottom", end: "bottom top", scrub: true },
        },
      );

      // Numbers count up once, when the row comes into view.
      gsap.utils.toArray<HTMLElement>(".cr-num").forEach((el) => {
        const target = Number(el.dataset.value);
        const counter = { n: 0 };
        gsap.to(counter, {
          n: target,
          duration: 1.8,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => {
            el.textContent = String(Math.round(counter.n));
          },
        });
      });
    },
    { scope: section },
  );

  return (
    <section
      id="craft"
      ref={section}
      className="relative overflow-hidden bg-malachite-deep py-28 text-paper md:py-40"
      aria-labelledby="craft-title"
    >
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="grid gap-10 md:grid-cols-[1fr_1fr] md:items-end">
          <div>
            <p className="cr-reveal eyebrow mb-5 flex items-center gap-3 !text-champagne/70">
              <span className="seal" aria-hidden />
              03 — The movement
            </p>
            <h2 id="craft-title" className="cr-reveal display text-[clamp(3rem,8vw,8rem)]">
              Seventy-two
              <br />
              <span className="italic text-champagne">hours.</span>
            </h2>
          </div>
          <div className="max-w-sm md:justify-self-end md:pb-4">
            <p className="cr-reveal text-[1.0625rem] leading-[1.75] font-light text-paper/80">
              Set it down on Friday evening and it will still be keeping time
              on Monday morning. With every movement of your wrist, a rotor of
              solid gold winds the mainspring. The watch runs on the life you
              lead.
            </p>
          </div>
        </div>
      </div>

      <div className="cr-film relative mt-16 aspect-[16/9] w-full overflow-hidden md:mt-24 md:aspect-[21/9]">
        <LoopVideo
          src="/video/movement-web.mp4"
          label="Close-up of the movement: the gold rotor swings and the gears turn"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,42,33,0.35)_0%,transparent_30%,transparent_70%,rgba(8,42,33,0.5)_100%)]"
        />
      </div>

      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <dl className="mt-16 grid grid-cols-2 gap-y-12 border-t border-paper/15 pt-12 md:mt-24 md:grid-cols-4">
          {stats.map((s) => (
            // dt comes first for screen readers; flex-col-reverse puts the number on top
            <div key={s.label} className="cr-reveal flex flex-col-reverse">
              <dt className="eyebrow mt-3 !text-paper/55">{s.label}</dt>
              <dd className="display text-[clamp(3rem,6vw,5.5rem)] text-champagne">
                <span className="cr-num" data-value={s.value}>
                  {s.value}
                </span>
                <span className="text-[0.5em] italic">{s.unit}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
