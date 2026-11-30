import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { setupCanvas } from '../lib/canvasKit';

/**
 * Redraw a fixed-size Canvas whenever the learner-controlled state changes.
 * HiDPI setup is delegated to setupCanvas; the `is-ready` class is added after
 * the first successful frame so the widget fades in instead of popping.
 * `deps` must list every value the draw function reads.
 */
export function useStaticScene(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
  deps: ReadonlyArray<unknown>
): RefObject<HTMLCanvasElement> {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D;
    try {
      ctx = setupCanvas(canvas, width, height);
    } catch {
      return;
    }
    drawRef.current(ctx);
    if (!canvas.classList.contains('is-ready')) canvas.classList.add('is-ready');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height, ...deps]);

  return canvasRef;
}
