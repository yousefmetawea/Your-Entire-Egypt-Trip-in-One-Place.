import { useCallback, useEffect, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { cn } from '../../lib/cn';

export type DrawTool = 'pen' | 'marker' | 'eraser';

interface Stroke {
  tool: DrawTool;
  color: string;
  points: Array<{ x: number; y: number }>;
}

interface DrawCanvasProps {
  active: boolean;
  tool: DrawTool;
  color: string;
  /** Change this number to wipe the page clean. */
  clearToken: number;
  className?: string;
}

const WIDTHS: Record<DrawTool, number> = { pen: 3, marker: 17, eraser: 26 };
const ALPHA: Record<DrawTool, number> = { pen: 1, marker: 0.32, eraser: 1 };

/**
 * A real drawing layer over the page: pen, marker and eraser, in the colours of
 * the toolbar. Strokes live in page coordinates, so scrolling keeps them glued
 * to the paper, and a resize redraws them instead of losing them.
 */
export function DrawCanvas({ active, tool, color, clearToken, className }: DrawCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokes = useRef<Stroke[]>([]);
  const drawing = useRef<Stroke | null>(null);
  const lastClear = useRef(clearToken);

  const paint = useCallback((stroke: Stroke) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || stroke.points.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.globalAlpha = ALPHA[stroke.tool];
    ctx.strokeStyle = stroke.tool === 'eraser' ? 'rgba(0,0,0,1)' : stroke.color;
    ctx.lineWidth = WIDTHS[stroke.tool];
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const [first, ...rest] = stroke.points;
    ctx.moveTo(first.x, first.y);
    rest.forEach((point) => ctx.lineTo(point.x, point.y));
    if (rest.length === 0) {
      ctx.lineTo(first.x + 0.1, first.y + 0.1);
    }
    ctx.stroke();
    ctx.restore();
  }, []);

  const redrawAll = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const ratio = window.devicePixelRatio || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    strokes.current.forEach(paint);
  }, [paint]);

  // keep the canvas the same size as the page, and redraw on resize
  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const fit = () => {
      const ratio = window.devicePixelRatio || 1;
      const width = host.clientWidth;
      const height = host.scrollHeight;
      if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        redrawAll();
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(host);
    window.addEventListener('resize', fit);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [redrawAll]);

  useEffect(() => {
    if (clearToken === lastClear.current) return;
    lastClear.current = clearToken;
    strokes.current = [];
    redrawAll();
  }, [clearToken, redrawAll]);

  const point = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('about-canvas', active && 'about-canvas--active', className)}
      onPointerDown={(event) => {
        if (!active) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        const stroke: Stroke = { tool, color, points: [point(event)] };
        drawing.current = stroke;
        strokes.current.push(stroke);
        paint(stroke);
      }}
      onPointerMove={(event) => {
        if (!active || !drawing.current) return;
        const next = point(event);
        const points = drawing.current.points;
        const previous = points[points.length - 1];
        if (Math.hypot(next.x - previous.x, next.y - previous.y) < 1.4) return;
        points.push(next);
        paint({ ...drawing.current, points: [previous, next] });
      }}
      onPointerUp={() => {
        drawing.current = null;
      }}
      onPointerCancel={() => {
        drawing.current = null;
      }}
      onPointerLeave={() => {
        drawing.current = null;
      }}
    />
  );
}
