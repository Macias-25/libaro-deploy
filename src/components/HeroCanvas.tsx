"use client";

import { useEffect, useRef } from "react";

export default function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = canvas.getContext("2d");
    if (!ctx || reduced) return;

    let w = 0, h = 0, raf = 0, running = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // partículas de polvo + destellos
    const N = 46;
    const parts = Array.from({ length: N }, () => ({
      x: Math.random(), y: Math.random(),
      r: Math.random() * 1.8 + 0.6,
      vx: (Math.random() - 0.5) * 0.00022,
      vy: -(Math.random() * 0.00035 + 0.00008),
      a: Math.random() * 0.5 + 0.15,
      tw: Math.random() * Math.PI * 2,
      sparkle: Math.random() > 0.82,
    }));

    const io = new IntersectionObserver(
      (es) => { running = es[0].isIntersecting; if (running) loop(); },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    let t = 0;
    function loop() {
      if (!running || !ctx) return;
      t += 0.008;
      ctx.clearRect(0, 0, w, h);

      // luz que respira (halo cálido)
      const breath = 0.5 + 0.5 * Math.sin(t * 0.9);
      const g = ctx.createRadialGradient(w * 0.72, h * 0.3, 0, w * 0.72, h * 0.3, w * 0.5);
      g.addColorStop(0, `rgba(230,190,140,${0.05 + breath * 0.06})`);
      g.addColorStop(1, "rgba(230,190,140,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // polvo y destellos
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.tw += 0.03;
        if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        if (p.x < -0.02) p.x = 1.02;
        if (p.x > 1.02) p.x = -0.02;
        const alpha = p.a * (0.55 + 0.45 * Math.sin(p.tw));
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.sparkle ? p.r * 1.6 : p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.sparkle
          ? `rgba(255,224,178,${alpha})`
          : `rgba(242,232,213,${alpha * 0.7})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    }
    loop();

    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", resize); };
  }, []);

  return <canvas ref={ref} className="hero-canvas" aria-hidden="true" />;
}
