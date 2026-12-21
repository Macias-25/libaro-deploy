import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSiteSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

// Renderiza el cuerpo línea por línea: «## Título» y párrafos (puede haber varias líneas por párrafo)
function renderBody(body: string) {
  if (!body) return null;
  const out: React.ReactNode[] = [];
  let para: string[] = [];
  const flush = (key: string) => {
    if (para.length) {
      out.push(<p key={key}>{para.join(" ")}</p>);
      para = [];
    }
  };
  body.split("\n").forEach((line, i) => {
    const t = line.trim();
    if (t.startsWith("## ")) {
      flush(`p${i}`);
      out.push(<h2 key={`h${i}`}>{t.slice(3)}</h2>);
    } else if (t === "") {
      flush(`p${i}`);
    } else {
      para.push(t);
    }
  });
  flush("pend");
  return out;
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [page, settings, faq] = await Promise.all([
    prisma.page.findUnique({ where: { slug } }),
    getSiteSettings(),
    prisma.faq.findMany({ where: { active: true }, orderBy: { order: "asc" } }),
  ]);
  if (!page) notFound();

  const legalLinks = [
    ["Política de privacidad", "/legal/privacidad"],
    ["Términos y condiciones", "/legal/terminos"],
    ["Cambios, devoluciones y reembolsos", "/legal/cambios-devoluciones"],
    ["Política de garantías", "/legal/garantias"],
    ["Métodos de pago", "/legal/pagos"],
    ["Entregas, envíos e instalaciones", "/legal/entregas"],
    ["Preguntas frecuentes", "/legal/faq"],
  ];

  return (
    <>
      <div className="legal-nav">
        <Link className="nav-logo" href="/">
          <span className="mark">L</span>
          <span>
            <span className="word">{settings.brand}</span>
            <span className="sub">{settings.brandSub}</span>
          </span>
        </Link>
        <Link href="/" style={{ color: "var(--crema)", fontSize: 14, textDecoration: "underline", textUnderlineOffset: 3 }}>
          Volver a LÍBARO
        </Link>
      </div>

      <main className="legal-page section-cream" style={{ background: "var(--crema-claro)", backgroundImage: "var(--paper-noise)", minHeight: "70vh" }}>
        <div className="container">
          <h1>{page.title}</h1>
          {slug !== "faq" && (
            <p className="legal-updated">Última actualización: {settings.lastUpdate}</p>
          )}

          {slug === "faq" ? (
            <div style={{ marginTop: 10 }}>
              {faq.map((f) => (
                <details className="faq-item" key={f.id}>
                  <summary>{f.question}</summary>
                  <p>{f.answer}</p>
                </details>
              ))}
              <div style={{ marginTop: 44 }}>
                <h2 className="serif" style={{ fontSize: 30, color: "var(--verde-oscuro)" }}>LÍBARO – Muebles &amp; Tapicería</h2>
                <p>{settings.footerNote}</p>
              </div>
            </div>
          ) : (
            <div className="legal-body">{renderBody(page.body)}</div>
          )}
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <Link className="nav-logo" href="/">
              <span className="mark">L</span>
              <span>
                <span className="word">{settings.brand}</span>
                <span className="sub">{settings.brandSub}</span>
              </span>
            </Link>
          </div>
          <div className="footer-links">
            {legalLinks.map(([t, h]) => (
              <Link key={h} href={h}>{t}</Link>
            ))}
            <a href="https://www.sic.gov.co" target="_blank" rel="noopener noreferrer">
              Estatuto del Consumidor colombiano (SIC)
            </a>
          </div>
          <p className="footer-copy">
            {(settings.footerCopyright || "© {year} LÍBARO · Muebles y tapicería").replace("{year}", String(new Date().getFullYear()))}
          </p>
        </div>
      </footer>
    </>
  );
}
