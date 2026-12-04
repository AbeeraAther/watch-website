"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "./asset";

const HERO_READY = "aurum:hero-ready";

/** Called by the hero once its own frames are in, so later sections can start loading. */
export function announceHeroReady() {
  (window as unknown as { __aurumHeroReady?: boolean }).__aurumHeroReady = true;
  window.dispatchEvent(new Event(HERO_READY));
}

function whenHeroReady(start: () => void) {
  if ((window as unknown as { __aurumHeroReady?: boolean }).__aurumHeroReady) {
    start();
    return () => {};
  }
  window.addEventListener(HERO_READY, start, { once: true });
  return () => window.removeEventListener(HERO_READY, start);
}

/**
 * Loads a numbered WebP sequence from /frames/<name>/<size>/0001.webp.
 * Phones get the small set. Frames are returned through a ref so drawing
 * code can read them without re-rendering; `loaded` counts finished frames.
 * With `afterHero`, loading waits until the hero's frames are in, so the
 * first screen isn't competing for bandwidth.
 */
export function useFrameSequence(name: string, count: number, afterHero = false) {
  const frames = useRef<HTMLImageElement[]>([]);
  const [loaded, setLoaded] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let images: HTMLImageElement[] = [];

    const start = () => {
      const size = window.matchMedia("(max-width: 767px)").matches ? "sm" : "lg";
      let done = 0;
      images = Array.from({ length: count }, (_, i) => {
        const img = new Image();
        img.decoding = "async";
        const finish = () => {
          if (cancelled) return;
          done += 1;
          setLoaded(done);
        };
        img.onload = finish;
        img.onerror = finish; // a missing frame shouldn't hang anything
        img.src = asset(`/frames/${name}/${size}/${String(i + 1).padStart(4, "0")}.webp`);
        return img;
      });
      frames.current = images;
    };

    const stopWaiting = afterHero ? whenHeroReady(start) : (start(), () => {});

    return () => {
      cancelled = true;
      stopWaiting();
      images.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
    };
  }, [name, count, afterHero]);

  return { frames, loaded, progress: count ? loaded / count : 1 };
}

/** The nearest frame at or before `index` that has finished loading. */
export function nearestReady(frames: HTMLImageElement[], index: number) {
  for (let i = index; i >= 0; i--) {
    const img = frames[i];
    if (img?.complete && img.naturalWidth) return img;
  }
  // Nothing before it yet: use the first loaded frame after it.
  for (let i = index + 1; i < frames.length; i++) {
    const img = frames[i];
    if (img?.complete && img.naturalWidth) return img;
  }
  return null;
}
