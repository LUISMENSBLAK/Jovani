export type Lang = "es" | "en";
export type Copy = Record<Lang, string>;
export const bi = (es: string, en: string): Copy => ({ es, en });
const contactEmail = (import.meta.env?.PUBLIC_CONTACT_EMAIL ?? "luistoscano15@icloud.com").trim();
export const company = {
  name: "MÉXICO SIGNATURE",
  logo: "/marca.svg",
  tagline: bi("México a tu medida", "Mexico, tailored to you"),
  colors: {
    forest: "#152532",
    paper: "#FAF9F6",
    gold: "#DAB782",
    ink: "#1A2934",
    terra: "#715322",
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
