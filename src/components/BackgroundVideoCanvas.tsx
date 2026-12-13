import { useEffect, useRef } from 'react';

interface BackgroundVideoCanvasProps {
  reducedMotion: boolean;
}

export function BackgroundVideoCanvas({ reducedMotion }: BackgroundVideoCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    interface StreamNode {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      alpha: number;
    }

    const nodes: StreamNode[] = Array.from({ length: 34 }, (_, idx) => ({
      x: (idx * 97) % 1400,
      y: (idx * 61) % 800,
      vx: (idx % 2 === 0 ? 1 : -1) * (0.22 + (idx % 5) * 0.08),
      vy: idx % 3 === 0 ? 0.14 : -0.14,
      radius: 1.4 + (idx % 3) * 0.8,
      alpha: 0.25 + (idx % 4) * 0.12,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let tick = 0;

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      for (let w = 0; w < 3; w++) {
        ctx.beginPath();
        const baseY = height * (0.28 + w * 0.22);
        for (let x = 0; x <= width; x += 24) {
          const wave =
            Math.sin(x * 0.004 + tick * 0.014 + w * 1.4) * 26 +
            Math.cos(x * 0.009 - tick * 0.01 + w) * 12;
          const y = baseY + wave;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle =
          w === 1 ? 'rgba(59, 130, 246, 0.25)' : 'rgba(148, 163, 184, 0.14)';
        ctx.lineWidth = w === 1 ? 1.6 : 1;
        ctx.stroke();
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!reducedMotion) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < -20) n.x = width + 20;
          if (n.x > width + 20) n.x = -20;
          if (n.y < -20) n.y = height + 20;
          if (n.y > height + 20) n.y = -20;
        }

        const nx = n.x % Math.max(width, 1);
        const ny = n.y % Math.max(height, 1);

        ctx.beginPath();
        ctx.arc(nx, ny, n.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(147, 197, 253, ${n.alpha})`;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const mx = m.x % Math.max(width, 1);
          const my = m.y % Math.max(height, 1);
          const dx = nx - mx;
          const dy = ny - my;
          const dist = Math.hypot(dx, dy);
          if (dist < 145) {
            ctx.beginPath();
            ctx.moveTo(nx, ny);
            ctx.lineTo(mx, my);
            ctx.strokeStyle = `rgba(96, 165, 250, ${0.15 * (1 - dist / 145)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      if (!reducedMotion) {
        tick += 1;
        animId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.removeEventListener('resize', resize);
      if (animId) window.cancelAnimationFrame(animId);
    };
  }, [reducedMotion]);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-br from-slate-950 via-[#0B1426] to-slate-950"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
