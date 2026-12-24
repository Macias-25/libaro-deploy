"use client";

import { useEffect, useRef, useState } from "react";
import { Reveal } from "./Reveal";
import type { BeforeAfterData, SettingsMap } from "./shared";

function CompareCard({ item }: { item: BeforeAfterData }) {
  const [pos, setPos] = useState(50);
  const [broken, setBroken] = useState<"before" | "after" | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  function setFromClientX(clientX: number) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width <= 0) return;
    setPos(Math.max(2, Math.min(98, ((clientX - r.left) / r.width) * 100)));
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (broken) return;
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    setFromClientX(e.clientX);
  }
  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging.current) return;
    setFromClientX(e.clientX);
  }
  function onPointerUp() {
    dragging.current = false;
  }

  if (broken) {
    return (
      <div className="ba-card">
        <div className="ba-compare ba-compare-empty">
          <span>Imagen no disponible · {item.name}</span>
        </div>
        <div className="ba-card-body">
          <p className="ba-card-name">{item.name}</p>
          <p className="ba-card-hint">Antes y después</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ba-card">
      <div
        className="ba-compare"
        ref={ref}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        <img
          className="ba-img ba-img-after"
          src={item.afterImageUrl}
          alt={`${item.name} - después`}
          loading="lazy"
          draggable={false}
          onError={() => setBroken("after")}
        />
        <img
          className="ba-img ba-img-before"
          src={item.beforeImageUrl}
          alt={`${item.name} - antes`}
          loading="lazy"
          draggable={false}
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
          onError={() => setBroken("before")}
        />
        <div className="ba-handle" style={{ left: `${pos}%` }} aria-hidden="true">
          <span className="ba-handle-line" />
          <span className="ba-handle-knob">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M8 7l-4 5 4 5M16 7l4 5-4 5" />
            </svg>
          </span>
          <span className="ba-handle-line" />
        </div>
        <span className="ba-badge ba-badge-before">Antes</span>
        <span className="ba-badge ba-badge-after">Después</span>
      </div>
      <div className="ba-card-body">
        <p className="ba-card-name">{item.name}</p>
        <p className="ba-card-hint">Desliza para comparar</p>
      </div>
    </div>
  );
}

export default function BeforeAfter({ s, items }: { s: SettingsMap; items: BeforeAfterData[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const visible = items.filter((i) => i.beforeImageUrl && i.afterImageUrl);
  const count = visible.length;

  useEffect(() => {
    if (index >= count && count > 0) setIndex(0);
  }, [count, index]);

  // Solo avanza cuando la sección está a la vista (y el usuario no la está usando)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [count]);

  useEffect(() => {
    if (!inView || paused || count <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), 4500);
    return () => window.clearInterval(id);
  }, [inView, paused, count, index]);

  if (count === 0) return null;

  const go = (n: number) => setIndex((n + count) % count);

  return (
    <section className="section section-cream ba-section" id="antes-despues" ref={sectionRef}>
      <div className="container">
        <Reveal>
          <p className="kicker">{s.beforeAfterTitle || "Transformaciones reales"}</p>
          <h2 className="section-heading">{s.beforeAfterHeading || "Antes y después"}</h2>
          <p className="ba-intro">
            {s.beforeAfterText || "Así devolvemos la vida a tus muebles. Desliza cada foto para ver el cambio."}
          </p>
        </Reveal>

        <Reveal>
          <div
            className="ba-carousel"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            <div className="ba-viewport">
              <div className="ba-track" style={{ transform: `translateX(-${index * 100}%)` }}>
                {visible.map((item) => (
                  <div className="ba-slide" key={item.id}>
                    <CompareCard item={item} />
                  </div>
                ))}
              </div>
            </div>

            {count > 1 && (
              <div className="ba-controls">
                <button className="ba-nav" onClick={() => go(index - 1)} aria-label="Anterior">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M15 18l-6-6 6-6" /></svg>
                </button>
                <div className="ba-dots" aria-label="Progreso">
                  {visible.map((_, i) => (
                    <button
                      key={i}
                      className={`ba-dot ${i === index ? "on" : ""}`}
                      onClick={() => go(i)}
                      aria-label={`Ir al mueble ${i + 1}`}
                      aria-current={i === index ? "true" : undefined}
                    />
                  ))}
                </div>
                <button className="ba-nav" onClick={() => go(index + 1)} aria-label="Siguiente">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M9 6l6 6-6 6" /></svg>
                </button>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
