/**
 * Configuración central de marca y cobertura territorial.
 * La plataforma opera únicamente en Riohacha (La Guajira) y Armenia (Quindío),
 * sincronizada con las restricciones del esquema SQL y el verificador de build.
 */

const BRAND_OPTIONS = {
  Aleya: {
    name: "Aleya",
    tagline: "Adopción ética con ciencia y corazón",
    domainHint: "aleya.pages.dev",
  },
  Kálido: {
    name: "Kálido",
    tagline: "Hogares cálidos para vidas rescatadas",
    domainHint: "kalido.pages.dev",
  },
  Kanas: {
    name: "Kanas",
    tagline: "Ganas de hogar, compatibilidad real",
    domainHint: "kanas.pages.dev",
  },
} as const;

export type BrandKey = keyof typeof BRAND_OPTIONS;

export const ACTIVE_BRAND: BrandKey = "Aleya";

export const BRAND = BRAND_OPTIONS[ACTIVE_BRAND];

/** Las DOS únicas ciudades donde opera el software. */
export const CITIES = ["Riohacha", "Armenia"] as const;
export type City = (typeof CITIES)[number];

export interface CityInfo {
  id: City;
  emoji: string;
  label: string;
  department: string;
  /** Texto corto del selector binario de un toque. */
  chip: string;
  /** Particularidades clínicas/contextuales que alimentan textos y alertas. */
  context: string;
}

export const CITY_INFO: Record<City, CityInfo> = {
  Riohacha: {
    id: "Riohacha",
    emoji: "🌴",
    label: "Riohacha",
    department: "La Guajira",
    chip: "🌴 Riohacha (La Guajira)",
    context:
      "Calor intenso todo el año, alta presión de garrapatas (Ehrlichia) y conectividad móvil intermitente: prioriza sombra, agua fresca y antipulgas al día.",
  },
  Armenia: {
    id: "Armenia",
    emoji: "☕",
    label: "Armenia",
    department: "Quindío",
    chip: "☕ Armenia (Quindío)",
    context:
      "Clima templado y lluvioso, mayor proporción de apartamentos: prioriza mallas de seguridad en ventanas/balcones y paseos diarios bajo techo cuando llueve.",
  },
};

export function isCity(value: unknown): value is City {
  return typeof value === "string" && (CITIES as readonly string[]).includes(value);
}

export function otherCity(city: City): City {
  return city === "Riohacha" ? "Armenia" : "Riohacha";
}


/**
 * Versión vigente del texto de consentimiento para tratamiento de datos (Ley 1581 de 2012).
 */
export const CONSENT_VERSION = "habeas-data-v1-2026-12";
