import { bi } from "./company";

export const types = [
  ["experiencias", bi("Viaje turístico", "Leisure travel")],
  ["eventos", bi("Evento privado", "Private event")],
  ["corporativo", bi("Evento corporativo", "Corporate event")],
  ["gastronomia", bi("Experiencia gastronómica", "Dining experience")],
  ["transportacion", bi("Transportación", "Transportation")],
  ["celebracion", bi("Celebración", "Celebration")],
  ["a-medida", bi("Experiencia personalizada", "Tailored experience")],
] as const;
