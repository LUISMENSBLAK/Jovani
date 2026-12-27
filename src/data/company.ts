export type Lang = "es" | "en";
export type Copy = Record<Lang, string>;
export const bi = (es: string, en: string): Copy => ({ es, en });
const contactEmail = (import.meta.env?.PUBLIC_CONTACT_EMAIL ?? "luistoscano15@icloud.com").trim();
export const company = {
  name: "Grupo HAR",
  logo: "/identidad/grupo-har-marcas.jpg",
  favicon: "/identidad/icono-har.svg",
  presentation: "/identidad/grupo-har-presentacion.jpg",
  tagline: bi("México a tu medida", "Mexico, tailored to you"),
  colors: {
    forest: "#263617",
    "forest-deep": "#18250f",
    "forest-light": "#3e5324",
    paper: "#f8f8ef",
    ink: "#22281b",
    gold: "#e5b924",
    terra: "#52681f",
    muted: "#50594a",
    border: "#d9decf",
    "control-border": "#77816c",
    surface: "#fffefa",
    "surface-soft": "#edf0e3",
    "gold-soft": "#f4ecd0",
    "gold-hover": "#efcc4d",
    "focus-ring": "#647e2d",
  },
  languages: ["es", "en"] as Lang[],
  mode: "demo",
  corporateName: "",
  address: "",
  legalApproved: false,
  whatsapp: "",
  phone: "",
  mailboxes: {
    info: /^[^\s@?&#/]+@[^\s@?&#/]+\.[^\s@?&#/]+$/.test(contactEmail) ? contactEmail : "",
    reservas: "",
    eventos: "",
    tours: "",
    ventas: "",
    administracion: "",
    concierge: "",
  },
  socials: { Instagram: "", Facebook: "", TikTok: "", LinkedIn: "" },
};
export interface Testimonial {
  name: string;
  quote: Copy;
  service: string;
  destination: string;
  date: string;
  photo?: string;
  authorized: boolean;
}
export interface Venue {
  name: string;
  destination: string;
  description: Copy;
  photo: string;
  authorized: boolean;
}
export const testimonials: Testimonial[] = [];
export const venues: Venue[] = [];
export const editorialProfile: {
  mission?: Copy;
  vision?: Copy;
  values: Copy[];
  team: { name: string; role: Copy; authorized: boolean }[];
} = { values: [], team: [] };
