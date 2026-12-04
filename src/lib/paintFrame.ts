import { nearestReady } from "./useFrameSequence";

/** Where the subject sits inside the clip, as fractions of the frame. */
export type Box = { x: number; y: number; w: number; h: number };

export type PaintOptions = {
  box: Box;
  /** Share of the available width / height the subject may take. */
  width: number;
  height: number;
  /**
   * Vertical band (CSS px from the canvas top) to centre the subject in.
   * Defaults to the whole canvas.
   */
  area?: { top: number; bottom: number };
  /** Horizontal centre as a share of the canvas width. Defaults to 0.5. */
  centerX?: number;
};

/**
 * Draws frame `frame` (or the nearest loaded one before it), scaled so the
 * subject, not the whole 16:9 clip, fits, and fades the clip's edges so no
 * rectangle shows against the page. Never scales past "cover".
 */
export function paintFrame(
  el: HTMLCanvasElement | null,
  frames: HTMLImageElement[],
  frame: number,
  opts: PaintOptions,
) {
  const img = nearestReady(frames, Math.round(frame));
  const ctx = el?.getContext("2d");
  if (!el || !img || !ctx) return;

  const cw = el.width;
  const ch = el.height;
  const ratio = el.clientHeight ? ch / el.clientHeight : 1;
  const top = (opts.area?.top ?? 0) * ratio;
  const bottom = (opts.area?.bottom ?? el.clientHeight) * ratio;
  const bandH = Math.max(bottom - top, ch * 0.2);

  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const { box } = opts;

  const cover = Math.max(cw / iw, ch / ih);
  const fitW = (cw * opts.width) / (iw * box.w);
  const fitH = (bandH * opts.height) / (ih * box.h);
  const s = Math.min(cover, fitW, fitH);

  const dw = iw * s;
  const dh = ih * s;
  const dx = cw * (opts.centerX ?? 0.5) - (box.x + box.w / 2) * dw;
  const dy = top + bandH / 2 - (box.y + box.h / 2) * dh;

  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(img, dx, dy, dw, dh);
  featherEdges(ctx, dx, dy, dw, dh);
}

/** Keeps a canvas's pixel size in step with its CSS size (capped at 2x). */
export function fitCanvas(el: HTMLCanvasElement, onResize: () => void) {
  const fit = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    el.width = Math.round(el.clientWidth * dpr);
    el.height = Math.round(el.clientHeight * dpr);
    onResize();
  };
  const observer = new ResizeObserver(fit);
  observer.observe(el);
  return () => observer.disconnect();
}

function featherEdges(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const fx = w * 0.06;
  const fy = h * 0.06;
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  const edges: [number, number, number, number, number, number, number, number][] = [
    [x, y, x + fx, y, x, y, fx, h],
    [x + w, y, x + w - fx, y, x + w - fx, y, fx, h],
    [x, y, x, y + fy, x, y, w, fy],
    [x, y + h, x, y + h - fy, x, y + h - fy, w, fy],
  ];
  for (const [x0, y0, x1, y1, rx, ry, rw, rh] of edges) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(rx, ry, rw, rh);
  }
  ctx.restore();
}
