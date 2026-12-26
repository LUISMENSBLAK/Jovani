import { bi, type Lang } from "./company";
import { services, destinations, experiences } from "./catalog";
import { states } from "./states";
export const mainPages = [
  {
    id: "",
    title: bi(
      "Viajes privados y eventos en México",
      "Private travel and events in Mexico",
    ),
    desc: bi(
      "Descubre México con experiencias a medida, desde recorridos privados hasta eventos, gastronomía y transportación.",
      "Explore Mexico through tailored experiences, from private tours to events, dining and transportation.",
    ),
  },
  {
    id: "destinos",
    title: bi("Destinos de México", "Destinations in Mexico"),
    desc: bi(
      "De las costas del Pacífico a las ciudades del altiplano. Encuentra el escenario para tu próximo viaje.",
      "From the Pacific coast to the highland cities, find the setting for your next journey.",
    ),
  },
  {
    id: "estados",
    title: bi("Catálogo por estado", "Explore by state"),
    desc: bi(
      "Explora actividades, reuniones y logística en las 32 entidades de México.",
      "Explore activities, meetings and logistics in Mexico’s 32 federal entities.",
    ),
  },
  {
    id: "empresas",
    title: bi("Viajes y eventos para empresas", "Corporate travel and events"),
    desc: bi(
      "Coordina congresos, viajes de incentivo, retiros y encuentros de marca con una sola solicitud.",
      "Plan congresses, incentive trips, retreats and brand events in one brief.",
    ),
  },
  {
    id: "servicios",
    title: bi("Nuestra colección", "Our collection"),
    desc: bi(
      "Desde el traslado de llegada hasta la cena de despedida, elige los servicios que acompañarán tu estancia.",
      "From your arrival transfer to a farewell dinner, choose the services that will shape your stay.",
    ),
  },
  {
    id: "nosotros",
    title: bi("Nuestra filosofía", "Our philosophy"),
    desc: bi(
      "Un buen itinerario comienza con una conversación. El destino, las personas y el motivo del viaje guían cada decisión.",
      "A good itinerary starts with a conversation. The place, the people and the purpose of the trip guide every decision.",
    ),
  },
  {
    id: "galeria",
    title: bi("Galería de México", "Mexico in photographs"),
    desc: bi(
      "Una mirada al paisaje, la arquitectura y la mesa. Fotografías de referencia para imaginar tu viaje.",
      "A look at landscapes, architecture and the table. Reference photography to inspire your trip.",
    ),
  },
  {
    id: "disena",
    title: bi("Diseña tu experiencia", "Design your experience"),
    desc: bi(
      "Cuéntanos qué tienes en mente y prepara una solicitud personalizada.",
      "Tell us what you have in mind and prepare your personal enquiry.",
    ),
  },
  {
    id: "contacto",
    title: bi("Hablemos de tu viaje", "Let’s talk about your trip"),
    desc: bi(
      "Comparte tu idea de viaje o los detalles de tu evento en el configurador.",
      "Share your travel ideas or event details in the experience planner.",
    ),
  },
  {
    id: "legal",
    title: bi("Información legal y créditos", "Legal information and credits"),
    desc: bi(
      "Información sobre esta propuesta, el uso de datos y los recursos visuales.",
      "Information about this proposal, data use and visual credits.",
    ),
  },
  {
    id: "testimonios",
    title: bi("Testimonios", "Guest stories"),
    desc: bi(
      "Espacio reservado para opiniones autorizadas de clientes.",
      "A space for authorised guest feedback.",
    ),
  },
];
export const pages = [
  ...mainPages,
  ...states.map((state) => ({
    id: "estados/" + state.id,
    title: bi(
      "Experiencias y servicios en " + state.name.es,
      "Experiences and services in " + state.name.en,
    ),
    desc: state.introduction,
  })),
  ...services.map((s) => ({ id: s.id, title: s.name, desc: s.desc })),
  ...destinations
    .filter((d) => d.active)
    .map((d) => ({
      id: "destinos/" + d.id,
      title: bi(d.name, d.id === "ciudad-de-mexico" ? "Mexico City" : d.name),
      desc: d.desc,
    })),
  ...experiences
    .filter((e) => destinations.some((d) => d.active && d.id === e.destination))
    .map((e) => ({ id: "experiencias/" + e.id, title: e.name, desc: e.desc })),
];
export const enSlug: Record<string, string> = {
  servicios: "services",
  estados: "states",
  empresas: "corporate",
  destinos: "destinations",
  nosotros: "about",
  galeria: "gallery",
  disena: "plan",
  contacto: "contact",
  legal: "legal",
  testimonios: "guest-stories",
  experiencias: "experiences",
  eventos: "events",
  gastronomia: "dining",
  transportacion: "transfers",
  entretenimiento: "entertainment",
  privadas: "private-escapes",
  "a-medida": "tailored-services",
};
export function path(lang: Lang, id = "") {
  return (
    (lang === "en" ? "/en" : "") +
    "/" +
    (id
      ? (lang === "en"
          ? id.startsWith("estados/")
            ? "states/" + id.slice(8)
            : id
                .split("/")
                .map((x) => enSlug[x] ?? x)
                .join("/")
          : id) + "/"
      : "")
  );
}
export function local(lang: Lang) {
  return (es: string, en: string) => (lang === "es" ? es : en);
}
