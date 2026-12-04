"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "./asset";

/*
 * One shared download queue for every frame sequence on the page.
 *
 * - Only a few requests run at once, so on a slow connection the frames the
 *   visitor needs next aren't competing with frames for sections far below.
 * - Sequences load one after another in page order (`order`). A section the
 *   visitor scrolls close to jumps the queue (`prioritise`).
 * - Inside a sequence, every 4th frame comes first, then every 2nd, then the
 *   rest. The animation works after the first pass and gets smoother as the
 *   others arrive.
 */

const CONCURRENCY = 6;
const COARSE_STEP = 4;

type Job = {
  name: string;
  order: number;
  queue: number[];
  next: number;
  images: HTMLImageElement[];
  srcFor: (i: number) => string;
  onFrame: (i: number) => void;
};

const jobs: Job[] = [];
let active = 0;

function pump() {
  while (active < CONCURRENCY) {
    const job = jobs
      .filter((j) => j.next < j.queue.length)
      .sort((a, b) => a.order - b.order)[0];
    if (!job) return;
    const i = job.queue[job.next++];
    const img = job.images[i];
    active += 1;
    const finish = () => {
      img.onload = img.onerror = null;
      active -= 1;
      job.onFrame(i);
      pump();
    };
    img.onload = finish;
    img.onerror = finish; // a missing frame shouldn't hang anything
    img.src = job.srcFor(i);
  }
}

/** Frame indices in download order, and how many of them make up the first pass. */
function downloadOrder(count: number) {
  const order: number[] = [];
  const seen = new Set<number>();
  const add = (i: number) => {
    if (i >= 0 && i < count && !seen.has(i)) {
      seen.add(i);
      order.push(i);
    }
  };
  for (let i = 0; i < count; i += COARSE_STEP) add(i);
  add(count - 1);
  const coarse = order.length;
  for (let i = 0; i < count; i += 2) add(i);
  for (let i = 0; i < count; i++) add(i);
  return { order, coarse };
}

/** Moves a sequence to the front of the queue, e.g. when its section is about to come on screen. */
export function prioritise(name: string) {
  let changed = false;
  for (const job of jobs) {
    if (job.name === name && job.order !== -1) {
      job.order = -1;
      changed = true;
    }
  }
  if (changed) pump();
}

/**
 * Loads a numbered WebP sequence from /frames/<name>/<size>/0001.webp.
 * Phones get the small set. Frames are returned through a ref so drawing
 * code can read them without re-rendering. `loaded` counts finished frames;
 * `coarseReady` turns true once the first pass (every 4th frame) is in,
 * which is enough to show the animation.
 */
export function useFrameSequence(name: string, count: number, order = 0) {
  const frames = useRef<HTMLImageElement[]>([]);
  const [loaded, setLoaded] = useState(0);
  const [coarseLoaded, setCoarseLoaded] = useState(0);
  const coarseTotal = downloadOrder(count).coarse;

  useEffect(() => {
    const size = window.matchMedia("(max-width: 767px)").matches ? "sm" : "lg";
    const { order: queue, coarse } = downloadOrder(count);
    const firstPass = new Set(queue.slice(0, coarse));
    let done = 0;
    let coarseDone = 0;

    const job: Job = {
      name,
      order,
      queue,
      next: 0,
      images: Array.from({ length: count }, () => {
        const img = new Image();
        img.decoding = "async";
        return img;
      }),
      srcFor: (i) => asset(`/frames/${name}/${size}/${String(i + 1).padStart(4, "0")}.webp`),
      onFrame: (i) => {
        if (!jobs.includes(job)) return;
        done += 1;
        setLoaded(done);
        if (firstPass.has(i)) {
          coarseDone += 1;
          setCoarseLoaded(coarseDone);
        }
      },
    };
    frames.current = job.images;
    jobs.push(job);
    pump();

    return () => {
      jobs.splice(jobs.indexOf(job), 1);
    };
  }, [name, count, order]);

  return {
    frames,
    loaded,
    coarseReady: coarseLoaded >= coarseTotal,
    progress: coarseTotal ? Math.min(1, coarseLoaded / coarseTotal) : 1,
  };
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
