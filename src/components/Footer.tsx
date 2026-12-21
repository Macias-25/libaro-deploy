"use client";

import Link from "next/link";
import type { SettingsMap } from "./Hero";
import { SocialLinks } from "./Social";

const LEGAL: [string, string][] = [
  ["Política de privacidad", "/legal/privacidad"],
  ["Términos y condiciones", "/legal/terminos"],
  ["Cambios, devoluciones y reembolsos", "/legal/cambios-devoluciones"],
  ["Política de garantías", "/legal/garantias"],
  ["Métodos de pago", "/legal/pagos"],
  ["Entregas, envíos e instalaciones", "/legal/entregas"],
  ["Preguntas frecuentes", "/legal/faq"],
];

export default function Footer({ s }: { s: SettingsMap }) {
  const year = new Date().getFullYear();
  const copy = (s.footerCopyright || "© {year} LÍBARO · Muebles y tapicería").replace("{year}", String(year));
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <a className="nav-logo" href="#inicio">
            <span className="mark">
              <img src={s.logoUrl?.trim() || "/img/logo.png"} alt="Logo LÍBARO" />
            </span>
            <span>
              <span className="word">{s.brand}</span>
              <span className="sub">{s.brandSub}</span>
            </span>
          </a>
          <a href="#inicio" style={{ color: "rgba(242,232,213,0.7)", fontSize: 14 }}>
            Volver arriba ↑
          </a>
        </div>
        <div className="footer-social">
          <span>Síguenos en nuestras redes</span>
          <SocialLinks className="footer-social-icons" />
        </div>
        <div className="footer-links">
          {LEGAL.map(([t, h]) => (
            <Link key={h} href={h}>{t}</Link>
          ))}
          <a href="https://www.sic.gov.co" target="_blank" rel="noopener noreferrer">
            Estatuto del Consumidor colombiano (SIC)
          </a>
        </div>
        <p className="footer-copy">{copy}</p>
        <p className="footer-copy" style={{ marginTop: 6 }}>{s.footerNote}</p>
      </div>
    </footer>
  );
}
