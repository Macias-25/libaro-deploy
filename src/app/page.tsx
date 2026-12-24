import { getSiteData } from "@/lib/data";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import CoverageBanner from "@/components/CoverageBanner";
import Catalog from "@/components/Catalog";
import BeforeAfter from "@/components/BeforeAfter";
import Customizer from "@/components/Customizer";
import Process from "@/components/Process";
import HomeService from "@/components/HomeService";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import { Marquee } from "@/components/Reveal";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { settings, products, categories, colors, beforeAfters } = await getSiteData();
  const marquee = categories.map((c) => c.name);

  const ld = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "LÍBARO – Muebles & Tapicería",
    description: "Tapicería, pintura y renovación de muebles a domicilio en Cartagena. Fabricación a medida. Cotiza por WhatsApp.",
    url: "https://libaro-muebles-eca9.zai-ai.site",
    telephone: settings.whatsappDisplay,
    email: settings.email,
    areaServed: ["Cartagena", "Turbaco"],
    address: { "@type": "PostalAddress", addressLocality: "Cartagena", addressCountry: "CO" },
    openingHoursSpecification: [
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "18:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Saturday"], opens: "08:00", closes: "12:00" },
    ],
    makesOffer: [
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Fabricación de muebles a medida" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Restauración y pintura de muebles" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Tapicería y renovación" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Servicio a domicilio de tapicería y renovación de muebles en Cartagena" } },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Nav s={settings} />
      <Hero s={settings} />
      <Marquee items={marquee} />
      <Catalog s={settings} products={products} categories={categories} />
      <BeforeAfter s={settings} items={beforeAfters} />
      <Customizer s={settings} products={products} colors={colors} />
      <Process s={settings} />
      <CoverageBanner s={settings} />
      <HomeService s={settings} />
      <Contact s={settings} products={products} categories={categories} />
      <Footer s={settings} />
    </>
  );
}
