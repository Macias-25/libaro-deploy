"use client";

import { Reveal } from "./Reveal";
import type { SettingsMap } from "./Hero";

export default function Process({ s }: { s: SettingsMap }) {
  const steps = [
    ["Cuéntanos", "Elige en el sitio web o escríbenos por WhatsApp con una foto y las medidas del mueble."],
    ["Cotización", "Te enviamos el valor y el tiempo de entrega. Un anticipo reserva tu lugar."],
    ["Taller", "Lijamos, pintamos, tapizamos o construimos. Te mostramos el avance."],
    ["Entrega", "Llevamos tu mueble a casa. Pregunta por la garantía de mano de obra."],
  ];
  return (
    <section className="section section-cream" id="proceso">
      <div className="container">
        <Reveal>
          <p className="kicker">{s.processTitle}</p>
          <h2 className="section-heading">{s.processHeading}</h2>
        </Reveal>
        <div className="process-grid">
          {steps.map(([t, d], i) => (
            <Reveal key={t}>
              <div className="process-step">
                <div className="process-num">{i + 1}</div>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
