"use client";

import { Reveal } from "./Reveal";
import { waLink, type SettingsMap } from "./shared";

export default function HomeService({ s }: { s: SettingsMap }) {
  const items = [
    ["Trabajo en tu casa", "Renovamos el mueble en el sitio, sin transportarlo."],
    ["Herramientas completas", "Llevamos todo lo necesario para el trabajo."],
    ["Telas a elección", "Elige tipo, color y textura de tela en persona."],
    ["Pintura", "Color y acabado conversados contigo."],
  ];
  return (
    <section className="section section-green" id="domicilio">
      <div className="container">
        <Reveal>
          <p className="kicker">{s.domTitle || "Servicio a domicilio"}</p>
          <h2 className="section-heading">{s.domHeading || "Tapicería a domicilio en Cartagena"}</h2>
          <p className="dom-intro">
            {s.domText ||
              "Trabajamos sobre tu mueble en tu casa: llevamos herramientas, telas y pintura y lo renovamos sin transportarlo."}
          </p>
        </Reveal>
        <div className="dom-grid">
          {items.map(([t, d], i) => (
            <Reveal key={t}>
              <div className="dom-item">
                <div className="dom-num">{i + 1}</div>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
        {s.waNumber ? (
          <Reveal>
            <div className="dom-cta">
              <a
                className="btn btn-cream"
                href={waLink(s.waNumber, "Hola LÍBARO, quiero preguntar por el servicio a domicilio.")}
                target="_blank"
                rel="noreferrer"
              >
                Consultar el servicio a domicilio por WhatsApp
              </a>
            </div>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
