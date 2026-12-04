"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import frameData from "@/data/frames.json";
import { fitCanvas, paintFrame } from "@/lib/paintFrame";
import { announceHeroReady, useFrameSequence } from "@/lib/useFrameSequence";
import { Nav } from "./Nav";
import { Preloader } from "./Preloader";

gsap.registerPlugin(ScrollTrigger);

// Development only: lets the browser console inspect and drive animations.
if (process.env.NODE_ENV === "development" && typeof window !== "undefined") {
  (window as unknown as { gsap: typeof gsap }).gsap = gsap;
}

const CLIP = "rotating";
const COUNT = frameData[CLIP].count;

// Where the watch sits inside the clip, as fractions of the frame. Used to
// scale the frame so the watch, not the whole 16:9 frame, fits the screen.
// Measured from rotating.mp4: the bracelet runs almost edge to edge.
const WATCH = { x: 0.14, y: 0.06, w: 0.78, h: 0.78 };

// How long the preloader waits for every frame before letting people in anyway.
const MAX_WAIT_MS = 7000;

// On desktop the watch starts right of the text column (as a share of the
// width), then glides to the centre once the intro text has gone.
const HERO_X = 0.66;

const callouts = [
  {
    at: 0.3,
    side: "left",
    top: "34%",
    label: "The case",
    text: "Forty millimetres of solid gold. A mirror-polished bezel above satin-brushed flanks.",
  },
  {
    at: 0.5,
    side: "right",
    top: "46%",
    label: "The dial",
    text: "A sunburst brushed by hand from the centre. Emerald by day, almost black by candlelight.",
  },
  {
    at: 0.7,
    side: "left",
    top: "58%",
    label: "The bracelet",
    text: "Three solid links, each finished by hand. It settles on the wrist without a sound.",
  },
] as const;

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const playhead = useRef({ frame: 0 });
  const intro = useRef<HTMLDivElement>(null);

  const { frames, loaded, progress } = useFrameSequence(CLIP, COUNT);
  const [timedOut, setTimedOut] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [preloaderGone, setPreloaderGone] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const ready = loaded >= COUNT || timedOut;

  useEffect(() => {
    const id = window.setTimeout(() => setTimedOut(true), MAX_WAIT_MS);
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => {
      window.clearTimeout(id);
      query.removeEventListener("change", sync);
    };
  }, []);

  // Later sections start loading their frames once the hero has its own.
  useEffect(() => {
    if (ready) announceHeroReady();
  }, [ready]);

  // Keep the page at the top while the preloader is up.
  useEffect(() => {
    if (preloaderGone) return;
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [preloaderGone]);

  // Match the canvas to its box (sharp on retina, capped at 2x for speed).
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    return fitCanvas(el, () =>
      paint(el, frames.current, playhead.current.frame, intro.current),
    );
  }, [frames]);

  // Draw the first frame as soon as it arrives, and catch up as more load.
  useEffect(() => {
    paint(canvas.current, frames.current, playhead.current.frame, intro.current);
  }, [loaded, frames]);

  // Text starts hidden; the intro reveals it when the preloader lifts.
  useGSAP(
    () => {
      if (revealed) return;
      gsap.set(".hero-word", { yPercent: 110 });
      gsap.set(".hero-fade", { opacity: 0, y: 18 });
      gsap.set(canvas.current, { opacity: 0, scale: 0.94 });
    },
    { scope: section },
  );

  useGSAP(
    () => {
      if (!revealed) return;
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.to(canvas.current, { opacity: 1, scale: 1, duration: 1.8 }, 0)
        .to(".hero-word", { yPercent: 0, duration: 1.3, stagger: 0.09 }, 0.15)
        .to(".hero-fade", { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 0.6);
    },
    { dependencies: [revealed], scope: section },
  );

  // Scroll: the watch turns, the intro text leaves, the callouts take turns.
  useGSAP(
    () => {
      if (!preloaderGone || reducedMotion) return;

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.9, // trails the scroll slightly so fast flicks stay smooth
        },
      });

      const draw = () =>
        paint(canvas.current, frames.current, playhead.current.frame, intro.current);

      tl.to(playhead.current, { frame: COUNT - 1, duration: 1, onUpdate: draw }, 0)
        .fromTo(canvas.current, { scale: 1 }, { scale: 1.07, duration: 1 }, 0)
        .to(".hero-intro", { y: -90, opacity: 0, duration: 0.22, ease: "power1.in" }, 0.03)
        // desktop only: once the text has gone, the watch moves to the centre
        .fromTo(
          canvas.current,
          { xPercent: 0 },
          {
            xPercent: window.innerWidth < 768 ? 0 : -(HERO_X - 0.5) * 100,
            duration: 0.22,
            ease: "power2.inOut",
          },
          0.06,
        )
        .to(".hero-cue", { opacity: 0, duration: 0.08 }, 0);

      callouts.forEach((c, i) => {
        const el = `.hero-callout-${i}`;
        tl.fromTo(
          el,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.07, ease: "power2.out" },
          c.at,
        )
          .fromTo(
            `${el} .hero-callout-line`,
            { scaleX: 0 },
            { scaleX: 1, duration: 0.08, ease: "power2.out" },
            c.at,
          )
          .to(el, { opacity: 0, y: -24, duration: 0.06, ease: "power2.in" }, c.at + 0.15);
      });

      tl.fromTo(
        ".hero-outro",
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.08, ease: "power2.out" },
        0.88,
      );
    },
    { dependencies: [preloaderGone, reducedMotion, frames], scope: section },
  );

  return (
    <>
      {!preloaderGone && (
        <Preloader
          progress={progress}
          ready={ready}
          onReveal={() => setRevealed(true)}
          onDone={() => setPreloaderGone(true)}
        />
      )}
      <Nav visible={revealed} />

      <section
        id="top"
        ref={section}
        className="relative h-[340vh] motion-reduce:h-svh"
        aria-label="AURUM Reference 01"
      >
        {/* isolate + an explicit background give the multiply blend a backdrop to mix with */}
        <div className="sticky top-0 isolate h-svh overflow-hidden bg-paper">
          {/* a soft pool of light behind the watch, like a display case */}
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_60%_50%,var(--color-paper-glow)_0%,transparent_70%)]"
          />
          {/* multiply turns the clip's white studio background into the page's paper */}
          <canvas
            ref={canvas}
            className="absolute inset-0 h-full w-full mix-blend-multiply [filter:brightness(1.035)_contrast(1.02)]"
            role="img"
            aria-label="The AURUM Reference 01, a gold watch with a green dial, turning slowly"
          />


          {/* Intro: a text column on the left on desktop, stacked under the watch on phones */}
          <div
            ref={intro}
            className="hero-intro absolute inset-x-0 bottom-0 flex flex-col gap-7 px-5 pb-10 md:top-1/2 md:bottom-auto md:w-[min(36rem,40vw)] md:-translate-y-1/2 md:pb-0 md:pl-10 lg:pl-[5vw]"
          >
            <p className="hero-fade eyebrow flex items-center gap-3">
              <span className="seal" aria-hidden />
              Reference 01 · Automatic
            </p>
            <h1 className="display text-[clamp(3.5rem,6.6vw,7.25rem)]">
              <span className="line-mask">
                <span className="hero-word inline-block">Deep green,</span>
              </span>
              <span className="line-mask">
                <span className="hero-word inline-block italic text-malachite">held in gold.</span>
              </span>
            </h1>
            <p className="hero-fade max-w-[25rem] text-[1rem] leading-[1.75] font-light text-ink/75">
              An automatic watch in solid 18k gold. Its sunburst dial is brushed
              by hand until it holds the light like still water.
            </p>
            <div className="hero-fade flex flex-wrap gap-3">
              <a href="#inside" className="btn btn-solid">
                Discover the watch
                <span aria-hidden>↓</span>
              </a>
              <a href="#reserve" className="btn btn-line">
                Reserve
              </a>
            </div>
          </div>

          {/* Scroll cue */}
          <div className="hero-cue hero-fade pointer-events-none absolute bottom-8 left-1/2 hidden -translate-x-1/2 items-center gap-4 md:flex">
            <span className="eyebrow">Scroll</span>
            <span className="relative block h-px w-14 overflow-hidden bg-hairline">
              <span className="absolute inset-y-0 left-0 w-1/2 animate-[cue-x_2.2s_ease-in-out_infinite] bg-seal motion-reduce:animate-none" />
            </span>
          </div>

          {/* Callouts, one at a time while the watch turns */}
          {callouts.map((c, i) => (
            <div
              key={c.label}
              className={`hero-callout-${i} pointer-events-none absolute w-[min(16rem,17vw)] opacity-0 max-md:hidden ${
                c.side === "left" ? "left-[4vw]" : "right-[4vw] text-right"
              }`}
              style={{ top: c.top }}
            >
              <span
                className={`hero-callout-line mb-5 block h-px w-16 bg-brass ${
                  c.side === "left" ? "origin-left" : "ml-auto origin-right"
                }`}
              />
              <p className="eyebrow mb-3">{c.label}</p>
              <p className="display text-[1.5rem] leading-[1.25] tracking-normal">
                {c.text}
              </p>
            </div>
          ))}

          {/* Hand-off to the next section */}
          <p className="hero-outro display pointer-events-none absolute inset-x-0 bottom-12 text-center text-[clamp(1.75rem,3vw,2.5rem)] italic opacity-0">
            Now, look closer.
          </p>
        </div>
      </section>
    </>
  );
}

/**
 * The hero's framing. Desktop: the watch sits right of the text column, and
 * the scroll timeline glides it to the centre. Phones: the text stacks at the
 * bottom, so the watch is centred between the nav and the top of the text.
 */
function paint(
  el: HTMLCanvasElement | null,
  frames: HTMLImageElement[],
  frame: number,
  intro: HTMLElement | null,
) {
  if (!el) return;
  const phone = el.clientWidth < 768; // same breakpoint as the layout
  if (phone) {
    const top = 72;
    const bottom = intro ? intro.offsetTop + 8 : el.clientHeight * 0.55;
    paintFrame(el, frames, frame, {
      box: WATCH,
      width: 0.94,
      height: 0.92,
      area: { top, bottom },
    });
  } else {
    paintFrame(el, frames, frame, {
      box: WATCH,
      width: 0.52,
      height: 0.7,
      centerX: HERO_X,
    });
  }
}
