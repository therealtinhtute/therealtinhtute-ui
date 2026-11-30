'use client';

import { useEffect, useRef, type ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** Original Canvas 2D studies, not redistributed third-party artwork or shaders. */
export const BACKGROUND_VARIANTS = [
  'dither-wave',
  'silk',
  'grain-glow',
  'embers',
  'dappled-light',
  'aurora',
  'eclipse',
  'night-sky',
  'dither-field',
  'halftone-drift',
  'contours',
  'wind',
  'dot-ripple',
  'horizon-grid',
  'ridgelines',
  'constellation',
  'grid-beams',
] as const;

export type BackgroundVariant = (typeof BACKGROUND_VARIANTS)[number];

export interface BackgroundProps extends ComponentProps<'div'> {
  variant?: BackgroundVariant;
  /** Animation stops offscreen, in hidden tabs, and for reduced motion. */
  animated?: boolean;
}

const noise = (n: number) => {
  const value = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};

function paint(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  variant: BackgroundVariant,
  ink: string,
  base: string,
) {
  ctx.globalAlpha = 1;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = 1;
  const dot = (x: number, y: number, r: number, alpha = 1) => {
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
    ctx.fill();
  };
  const glow = (x: number, y: number, radius: number, color: string) => {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  };

  if (
    variant === 'silk' ||
    variant === 'aurora' ||
    variant === 'grain-glow' ||
    variant === 'dappled-light'
  ) {
    const forest = variant === 'dappled-light';
    ctx.fillStyle = forest ? '#10251c' : '#090f20';
    ctx.fillRect(0, 0, w, h);
    if (variant === 'silk' || variant === 'aurora') {
      for (let band = 0; band < 7; band++) {
        ctx.beginPath();
        for (let x = 0; x <= w + 8; x += 8) {
          const y =
            h * (0.16 + band * 0.13) +
            Math.sin((x / w) * 4.5 + band * 0.65 + t * 0.3) * h * 0.18 +
            Math.cos((x / w) * 8 - t * 0.12) * h * 0.06;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        const gradient = ctx.createLinearGradient(0, (h * band) / 8, w, h);
        gradient.addColorStop(0, variant === 'silk' ? '#244857' : '#047857');
        gradient.addColorStop(0.5, variant === 'silk' ? '#83a4af' : '#22d3ee');
        gradient.addColorStop(1, '#172033');
        ctx.globalAlpha = 0.25 + band * 0.045;
        ctx.fillStyle = gradient;
        ctx.fill();
      }
    } else {
      for (let i = 0; i < 12; i++) {
        const x = (noise(i) + Math.sin(t * 0.12 + i) * 0.1) * w;
        const y = (noise(i + 40) + Math.cos(t * 0.1 + i) * 0.12) * h;
        glow(
          x,
          y,
          Math.max(w, h) * (forest ? 0.18 : 0.45),
          forest ? '#a4c87970' : ['#155e7588', '#5b3a8270', '#be735f55'][i % 3],
        );
      }
    }
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 900; i++)
      dot(noise(i * 3) * w, noise(i * 3 + 1) * h, 0.55, noise(i + 8) * 0.08);
    return;
  }

  if (variant === 'eclipse' || variant === 'night-sky' || variant === 'embers') {
    ctx.fillStyle = '#070d19';
    ctx.fillRect(0, 0, w, h);
    if (variant === 'eclipse') {
      glow(w * 0.5, h * 1.12, h * 1.2, '#0e7490');
      glow(w * 0.5 + Math.sin(t * 0.2) * w * 0.08, h * 0.78, h * 0.5, '#a5f3fc');
      ctx.fillStyle = '#070d19';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 1.6, w * 0.85, h, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (variant === 'night-sky') glow(w * 0.7, h * 0.3, w * 0.7, '#1e3a5f70');
    if (variant === 'embers') glow(w * 0.5, h * 1.2, Math.max(w, h) * 0.8, '#c2410c');
    ctx.fillStyle = variant === 'embers' ? '#fdba74' : '#e0f2fe';
    for (let i = 0; i < 110; i++) {
      const speed = 0.015 + noise(i + 7) * 0.04;
      const x = (noise(i) * w + Math.sin(t * speed + i) * 8 + w) % w;
      const y = variant === 'embers' ? h - ((noise(i + 5) + t * speed) % 1) * h : noise(i + 5) * h;
      dot(x, y, 0.4 + noise(i + 8) * 1.3, 0.25 + (Math.sin(t * 0.5 + i) + 1) * 0.25);
    }
    return;
  }

  if (['dither-wave', 'dither-field', 'halftone-drift', 'dot-ripple'].includes(variant)) {
    for (let y = 6; y < h; y += 10)
      for (let x = 6; x < w; x += 10) {
        const wave = Math.sin(x / 80 + t * 0.45) * Math.cos(y / 65 - t * 0.3);
        const ripple =
          Math.sin(Math.hypot(x - w * 0.35, y - h * 0.45) / 22 - t) +
          Math.sin(Math.hypot(x - w * 0.7, y - h * 0.6) / 30 - t * 0.7);
        const strength = variant === 'dot-ripple' ? (ripple + 2) / 4 : (wave + 1) / 2;
        if (variant === 'dither-field' || variant === 'dither-wave') {
          const envelope =
            variant === 'dither-wave'
              ? Math.exp(-Math.pow((y / h - 0.5 - Math.sin((x / w) * 5 + t * 0.3) * 0.16) * 5, 2))
              : 1;
          ctx.globalAlpha = strength * envelope * 0.6;
          ctx.fillRect(x, y, 3 + strength * 3, 3 + strength * 3);
        } else dot(x, y, 0.5 + strength * 2.6, 0.12 + strength * 0.5);
      }
    return;
  }

  if (variant === 'horizon-grid' || variant === 'grid-beams') {
    ctx.globalAlpha = 0.2;
    if (variant === 'horizon-grid') {
      const horizon = h * 0.3;
      for (let i = -12; i <= 12; i++) {
        ctx.beginPath();
        ctx.moveTo(w / 2 + i * 8, horizon);
        ctx.lineTo(w / 2 + (i * w) / 6, h);
        ctx.stroke();
      }
      for (let i = 0; i < 14; i++) {
        const depth = ((i + t * 0.45) % 14) / 14;
        const y = horizon + depth * depth * (h - horizon);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    } else {
      for (let x = 0; x < w; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const x = Math.floor((noise(i) * w) / 32) * 32;
        const y = ((t * 35 + noise(i + 5) * h) % (h + 60)) - 60;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 50);
        ctx.stroke();
      }
    }
    return;
  }

  if (variant === 'constellation') {
    const points = Array.from({ length: 42 }, (_, i) => ({
      x: (noise(i) * w + Math.sin(t * 0.12 + i) * 22 + w) % w,
      y: (noise(i + 80) * h + Math.cos(t * 0.1 + i) * 22 + h) % h,
    }));
    points.forEach((p, i) => {
      dot(p.x, p.y, 1.8, 0.65);
      points.slice(i + 1).forEach((q) => {
        const distance = Math.hypot(p.x - q.x, p.y - q.y);
        if (distance > 100) return;
        ctx.globalAlpha = (1 - distance / 100) * 0.25;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      });
    });
    return;
  }

  // Topographic contours, wind streams and occluding mountain ridges.
  for (let row = 0; row < 35; row++) {
    ctx.beginPath();
    for (let x = -8; x <= w + 8; x += 6) {
      const u = x / w;
      const ridge = Math.sin(u * 10 + t * 0.18 + row * 0.16) * Math.sin(u * 4 + row * 0.12);
      const y =
        variant === 'wind'
          ? (row * h) / 30 + Math.sin(u * 6 + row * 0.15 + t * 0.4) * 24
          : (row * h) / 27 - ridge * (variant === 'contours' ? 28 : 65) * Math.sin(u * Math.PI);
      if (x === -8) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    if (variant === 'ridgelines') {
      ctx.lineTo(w + 8, h + 8);
      ctx.lineTo(-8, h + 8);
      ctx.closePath();
      ctx.globalAlpha = 1;
      ctx.fillStyle = base;
      ctx.fill();
    }
    ctx.globalAlpha = variant === 'wind' ? 0.12 + (Math.sin(row + t) + 1) * 0.12 : 0.3;
    ctx.stroke();
  }
}

/** Decorative, responsive background. Keep meaningful content in children. */
export function Background({
  variant = 'dither-wave',
  animated = true,
  className,
  children,
  ...props
}: BackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext('2d', { alpha: false });
    if (!canvas || !host || !ctx) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let visible = false;
    let width = 0;
    let height = 0;
    let ink = '';
    let base = '';
    let elapsed = 0;
    let previous = 0;
    const draw = () => {
      if (width && height) paint(ctx, width, height, elapsed, variant, ink, base);
    };
    const tick = (now: number) => {
      if (now - previous >= 1000 / 30) {
        elapsed += previous ? Math.min((now - previous) / 1000, 0.1) : 0;
        previous = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      if (media.matches) elapsed = 0;
      draw();
      if (animated && !media.matches && visible && !document.hidden)
        frame = requestAnimationFrame(tick);
    };
    const resize = () => {
      width = host.clientWidth;
      height = host.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const style = getComputedStyle(host);
      ink = style.color;
      base = style.backgroundColor;
      // The host has an opaque token background unless explicitly overridden.
      if (base === 'rgba(0, 0, 0, 0)') base = '#ffffff';
      sync();
    };
    const size = new ResizeObserver(resize);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const theme = new MutationObserver(resize);
    size.observe(host);
    intersection.observe(host);
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-mode', 'style'],
    });
    media.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    resize();
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      intersection.disconnect();
      theme.disconnect();
      media.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [variant, animated]);

  return (
    <div
      {...props}
      data-background={variant}
      className={cn(
        'relative isolate min-h-64 overflow-hidden rounded-xl bg-kumo-canvas text-kumo-brand',
        className,
      )}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      />
      {children && <div className="relative z-10 text-kumo-default">{children}</div>}
    </div>
  );
}
