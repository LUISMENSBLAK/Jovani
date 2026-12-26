import type { Copy } from "./company";
import type { Offer, Category } from "./offers";
import type { State } from "./states";
import catalogue from "./offer-photos.json" with { type: "json" };
import existingPhotos from "./photos.json" with { type: "json" };

export interface OfferPhoto {
  id: string;
  alt: Copy;
  author: string;
  source: string;
  license: string;
  licenseURL: string;
  thumbnail: string;
  preview: string;
  high: string;
  original?: string;
  width: number;
  height: number;
}
export interface OfferImage extends OfferPhoto {
  representative: boolean;
}
type Photography = {
  files: Record<string, OfferPhoto>;
  places: Record<string, string>;
};
const library: Photography = catalogue;
const existing = new Map(
  existingPhotos.map((photo) => [
    photo.id,
    {
      ...photo,
      thumbnail: `/fotos/${photo.id}-480.avif`,
      preview: `/fotos/${photo.id}-1440.avif`,
      high: `/fotos/${photo.id}-1920.webp`,
      width: 0,
      height: 0,
    } satisfies OfferPhoto,
  ]),
);

const servicePhotos: Record<string, string[]> = {
  aeropuerto: ["aeropuerto", "van"],
  ejecutivo: ["ejecutivo", "van"],
  autocar: ["autocar", "circuito"],
  circuito: ["circuito", "autocar"],
  ruta: ["ruta", "carretera-acapulco", "van"],
  movilidad: ["movilidad", "autocar"],
  congreso: ["conference", "registro"],
  retiro: ["retiro", "boardroom"],
  incentivo: ["incentivo", "equipo"],
  equipo: ["equipo", "retiro"],
  lanzamiento: ["lanzamiento", "escenario"],
  sede: ["sede", "conference"],
  av: ["av", "escenario"],
  escenario: ["escenario", "av"],
  hibrido: ["hibrido", "av"],
  registro: ["registro", "conference"],
  memoria: ["memoria", "hibrido"],
  habitaciones: ["habitaciones", "hotel"],
  hospedaje: ["hospedaje", "habitaciones"],
  recepcion: ["recepcion", "concierge"],
  concierge: ["concierge", "recepcion"],
  idiomas: ["idiomas", "culture"],
  chef: ["chef", "restaurante"],
  catering: ["catering", "gala"],
  parrilla: ["grill", "catering"],
  restaurante: ["restaurante", "chef"],
  pausas: ["pausas", "catering"],
  boda: ["event", "ambientacion"],
  gala: ["gala", "ambientacion"],
  aniversario: ["aniversario", "restaurante"],
  musica: ["music", "escenario"],
  ambientacion: ["ambientacion", "gala"],
};
const localIllustrations = [
  ["culture", "boardroom"],
  ["culture", "idiomas"],
  ["culture", "hospedaje"],
  ["nature", "wildlife"],
  ["nature", "photography"],
  ["food", "chef"],
  ["craft", "culture"],
  ["culture", "autocar"],
];
const categoryBackup: Record<Category, string> = {
  movilidad: "van",
  reuniones: "conference",
  produccion: "boardroom",
  hospitalidad: "hotel",
  mesa: "tacos",
  cultura: "oaxaca-street",
  naturaleza: "cenote",
  celebraciones: "event",
};
const verifiedExistingPlaces: Record<string, string> = {
  "sonora/1": "hermosillo",
  "ciudad-de-mexico/1": "cdmx",
  "ciudad-de-mexico/2": "cdmx",
  "baja-california-sur/8": "cabos",
  "guanajuato/8": "allende",
  "jalisco/1": "gdl",
  "jalisco/3": "agave",
  "jalisco/8": "vallarta",
  "nayarit/3": "nayarit",
  "oaxaca/1": "oaxaca",
  "oaxaca/8": "oaxaca-street",
  "quintana-roo/1": "cancun",
  "quintana-roo/2": "ruins",
};
function get(id?: string) {
  return id ? library.files[id] || existing.get(id) : undefined;
}

export function imagesForOffer(state: State, offer: Offer): OfferImage[] {
  const match = /^local-([1-8])-([12])$/.exec(offer.id);
  const position = match ? Number(match[1]) : 0;
  const variant = match ? Number(match[2]) : 1;
  const placeKey = `${state.id}/${position || 1}`;
  const geographic = get(library.places[placeKey] || verifiedExistingPlaces[placeKey]);
  const ids = match
    ? [localIllustrations[position - 1][variant - 1], localIllustrations[position - 1][2 - variant]]
    : servicePhotos[offer.id] ?? [];
  const selected: OfferImage[] = [];
  function append(photo: OfferPhoto | undefined, representative: boolean) {
    if (photo && !selected.some((item) => item.id === photo.id)) selected.push({ ...photo, representative });
  }
  if (position) append(geographic, false);
  for (const id of ids) append(get(id), true);
  if (!position && !["mesa", "produccion", "celebraciones"].includes(offer.category)) append(geographic, false);
  if (selected.length < 2) append(get(categoryBackup[offer.category]), true);
  return selected.slice(0, 3);
}
