"use client";

import { useEffect, useRef, useState } from "react";
import HeroCanvas from "./HeroCanvas";

export type SettingsMap = Record<string, string>;

export default function Hero({ s }: { s: SettingsMap }) {
  const [gone, setGone] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const onScroll = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const p = Math.min(y / (vh * 0.9), 1);
      setGone(p > 0.9);
      if (contentRef.current) {
        contentRef.current.style.opacity = String(1 - p);
        contentRef.current.style.transform = `translateY(${p * 60}px)`;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const img = s.heroImage?.trim() ? s.heroImage : "";

  return (
    <header className="hero" id="inicio">
      <div className="hero-bg">
        {/* imagen real (no background-image): los navegadores móviles no la
            descartan al hacer scroll, a diferencia de los fondos CSS grandes */}
        {img && (
          <img
            className="hero-bg-img"
            src={img}
            alt=""
            fetchPriority="high"
            decoding="async"
          />
        )}
      </div>
      <HeroCanvas />
      <div className="hero-content" ref={contentRef} style={{ opacity: gone ? 0 : undefined }}>
        <div className="container">
          <div className="hero-kickers hero-in">
            <span>{s.heroKickerLeft}</span>
            <span>{s.heroKickerRight}</span>
          </div>
          <h1 className="hero-title hero-in d1">{s.heroTitle}</h1>
          <p className="hero-sub hero-in d2">{s.heroSubtitle}</p>
          <div className="hero-buttons hero-in d3">
            <a className="btn btn-cream" href="#catalogo">{s.heroBtn1}</a>
            <a className="btn btn-outline" href="#personaliza">{s.heroBtn2}</a>
          </div>
        </div>
      </div>
    </header>
  );
}
