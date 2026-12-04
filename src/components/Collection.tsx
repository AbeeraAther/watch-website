"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import frameData from "@/data/frames.json";
import { useScrubCanvas } from "@/lib/useScrubCanvas";

gsap.registerPlugin(ScrollTrigger);

const CLIP = "gold-white";
const COUNT = frameData[CLIP].count;
const BOX = { x: 0.222, y: 0, w: 0.578, h: 0.995 }; // measured from gold-white.mp4

// Seconds into the clip -> frame index, so the table survives a change of frame rate.
const at = (seconds: number) => Math.min(COUNT - 1, Math.round(seconds * frameData[CLIP].fps));

// `frame` is where each dial holds steady in the clip (0-based); `until` is
// the frame where the next colour has taken over. Found by sampling the dial.
const dials = [
  { name: "Verde", frame: at(0.6), until: at(1.75), tint: "#0f4c3a", text: "The original. A forest green that deepens to near-black after dusk." },
  { name: "Notte", frame: at(2.8), until: at(3.9), tint: "#1d2c4f", text: "Midnight blue. Almost black indoors, unmistakably blue in daylight." },
  { name: "Champagne", frame: at(5.05), until: at(6.4), tint: "#c3a36a", text: "Pale gold upon gold. The most understated of the four." },
  { name: "Onyx", frame: at(7.5), until: Infinity, tint: "#1b1a18", text: "Black lacquer, laid in layers and polished by hand to a mirror." },
];

const dialAt = (frame: number) => dials.findIndex((d) => frame < d.until);

export function Collection() {
  const section = useRef<HTMLElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  const head = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLDivElement>(null);

  // Phones: the watch fits the gap between the heading and the dial buttons.
  const { canvas, seek } = useScrubCanvas(CLIP, COUNT, (el) =>
    el.clientWidth < 768
      ? {
          box: BOX,
          width: 0.9,
          height: 0.94,
          area: {
            top: head.current ? head.current.offsetTop + head.current.offsetHeight + 8 : el.clientHeight * 0.3,
            bottom: picker.current ? picker.current.offsetTop - 8 : el.clientHeight * 0.75,
          },
        }
      : { box: BOX, width: 0.34, height: 0.84, centerX: 0.52 },
    2,
  );

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      gsap.from(".co-reveal", {
        y: 40,
        opacity: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: section.current, start: "top 70%" },
      });

      if (reduced) {
        seek(dials[0].frame);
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
        },
      });
      trigger.current = tl.scrollTrigger ?? null;

      tl.to(playhead, {
        frame: COUNT - 1,
        duration: 1,
        onUpdate: () => {
          seek(playhead.frame);
          const index = dialAt(playhead.frame);
          if (index !== activeRef.current) {
            activeRef.current = index;
            setActive(index);
            gsap.to(glow.current, {
              "--tint": dials[index].tint,
              duration: 1.2,
              ease: "power2.out",
            });
          }
        },
      });
    },
    { scope: section },
  );

  // Clicking a dial scrolls to the point in the section where it shows.
  const goTo = (i: number) => {
    const st = trigger.current;
    if (!st) {
      seek(dials[i].frame);
      setActive(i);
      return;
    }
    const progress = dials[i].frame / (COUNT - 1);
    window.scrollTo({ top: st.start + (st.end - st.start) * progress, behavior: "smooth" });
  };

  return (
    <section
      id="collection"
      ref={section}
      className="relative h-[400vh] motion-reduce:h-auto"
      aria-labelledby="collection-title"
    >
      <div className="sticky top-0 isolate h-svh overflow-hidden bg-paper motion-reduce:relative">
        {/* The light behind the watch takes on a little of each dial's colour */}
        <div
          ref={glow}
          aria-hidden
          className="absolute inset-0 [--tint:#0f4c3a] bg-[radial-gradient(ellipse_42%_62%_at_50%_50%,color-mix(in_srgb,var(--tint)_14%,var(--color-paper-glow))_0%,transparent_72%)] max-md:bg-[radial-gradient(ellipse_70%_36%_at_50%_42%,color-mix(in_srgb,var(--tint)_14%,var(--color-paper-glow))_0%,transparent_72%)]"
        />
        <canvas
          ref={canvas}
          className="absolute inset-0 h-full w-full mix-blend-multiply [filter:brightness(1.035)_contrast(1.02)]"
          role="img"
          aria-label={`The watch with the ${dials[active].name} dial`}
        />

        <div className="relative mx-auto grid h-full max-w-[1600px] grid-rows-[auto_1fr_auto] px-5 pt-24 pb-8 md:grid-cols-[1fr_1fr] md:grid-rows-1 md:items-center md:px-10 md:py-0">
          <div ref={head} className="md:self-center">
            <p className="co-reveal eyebrow mb-5 flex items-center gap-3">
              <span className="seal" aria-hidden />
              04 — The dials
            </p>
            <h2 id="collection-title" className="co-reveal display text-[clamp(2.75rem,4.6vw,4.75rem)]">
              One case.
              <br />
              <span className="italic text-malachite">Four moods.</span>
            </h2>
            {/* Name of the dial on show, large, under the heading (desktop) */}
            <p className="co-reveal mt-10 max-md:hidden" aria-live="polite">
              <span className="eyebrow block">On show</span>
              <span key={active} className="display mt-2 block animate-[rise_700ms_var(--ease-out-soft)] text-[2.5rem] italic">
                {dials[active].name}
              </span>
            </p>
          </div>

          <div ref={picker} className="row-start-3 md:row-start-1 md:col-start-2 md:justify-self-end">
            <ul className="flex gap-2 md:w-[17rem] md:flex-col md:gap-1">
              {dials.map((d, i) => (
                <li key={d.name} className="max-md:flex-1">
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-pressed={i === active}
                    className={`group flex w-full items-center gap-3 rounded-full py-2 text-left transition-opacity duration-500 max-md:flex-col max-md:gap-2 md:gap-4 md:py-3 ${
                      i === active ? "opacity-100" : "opacity-45 hover:opacity-80"
                    }`}
                  >
                    <span
                      className={`block size-7 shrink-0 rounded-full ring-1 ring-ink/10 transition-transform duration-500 md:size-9 ${
                        i === active ? "scale-100 ring-2 ring-brass ring-offset-2 ring-offset-paper" : "scale-90"
                      }`}
                      style={{ background: `radial-gradient(circle at 35% 30%, color-mix(in srgb, ${d.tint} 55%, white), ${d.tint} 70%)` }}
                      aria-hidden
                    />
                    <span className="min-w-0">
                      <span className="eyebrow block !text-ink max-md:text-center max-md:!tracking-[0.14em]">{d.name}</span>
                      <span className="mt-1 block text-[0.875rem] leading-snug text-ink/65 max-md:hidden">
                        {d.text}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
