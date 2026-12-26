import { bi, type Copy } from "./company";
import { states, type State } from "./states";

export const categories = {
  movilidad: bi("Transportación", "Transportation"),
  reuniones: bi("Reuniones e incentivos", "Meetings and incentives"),
  produccion: bi("Producción", "Production"),
  hospitalidad: bi("Hospedaje y atención", "Stays and hospitality"),
  mesa: bi("Gastronomía", "Dining"),
  cultura: bi("Cultura", "Culture"),
  naturaleza: bi("Naturaleza", "Nature"),
  celebraciones: bi("Celebraciones", "Celebrations"),
} as const;
export type Category = keyof typeof categories;
export type Offer = {
  id: string;
  category: Category;
  title: Copy;
  detail: Copy;
  place: string;
  local: boolean;
};

type OfferTemplate = [
  id: string,
  category: Category,
  titleEs: string,
  titleEn: string,
  detailEs: string,
  detailEn: string,
];
const services: OfferTemplate[] = [
  [
    "aeropuerto",
    "movilidad",
    "Traslado aeropuerto–hotel",
    "Airport-to-hotel transfers",
    "Recogidas según horario de vuelo, equipaje y punto de encuentro.",
    "Pickups based on flight times, luggage and meeting points.",
  ],
  [
    "ejecutivo",
    "movilidad",
    "Vehículo con conductor",
    "Chauffeured vehicles",
    "Vehículo de uso privado para una agenda de reuniones con varias paradas.",
    "A dedicated vehicle for a meeting schedule with several stops.",
  ],
  [
    "autocar",
    "movilidad",
    "Autocar para grupos",
    "Group coaches",
    "Asignación de unidades por volumen de pasajeros y equipaje.",
    "Allocate vehicles by passenger numbers and luggage requirements.",
  ],
  [
    "circuito",
    "movilidad",
    "Traslados entre sedes",
    "Shuttles between venues",
    "Rondas coordinadas entre hotel, recinto y cena, con horarios de retorno.",
    "Scheduled loops between the hotel, venue and dinner, with return windows.",
  ],
  [
    "ruta",
    "movilidad",
    "Ruta privada entre ciudades",
    "Private intercity transfers",
    "Trayectos punto a punto y paradas acordadas según el programa.",
    "Point-to-point trips and scheduled stops aligned with the programme.",
  ],
  [
    "movilidad",
    "movilidad",
    "Traslados con necesidades de accesibilidad",
    "Accessible transfer requests",
    "Revisión de necesidades de embarque y de unidades adaptadas a consultar.",
    "Review boarding needs and check suitable adapted vehicles with suppliers.",
  ],
  [
    "congreso",
    "reuniones",
    "Congreso o convención",
    "Congress or convention",
    "Programa de plenaria, salas simultáneas y circulación de asistentes.",
    "A programme for plenaries, breakout rooms and attendee flow.",
  ],
  [
    "retiro",
    "reuniones",
    "Retiro de liderazgo",
    "Leadership retreat",
    "Bloques de estrategia y descanso, con espacio reservado para el equipo.",
    "Strategy and downtime blocks with a dedicated space for the team.",
  ],
  [
    "incentivo",
    "reuniones",
    "Viaje de incentivos",
    "Incentive travel",
    "Estancia con experiencias de reconocimiento y logística para acompañantes.",
    "A stay combining recognition experiences with guest and companion logistics.",
  ],
  [
    "equipo",
    "reuniones",
    "Integración de equipos",
    "Team-building programme",
    "Dinámicas elegidas por objetivo, tamaño del grupo y nivel de esfuerzo.",
    "Activities selected by team goals, group size and exertion level.",
  ],
  [
    "lanzamiento",
    "reuniones",
    "Lanzamiento de producto",
    "Product launch",
    "Recorrido de invitados, demostraciones y momentos para prensa o clientes.",
    "Guest flow, demonstrations and dedicated moments for press or clients.",
  ],
  [
    "sede",
    "reuniones",
    "Búsqueda y evaluación de sedes",
    "Venue sourcing and assessment",
    "Comparativo de acceso, montaje, capacidad y alternativas de contingencia.",
    "Compare access, setup, capacity and contingency options.",
  ],
  [
    "av",
    "produccion",
    "Audio, iluminación y video",
    "Audio, lighting and video",
    "Lista técnica por sala, pruebas de presentación y operación en sitio.",
    "Room-by-room technical plan, presentation rehearsals and on-site operation.",
  ],
  [
    "escenario",
    "produccion",
    "Escenografía y montaje",
    "Scenic design and staging",
    "Concepto de escenario, señalización y mobiliario según las dimensiones de la sede.",
    "Stage, signage and furniture concepts scaled to the venue.",
  ],
  [
    "hibrido",
    "produccion",
    "Evento híbrido y transmisión",
    "Hybrid event and streaming",
    "Revisión de conectividad, realización, participación remota y grabación.",
    "Connectivity assessment, live direction, remote participation and recording.",
  ],
  [
    "registro",
    "produccion",
    "Registro y acreditación",
    "Registration and credentials",
    "Ingreso por franjas, credenciales y mesa de ayuda para asistentes.",
    "Timed entry, badges and an attendee assistance desk.",
  ],
  [
    "memoria",
    "produccion",
    "Fotografía y video de evento",
    "Event photography and video",
    "Cobertura por momentos y plan de entrega según el uso de los materiales.",
    "Coverage by key moment and a delivery plan based on intended usage.",
  ],
  [
    "habitaciones",
    "hospitalidad",
    "Bloques de habitaciones",
    "Group room blocks",
    "Solicitud de inventario, vigencias y políticas por tipo de habitación.",
    "Request inventory, cutoff dates and room-type policies.",
  ],
  [
    "hospedaje",
    "hospitalidad",
    "Selección de hospedaje",
    "Accommodation sourcing",
    "Comparativo de ubicación, tiempos de traslado y espacios comunes.",
    "Compare location, transfer times and shared facilities.",
  ],
  [
    "recepcion",
    "hospitalidad",
    "Recepción y bienvenida",
    "Guest welcome and reception",
    "Punto de recepción, entrega de itinerarios y asignación de contactos.",
    "Welcome desk, itinerary distribution and points of contact.",
  ],
  [
    "concierge",
    "hospitalidad",
    "Concierge para invitados",
    "Guest concierge",
    "Coordinación de solicitudes de huéspedes y cambios del programa.",
    "Coordinate guest requests and programme changes.",
  ],
  [
    "idiomas",
    "hospitalidad",
    "Guías e interpretación",
    "Guides and interpretation",
    "Idiomas requeridos, modalidad de guía e interpretación según la actividad.",
    "Match language needs, guiding format and interpretation to each activity.",
  ],
  [
    "chef",
    "mesa",
    "Cena con chef privado",
    "Private chef dinner",
    "Menú, equipo y servicio de mesa acordados con la sede y el chef.",
    "Coordinate the menu, equipment and table service with the venue and chef.",
  ],
  [
    "catering",
    "mesa",
    "Banquete y catering",
    "Banquets and catering",
    "Propuesta de tiempos de servicio, dietas, alérgenos y personal de sala.",
    "Plan service timing, dietary requirements, allergens and service staff.",
  ],
  [
    "parrilla",
    "mesa",
    "Parrillada de grupo",
    "Group barbecue",
    "Formato al aire libre, preparación de estación y alternativa por clima.",
    "An outdoor format with a cooking station and a weather fallback.",
  ],
  [
    "restaurante",
    "mesa",
    "Restaurante o salón privado",
    "Restaurant or private dining room",
    "Consulta de espacios, menú de grupo y condiciones de exclusividad.",
    "Enquire about private spaces, group menus and exclusivity terms.",
  ],
  [
    "pausas",
    "mesa",
    "Pausas de café para reuniones",
    "Meeting coffee service",
    "Pausas entre bloques, estaciones de hidratación y necesidades dietéticas.",
    "Meeting breaks with hydration stations and dietary options.",
  ],
  [
    "boda",
    "celebraciones",
    "Boda o renovación de votos",
    "Wedding or vow renewal",
    "Ceremonia, mesa, música y movilidad de invitados en un mismo plan.",
    "One plan for the ceremony, dining, music and guest transfers.",
  ],
  [
    "gala",
    "celebraciones",
    "Gala y entrega de reconocimientos",
    "Gala and awards dinner",
    "Secuencia de recepción, cena, reconocimientos y cierre musical.",
    "Sequence reception, dinner, awards and musical finale.",
  ],
  [
    "aniversario",
    "celebraciones",
    "Aniversario o celebración familiar",
    "Anniversary or family celebration",
    "Búsqueda de espacio y formato de convivencia según edades y ocasión.",
    "Find a setting and format that suit guest ages and the occasion.",
  ],
  [
    "musica",
    "celebraciones",
    "Música y entretenimiento",
    "Music and entertainment",
    "Consulta de artistas, horarios, requerimientos técnicos y límites de la sede.",
    "Enquire about performers, timings, technical requirements and venue limits.",
  ],
  [
    "ambientacion",
    "celebraciones",
    "Ambientación y diseño floral",
    "Styling and floral design",
    "Propuesta de materiales, montaje, retiro y piezas para distintos espacios.",
    "Plan materials, installation, strike and arrangements for different spaces.",
  ],
];

type Format = [Category, Copy, Copy];
const regionalFormats: ReadonlyArray<readonly [Format, Format]> = [
  [
    [
      "cultura",
      bi("Primer recorrido por", "An introduction to"),
      bi(
        "Paseo de orientación por el centro con paradas y ritmo adaptados al grupo.",
        "An orientation walk through the centre with stops and pacing adapted to the group.",
      ),
    ],
    [
      "reuniones",
      bi("Programa de reuniones en", "Meeting programme in"),
      bi(
        "Agenda de trabajo con ventanas de traslado y una actividad urbana al cierre.",
        "A meeting agenda with built-in transfer time and an urban outing at the close.",
      ),
    ],
  ],
  [
    [
      "cultura",
      bi("Visita guiada a", "Guided visit to"),
      bi(
        "Recorrido interpretativo con un guía y accesos que se confirman al definir la fecha.",
        "An interpretive visit with a guide, with entry arrangements confirmed for the selected date.",
      ),
    ],
    [
      "cultura",
      bi("Conversación de patrimonio sobre", "Heritage briefing on"),
      bi(
        "Sesión para grupos sobre el contexto del lugar, antes o después de la visita.",
        "A group briefing on the history of the site before or after a visit.",
      ),
    ],
  ],
  [
    [
      "cultura",
      bi("Escapada a", "Day trip to"),
      bi(
        "Jornada con tiempo para caminar, comer y recorrer el pueblo con un anfitrión.",
        "A trip with time to walk, eat and explore the town with a host.",
      ),
    ],
    [
      "hospitalidad",
      bi("Estancia de fin de semana en", "Weekend stay in"),
      bi(
        "Propuesta de hospedaje, horario de llegada y recorrido flexible por los alrededores.",
        "Accommodation, arrival planning and a flexible outing in the surrounding area.",
      ),
    ],
  ],
  [
    [
      "naturaleza",
      bi("Jornada de naturaleza en", "Nature day at"),
      bi(
        "Salida guiada ajustada a temporada, nivel de esfuerzo y áreas de acceso autorizado.",
        "A guided outing matched to the season, exertion level and permitted areas.",
      ),
    ],
    [
      "naturaleza",
      bi(
        "Observación de flora y fauna en",
        "Flora and wildlife observation at",
      ),
      bi(
        "Actividad interpretativa que prioriza observación responsable y tiempos adecuados al grupo.",
        "A guided interpretation session focused on responsible observation and suitable pacing.",
      ),
    ],
  ],
  [
    [
      "naturaleza",
      bi("Recorrido panorámico por", "Scenic outing to"),
      bi(
        "Itinerario de miradores y pausas, condicionado por el acceso, el clima y la temporada.",
        "An itinerary of viewpoints and stops, subject to access, weather and season.",
      ),
    ],
    [
      "naturaleza",
      bi("Salida de fotografía en", "Photography outing at"),
      bi(
        "Observación del paisaje en horarios de luz acordados y zonas permitidas.",
        "Explore the landscape with planned light windows and approved locations.",
      ),
    ],
  ],
  [
    [
      "mesa",
      bi("Degustación de", "Tasting of"),
      bi(
        "Sesión de sabores y procedencias con productores o cocineros, según la consulta local.",
        "A tasting that explores flavour and origins with local producers or cooks, by arrangement.",
      ),
    ],
    [
      "mesa",
      bi("Mesa temática de", "Dining experience featuring"),
      bi(
        "Menú centrado en el producto o receta, con alternativas según las dietas del grupo.",
        "A menu built around the ingredient or recipe, with alternatives for the group’s dietary needs.",
      ),
    ],
  ],
  [
    [
      "cultura",
      bi("Demostración de", "Demonstration of"),
      bi(
        "Encuentro con un taller o creador para conocer materiales, técnicas y contexto.",
        "Meet a workshop or maker to learn about materials, methods and context.",
      ),
    ],
    [
      "cultura",
      bi("Encuentro sobre", "Conversation on"),
      bi(
        "Sesión con un anfitrión local para explorar la historia y el trabajo detrás de la pieza.",
        "A discussion with a local host about the history and work behind the craft.",
      ),
    ],
  ],
  [
    [
      "cultura",
      bi("Ruta cultural en", "Cultural visit to"),
      bi(
        "Visita temática con traslados y tiempos de entrada sujetos a horario y autorización.",
        "A themed visit with transport and entry times subject to hours and permission.",
      ),
    ],
    [
      "reuniones",
      bi("Salida para delegaciones a", "Delegation visit to"),
      bi(
        "Actividad de acompañantes o delegaciones con punto de salida y regreso coordinados.",
        "An outing for companions or delegations with coordinated departure and return points.",
      ),
    ],
  ],
];
export function offersFor(state: State): Offer[] {
  const local = regionalFormats.flatMap((pair, index) => {
    const place = state.places[index];
    return pair.map(([category, action, detail], variant) => ({
      id: "local-" + (index + 1) + "-" + (variant + 1),
      category,
      title: bi(action.es + " " + place, action.en + " " + place),
      detail,
      place,
      local: true,
    }));
  });
  const standard = services.map(
    ([id, category, es, en, detailEs, detailEn]) => ({
      id,
      category,
      title: bi(es, en),
      detail: bi(detailEs, detailEn),
      place: state.places[0],
      local: false,
    }),
  );
  return [...local, ...standard];
}
export const maxBriefItems = 12;
export const briefStorageKey = "mx-signature-catalog-brief";
export function decodeBrief(raw: string | null) {
  const keys = [...new Set((raw || "").split(",").slice(0, maxBriefItems))];
  return keys.flatMap((key) => {
    const [stateId, offerId, extra] = key.split(":");
    if (extra !== undefined) return [];
    const state = states.find((item) => item.id === stateId);
    if (!state) return [];
    const offer = offersFor(state).find((item) => item.id === offerId);
    return offer ? [{ key, state, offer }] : [];
  });
}
