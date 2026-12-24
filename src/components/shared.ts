export type SettingsMap = Record<string, string>;

export type ProductData = {
  id: number;
  name: string;
  description: string;
  modality: string;
  services: string;
  category: string;
  imageUrl: string | null;
  order: number;
  active: boolean;
};

export type ColorData = {
  id: number;
  name: string;
  family: string;
  tone: string;
  hex: string;
  order: number;
  active: boolean;
};

export type CategoryData = { id: number; name: string; order: number; active: boolean; modalities: string };
export type FaqData = { id: number; question: string; answer: string; order: number; active: boolean };
export type PageData = { slug: string; title: string; body: string; updatedAt: Date | string };

export type BeforeAfterData = {
  id: number;
  name: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  order: number;
  active: boolean;
};

export const SERVICES = [
  { key: "PINTURA", label: "Pintura" },
  { key: "TAPIZADO", label: "Tapizado" },
  { key: "PINTURA_Y_TAPIZADO", label: "Pintura y tapizado" },
];

export const MODALITIES = [
  { key: "RENOVACION", label: "Renovación" },
  { key: "FABRICADO", label: "Fabricado desde cero" },
];

/** Lista de modalidades de un producto/categoría ("RENOVACION,FABRICADO" -> [...]) */
export function modalityList(v: string | null | undefined): string[] {
  return String(v || "").split(",").map((x) => x.trim()).filter(Boolean);
}

/** ¿El producto/categoría pertenece a la modalidad dada? */
export function hasModality(v: string | null | undefined, m: string): boolean {
  return modalityList(v).includes(m);
}

/** Texto de modalidad para mostrar */
export function modalityLabel(v: string | null | undefined): string {
  const mods = modalityList(v);
  return mods.map((m) => MODALITIES.find((x) => x.key === m)?.label || m).join(" · ") || "Renovación";
}

export const TONES = ["Oscuros", "Claros", "Neutros"];

export const FINISHES = ["Mate", "Satinado", "Brillante", "Patinado envejecido", "Veteado natural"];
export const DETAILS = ["Sin detalles", "Dos tonos", "Filos en cobre", "Bordes resaltados"];

export function serviceLabel(product: ProductData): string {
  const mods = modalityList(product.modality);
  const hasR = mods.includes("RENOVACION");
  const hasF = mods.includes("FABRICADO");
  const svcs = product.services.split(",").map((s) => s.trim()).filter(Boolean);
  const svcLabel = svcs.length
    ? SERVICES.filter((s) => svcs.includes(s.key)).map((s) => s.label).join(" y ")
    : "";
  if (hasR && hasF) {
    return svcLabel ? `${svcLabel} · también fabricación` : "Renovación y fabricación";
  }
  if (hasF) return "Fabricado desde cero";
  if (svcLabel) return svcLabel;
  return "Renovación";
}

export function waLink(number: string, text: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function customizeProduct(name: string) {
  window.dispatchEvent(new CustomEvent("libaro:customize", { detail: { name } }));
  scrollToId("personaliza");
}

export function prefillContact(data: { mueble?: string; mensaje?: string }) {
  window.dispatchEvent(new CustomEvent("libaro:prefill", { detail: data }));
  scrollToId("contacto");
}
