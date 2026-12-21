import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://libaro-muebles-eca9.zai-ai.site"),
  title: "LÍBARO · Tapicería y muebles a medida en Cartagena",
  description:
    "Tapicería, pintura y renovación de muebles a domicilio en Cartagena. Fabricación a medida: mecedoras, juegos de sala y comedor. Cotiza por WhatsApp.",
  keywords: [
    "tapicería Cartagena", "tapicería a domicilio", "renovación de muebles",
    "tapizado de muebles", "pintura de muebles", "muebles a medida",
    "mecedoras Cartagena", "restauración de muebles",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: "LÍBARO · Tapicería y muebles a medida en Cartagena",
    description:
      "Tapicería, pintura y renovación de muebles a domicilio en Cartagena. Cotiza por WhatsApp.",
    locale: "es_CO",
    type: "website",
    url: "/",
    siteName: "LÍBARO – Muebles & Tapicería",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700,900&display=swap"
          rel="stylesheet"
        />
        <link rel="icon" type="image/png" href="/img/favicon.png" />
        <link rel="apple-touch-icon" href="/img/favicon.png" />
      </head>
      <body>{children}</body>
    </html>
  );
}
