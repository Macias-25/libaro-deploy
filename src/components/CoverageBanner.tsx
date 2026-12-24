import { waLink, type SettingsMap } from "./shared";

export default function CoverageBanner({ s }: { s: SettingsMap }) {
  const heading = s.coverageHeading || "De Cartagena a Turbaco, tu mueble se queda en casa";
  const text =
    s.coverageText ||
    "Nosotros llegamos con el taller, las telas y las ganas de renovarlo.";
  const wa = s.waNumber || "";
  const consulta = wa
    ? waLink(wa, "Hola LÍBARO, estoy en Cartagena/Turbaco y quiero consultar el servicio en mi zona.")
    : "#contacto";

  return (
    <section className="coverage-banner" id="cobertura" aria-label="Zonas de cobertura">
      <div className="container coverage-inner">
        <div className="coverage-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.8" />
          </svg>
        </div>
        <div className="coverage-copy">
          <p className="coverage-kicker">Llegamos a ti</p>
          <h2 className="serif coverage-heading">{heading}</h2>
          <p className="coverage-text">{text}</p>
        </div>
        <div className="coverage-side">
          <div className="coverage-tags">
            <span>Cartagena</span>
            <span>Turbaco</span>
          </div>
          <a
            className="coverage-link"
            href={consulta}
            target={wa ? "_blank" : undefined}
            rel={wa ? "noopener noreferrer" : undefined}
          >
            Consulta tu zona →
          </a>
        </div>
      </div>
    </section>
  );
}
