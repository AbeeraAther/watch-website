"use client";

import { useEffect, useRef } from "react";
import { fitCanvas, paintFrame, type PaintOptions } from "./paintFrame";
import { prioritise, useFrameSequence } from "./useFrameSequence";

/**
 * Canvas + frame sequence for a scroll-scrubbed clip. Returns the canvas ref
 * and `seek(frame)`, which moves the playhead and redraws. `options` is read
 * on every draw, so it can depend on the canvas size. `order` is the section's
 * place on the page, which sets when its frames download.
 */
export function useScrubCanvas(
  name: string,
  count: number,
  options: (el: HTMLCanvasElement) => PaintOptions,
  order: number,
) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const playhead = useRef({ frame: 0 });
  const optionsRef = useRef(options);
  const { frames, loaded } = useFrameSequence(name, count, order);

  useEffect(() => {
    optionsRef.current = options;
  });

  const drawRef = useRef(() => {});
  useEffect(() => {
    drawRef.current = () => {
      const el = canvas.current;
      if (el) paintFrame(el, frames.current, playhead.current.frame, optionsRef.current(el));
    };
  }, [frames]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    return fitCanvas(el, () => drawRef.current());
  }, []);

  // When the visitor gets within about a screen and a half, these frames go first.
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          prioritise(name);
          observer.disconnect();
        }
      },
      { rootMargin: "150% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [name]);

  useEffect(() => {
    drawRef.current();
  }, [loaded]);

  const seek = (frame: number) => {
    playhead.current.frame = frame;
    drawRef.current();
  };

  return { canvas, seek, loaded };
}
