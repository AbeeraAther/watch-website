"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import frameData from "@/data/frames.json";
import { useScrubCanvas } from "@/lib/useScrubCanvas";

gsap.registerPlugin(ScrollTrigger);

const CLIP = "exploded";
const COUNT = frameData[CLIP].count;
const BOX = { x: 0.061, y: 0.054, w: 0.828, h: 0.818 }; // measured from exploded.mp4

// `from` is the scroll progress (0–1) at which each part takes over. Timed to
// the clip: the crystal lifts first, the dial wipes away around the middle,
// then the movement and the case back are left on show.
const parts = [
  {
    from: 0,
    name: "Sapphire crystal",
    text: "Domed sapphire, second only to diamond in hardness, treated against reflection on both faces.",
  },
  {
    from: 0.36,
    name: "The dial",
    text: "Brushed in a single sweep from the centre, so the light follows every turn of the wrist.",
  },
  {
    from: 0.54,
    name: "The movement",
    text: "Calibre A-01. One hundred and eighty-six components, thirty-one jewels, finished in Côtes de Genève.",
  },
  {
    from: 0.76,
    name: "The case back",
    text: "Sealed in sapphire and opened only at service, once in five years.",
  },
];

export function Inside() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  const head = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLDivElement>(null);

  // Phones: the watch fits the gap between the heading and the caption.
  const { canvas, seek } = useScrubCanvas(CLIP, COUNT, (el) =>
    el.clientWidth < 768
      ? {
          box: BOX,
          width: 0.98,
          height: 0.92,
          area: {
            top: head.current ? head.current.offsetTop + head.current.offsetHeight + 8 : el.clientHeight * 0.3,
            bottom: caption.current ? caption.current.offsetTop - 8 : el.clientHeight * 0.7,
          },
        }
      : { box: BOX, width: 0.5, height: 0.76, centerX: 0.64 },
    1,
  );

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Heading reveal as the section arrives.
      gsap.from(".in-reveal", {
        y: 40,
        opacity: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: section.current, start: "top 70%" },
      });

      if (reduced) {
        seek(COUNT - 1);
        return;
      }

      const playhead = { frame: 0 };

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.9,
          onUpdate: (self) => {
            let index = 0;
            parts.forEach((p, i) => {
              if (self.progress >= p.from) index = i;
            });
            if (index !== activeRef.current) {
              activeRef.current = index;
              setActive(index);
            }
          },
        },
      });

      tl.to(playhead, { frame: COUNT - 1, duration: 1, onUpdate: () => seek(playhead.frame) }, 0).fromTo(
        ".in-progress",
        { scaleY: 0 },
        { scaleY: 1, duration: 1 },
        0,
      );
    },
    { scope: section },
  );

  return (
    <section
      id="inside"
      ref={section}
      className="relative h-[420vh] motion-reduce:h-auto"
      aria-labelledby="inside-title"
    >
      <div className="sticky top-0 isolate h-svh overflow-hidden bg-paper motion-reduce:relative">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_60%_50%,var(--color-paper-glow)_0%,transparent_70%)] max-md:bg-[radial-gradient(ellipse_80%_40%_at_50%_44%,var(--color-paper-glow)_0%,transparent_70%)]"
        />
        <canvas
          ref={canvas}
          className="absolute inset-0 h-full w-full mix-blend-multiply [filter:brightness(1.035)_contrast(1.02)]"
          role="img"
          aria-label="The watch coming apart: the crystal lifts, the dial clears to show the movement, the case back drops away"
        />

        <div className="relative mx-auto flex h-full max-w-[1600px] flex-col justify-between px-5 pt-24 pb-10 md:px-10 md:pt-28 md:pb-12">
          <div ref={head} className="max-w-md">
            <p className="in-reveal eyebrow mb-5 flex items-center gap-3">
              <span className="seal" aria-hidden />
              02 — The anatomy
            </p>
            <h2 id="inside-title" className="in-reveal display text-[clamp(2.75rem,5.2vw,5.25rem)]">
              Beneath
              <br />
              <span className="italic text-malachite">the surface.</span>
            </h2>
            {/* hidden on short screens so the parts list below always fits */}
            <p className="in-reveal mt-6 max-w-[19rem] text-[0.95rem] leading-[1.75] font-light text-ink/70 max-md:hidden [@media(max-height:880px)]:hidden">
              Each watch is assembled by a single watchmaker, from the first
              screw to the final regulation. Their initials are engraved
              inside the case.
            </p>
          </div>

          {/* Desktop: the four parts as a list, the current one lit */}
          <div className="flex gap-6 max-md:hidden">
            <span className="relative block w-px self-stretch bg-hairline">
              <span className="in-progress absolute inset-0 origin-top bg-brass" />
            </span>
            <ol className="max-w-[19rem] space-y-5">
              {parts.map((p, i) => (
                <li
                  key={p.name}
                  className={`transition-opacity duration-500 ${i === active ? "opacity-100" : "opacity-30"}`}
                >
                  <p className="eyebrow mb-1.5">
                    {String(i + 1).padStart(2, "0")} · {p.name}
                  </p>
                  <p
                    className={`display text-[1.375rem] leading-[1.25] tracking-normal transition-[max-height] duration-500 ${
                      i === active ? "max-h-32" : "max-h-0 overflow-hidden"
                    }`}
                  >
                    {p.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          {/* Phone: just the current part */}
          <div ref={caption} className="min-h-[8.5rem] md:hidden" aria-live="polite">
            <p className="eyebrow mb-2">
              {String(active + 1).padStart(2, "0")} / 04 · {parts[active].name}
            </p>
            <p key={active} className="display animate-[rise_600ms_var(--ease-out-soft)] text-[1.375rem] leading-snug tracking-normal">
              {parts[active].text}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
