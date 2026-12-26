import { bi, type Copy } from "./company";
export interface Service {
  id: string;
  name: Copy;
  short: Copy;
  photo: string;
  desc: Copy;
  items: Copy[];
}
const service = (
  id: string,
  name: Copy,
  short: Copy,
  photo: string,
  desc: Copy,
  items: Copy[],
): Service => ({ id, name, short, photo, desc, items });
export const services = [
  service(
    "experiencias",
    bi("Experiencias turísticas", "Travel experiences"),
    bi("Experiencias", "Experiences"),
    "ruins",
    bi(
      "Recorre una ciudad con guía privado, navega por el mar de Cortés o dedica la mañana a un cenote. El recorrido parte de lo que despierta tu curiosidad.",
      "Explore a city with a private guide, sail the Sea of Cortez or spend a morning at a cenote. Start with whatever stirs your curiosity.",
    ),
    [
      bi("Cultura y patrimonio", "Culture and heritage"),
      bi("Naturaleza y aventura", "Nature and adventure"),
      bi("Navegación privada", "Private sailing"),
    ],
  ),
  service(
    "eventos",
    bi("Organización de eventos", "Event planning"),
    bi("Eventos", "Events"),
    "event",
    bi(
      "Una cena entre amigos y una reunión de empresa piden ritmos distintos. Diseña el espacio, el menú y la llegada de tus invitados en una sola propuesta.",
      "A dinner with friends and a company retreat call for different rhythms. Bring the setting, menu and guest arrivals together in a single proposal.",
    ),
    [
      bi("Bodas y aniversarios", "Weddings and anniversaries"),
      bi("Reuniones e incentivos", "Meetings and incentives"),
      bi(
        "Cumpleaños y celebraciones privadas",
        "Birthdays and private celebrations",
      ),
    ],
  ),
  service(
    "gastronomia",
    bi("Gastronomía mexicana", "Mexican gastronomy"),
    bi("Gastronomía", "Gastronomy"),
    "tacos",
    bi(
      "Del comal al fuego abierto, la mesa cuenta la historia del lugar. Elige entre un paseo de mercado, una parrillada privada o una cena diseñada para tu grupo.",
      "From the comal to the open flame, a table tells the story of a place. Choose a market walk, a private grill or a dinner designed around your guests.",
    ),
    [
      bi("Chefs privados", "Private chefs"),
      bi("Parrilladas y cenas especiales", "Grill nights and special dinners"),
      bi("Restaurantes y reservaciones", "Restaurants and reservations"),
    ],
  ),
  service(
    "transportacion",
    bi("Transportación privada", "Private transportation"),
    bi("Transportación", "Transfers"),
    "van",
    bi(
      "Planea cada trayecto con el mismo cuidado que el viaje. Comparte horarios, equipaje y puntos de encuentro para solicitar una opción adecuada al grupo.",
      "Give each journey the same care as the trip itself. Share schedules, luggage and meeting points to request a suitable transfer for your group.",
    ),
    [
      bi("Aeropuerto y hotel", "Airport and hotel"),
      bi("Movilidad ejecutiva y grupal", "Executive and group travel"),
      bi(
        "Traslados turísticos y entre destinos",
        "Sightseeing and intercity transfers",
      ),
    ],
  ),
  service(
    "entretenimiento",
    bi("Entretenimiento", "Entertainment"),
    bi("Entretenimiento", "Entertainment"),
    "music",
    bi(
      "Elige el ambiente de tu noche, desde música en vivo hasta una mesa junto al mar. Los horarios y accesos se consultan con cada espacio.",
      "Set the mood for your evening, from live music to a table by the sea. Opening hours and admission are checked with each venue.",
    ),
    [
      bi("Música en vivo", "Live music"),
      bi("Beach clubs", "Beach clubs"),
      bi("Vida nocturna", "Nightlife"),
    ],
  ),
  service(
    "privadas",
    bi("Experiencias privadas", "Private experiences"),
    bi("Privadas", "Private escapes"),
    "sail",
    bi(
      "Reserva un espacio en el itinerario para compartir a tu ritmo. Una salida en barco o una visita con guía puede adaptarse a una pareja, familia o grupo de amigos.",
      "Leave room to spend time together at your own pace. A sailing trip or guided visit can be shaped around a couple, family or group of friends.",
    ),
    [
      bi("Escapadas en pareja", "Couples’ escapes"),
      bi("Salidas náuticas", "Sailing outings"),
      bi("Recorridos en familia", "Family outings"),
    ],
  ),
  service(
    "a-medida",
    bi("Servicios personalizados", "Tailored services"),
    bi("A medida", "Tailored travel"),
    "hotel",
    bi(
      "Enlaza hospedaje con proveedores, traslados, mesas y actividades. Cuéntanos qué parte de tu estancia necesita una atención especial.",
      "Bring together stays with local providers, transfers, dining and activities. Tell us which part of your stay deserves extra attention.",
    ),
    [
      bi("Itinerarios combinados", "Combined itineraries"),
      bi("Atención a invitados", "Guest arrangements"),
      bi("Hospedaje con proveedores", "Accommodation enquiries"),
    ],
  ),
];
export interface Destination {
  id: string;
  name: string;
  state: string;
  photo: string;
  gallery: string[];
  active: boolean;
  desc: Copy;
  related: string[];
  region: Copy;
}
const dest = (
  id: string,
  name: string,
  state: string,
  photo: string,
  region: Copy,
  desc: Copy,
  related: string[],
  gallery: string[] = [],
): Destination => ({
  id,
  name,
  state,
  photo,
  region,
  desc,
  related,
  gallery: [photo, ...gallery],
  active: true,
});
const sea = bi("Costa", "Coast"),
  city = bi("Cultura", "Culture");
export const destinations = [
  dest(
    "tulum",
    "Tulum",
    "Quintana Roo",
    "ruins2",
    sea,
    bi(
      "La piedra caliza y la selva se encuentran frente al Caribe. Combina una visita cultural con una tarde tranquila en la costa.",
      "Limestone and jungle meet the Caribbean. Pair a cultural walk with a quiet afternoon on the coast.",
    ),
    ["experiencias", "privadas"],
    ["coast", "ruins"],
  ),
  dest(
    "oaxaca",
    "Oaxaca",
    "Oaxaca",
    "oaxaca",
    city,
    bi(
      "Entre patios, talleres y mercados, la ciudad invita a mirar de cerca. Dedica tiempo a la cocina local y a los oficios de sus barrios.",
      "Courtyards, workshops and markets invite a closer look. Make time for local cooking and the crafts of each neighbourhood.",
    ),
    ["gastronomia", "experiencias"],
    ["oaxaca-street"],
  ),
  dest(
    "los-cabos",
    "Los Cabos",
    "Baja California Sur",
    "cabos",
    sea,
    bi(
      "El desierto llega hasta los acantilados de la península. Planea una salida en barco y una sobremesa con vista al mar.",
      "Desert meets the cliffs at the tip of the peninsula. Plan an outing by boat and a long lunch looking out to sea.",
    ),
    ["privadas", "eventos"],
    ["sail"],
  ),
  dest(
    "cancun",
    "Cancún",
    "Quintana Roo",
    "cancun",
    sea,
    bi(
      "Un punto de partida para disfrutar del Caribe, desde un encuentro junto a la playa hasta un día de navegación.",
      "A starting point for the Caribbean, from a gathering by the beach to a day on the water.",
    ),
    ["transportacion", "eventos"],
    ["hotel"],
  ),
  dest(
    "riviera-maya",
    "Riviera Maya",
    "Quintana Roo",
    "cenote",
    sea,
    bi(
      "Cenotes y senderos conectan el interior de la península con la costa. Diseña un recorrido que deje tiempo para ambos paisajes.",
      "Cenotes and forest paths connect the peninsula’s interior to the coast. Build in time for both landscapes.",
    ),
    ["experiencias", "privadas"],
    ["shore"],
  ),
  dest(
    "puerto-vallarta",
    "Puerto Vallarta",
    "Jalisco",
    "vallarta",
    sea,
    bi(
      "Calles empedradas, galerías y costa dan forma al recorrido por la bahía. Termina el día con una cena al aire libre.",
      "Cobbled streets, galleries and coastline shape a day around the bay. End with dinner in the open air.",
    ),
    ["gastronomia", "privadas"],
  ),
  dest(
    "riviera-nayarit",
    "Riviera Nayarit",
    "Nayarit",
    "nayarit",
    sea,
    bi(
      "Pueblos costeros y playas abiertas marcan el ritmo del Pacífico. Alterna caminatas, descanso y cocina del mar.",
      "Coastal towns and open beaches set the rhythm on the Pacific. Mix long walks, downtime and seafood.",
    ),
    ["experiencias", "a-medida"],
  ),
  dest(
    "ciudad-de-mexico",
    "Ciudad de México",
    "Ciudad de México",
    "cdmx",
    city,
    bi(
      "Traza una ruta entre arquitectura, museos y cocinas de barrio. Los traslados y las pausas importan tanto como las visitas.",
      "Trace a route through architecture, museums and neighbourhood kitchens. Allow as much care for transfers and breaks as for the visits.",
    ),
    ["transportacion", "gastronomia"],
  ),
  dest(
    "guadalajara",
    "Guadalajara",
    "Jalisco",
    "gdl",
    city,
    bi(
      "Recorre las plazas del centro y dedica una salida a los paisajes agaveros de Jalisco.",
      "Explore the city’s central squares and set aside an outing for Jalisco’s agave landscapes.",
    ),
    ["experiencias", "entretenimiento"],
    ["agave"],
  ),
  dest(
    "san-miguel",
    "San Miguel de Allende",
    "Guanajuato",
    "allende",
    city,
    bi(
      "Fachadas de cantera, talleres y patios ofrecen un escenario íntimo para encuentros y celebraciones.",
      "Stone façades, workshops and courtyards offer an intimate setting for gatherings and celebrations.",
    ),
    ["eventos", "gastronomia"],
  ),
];
export interface Experience {
  id: string;
  name: Copy;
  desc: Copy;
  photo: string;
  destination: string;
  category: Copy;
  included: Copy;
  extras: Copy;
  duration?: Copy;
  capacity?: number;
}
export const experiences: Experience[] = [
  {
    id: "cenotes",
    name: bi("Entre cenotes", "Among the cenotes"),
    desc: bi(
      "Una mañana alrededor del agua dulce y los senderos de la selva.",
      "A morning exploring freshwater pools and forest trails.",
    ),
    photo: "cenote",
    destination: "riviera-maya",
    category: bi("Naturaleza", "Nature"),
    included: bi(
      "Recorrido por definir con el guía.",
      "Route to be agreed with the guide.",
    ),
    extras: bi(
      "Traslado y comida regional.",
      "Transfers and a regional lunch.",
    ),
  },
  {
    id: "oaxaca-a-pie",
    name: bi("Oaxaca a pie", "Oaxaca on foot"),
    desc: bi(
      "Una caminata entre mercados y calles de cantera, con pausas para conocer la cocina oaxaqueña.",
      "Walk between markets and stone-lined streets, stopping to explore Oaxacan cooking.",
    ),
    photo: "oaxaca-street",
    destination: "oaxaca",
    category: bi("Cultura", "Culture"),
    included: bi(
      "Ruta cultural por acordar.",
      "Cultural itinerary by arrangement.",
    ),
    extras: bi(
      "Visita a un taller o comida privada.",
      "A workshop visit or private lunch.",
    ),
  },
  {
    id: "mar-de-cortes",
    name: bi("Por el mar de Cortés", "On the Sea of Cortez"),
    desc: bi(
      "Contempla desde el agua los perfiles rocosos del extremo sur de Baja California.",
      "Take in the rocky outlines of Baja California’s southern tip from the water.",
    ),
    photo: "sail",
    destination: "los-cabos",
    category: bi("Náutica", "Sailing"),
    included: bi(
      "Trayecto y embarcación sujetos a consulta.",
      "Route and vessel by enquiry.",
    ),
    extras: bi(
      "Picnic y traslado al embarcadero.",
      "Picnic and transfer to the dock.",
    ),
  },
];
export interface EventFormat {
  id: string;
  title: Copy;
  focus: Copy;
}
export const eventFormats: EventFormat[] = [
  {
    id: "wedding",
    title: bi("Bodas y aniversarios", "Weddings and anniversaries"),
    focus: bi("Ceremonia, mesa e invitados", "Ceremony, dining and guests"),
  },
  {
    id: "business",
    title: bi("Reuniones e incentivos", "Meetings and incentives"),
    focus: bi(
      "Programa, espacios y movilidad",
      "Programme, venues and transfers",
    ),
  },
  {
    id: "celebration",
    title: bi(
      "Cumpleaños y celebraciones privadas",
      "Birthdays and private celebrations",
    ),
    focus: bi("Ambiente, música y menú", "Setting, music and menu"),
  },
];
