/**
 * Cálculo del perfil psicométrico del adoptante a partir de sus respuestas.
 *
 * Seguridad: el panel de la fundación RE-CALCULA este perfil a partir de los
 * IDs de respuesta guardados (no confía en el puntaje que envió el navegador
 * del solicitante, que podría haber sido manipulado).
 */
import testData from "@/data/psychometric-test.json";
import type { City } from "@/config/brand";
import { CITY_INFO } from "@/config/brand";
import { FLAG_DEFINITIONS } from "@/lib/matching-engine";
import type { AdopterProfile, Dimension, HousingContext, RecommendedPath, Vector5D } from "@/lib/types";
import { DIMENSIONS } from "@/lib/types";

export interface TestOption {
  id: string;
  text: string;
  impact: Partial<Record<Dimension, number>>;
  housing?: { isRented: boolean; hasLandlordPermission: boolean };
  tag: string;
  flags: string[];
}

export interface TestQuestion {
  id: string;
  title: string;
  scenario: string;
  cityContext: Partial<Record<City, string>>;
  options: TestOption[];
}

export const TEST_VERSION: string = testData.version;
export const QUESTIONS: TestQuestion[] = testData.questions as TestQuestion[];
export const DIMENSION_LABELS = testData.dimensions as Record<Dimension, { label: string; low: string; high: string }>;

/** Valor neutro para dimensiones no medidas. C neutro = 3 (conservador). */
const NEUTRAL: Vector5D = { E: 3, S: 3, T: 3, F: 3, C: 3 };

export function renderScenario(q: TestQuestion, city: City): string {
  return q.scenario
    .replaceAll("{ciudad}", CITY_INFO[city].label)
    .replaceAll("{contexto}", q.cityContext[city] ?? "")
    .trim();
}

/** Valida que cada respuesta corresponda a una opción real del test vigente. */
export function sanitizeAnswers(raw: unknown): Record<string, string> {
  const clean: Record<string, string> = {};
  if (!raw || typeof raw !== "object") return clean;
  for (const q of QUESTIONS) {
    const value = (raw as Record<string, unknown>)[q.id];
    if (typeof value === "string" && q.options.some((o) => o.id === value)) clean[q.id] = value;
  }
  return clean;
}

export interface ComputedPsychometrics {
  vector: Vector5D;
  measured: Dimension[];
  tags: string[];
  flags: string[];
  housingFromAnswers: Pick<HousingContext, "isRented" | "hasLandlordPermission"> | null;
  recommendedPath: RecommendedPath;
  answeredCount: number;
}

export function computePsychometrics(rawAnswers: Record<string, string>): ComputedPsychometrics {
  const answers = sanitizeAnswers(rawAnswers);
  const buckets: Record<Dimension, number[]> = { E: [], S: [], T: [], F: [], C: [] };
  const tags: string[] = [];
  const flags: string[] = [];
  let housingFromAnswers: ComputedPsychometrics["housingFromAnswers"] = null;

  for (const q of QUESTIONS) {
    const optionId = answers[q.id];
    const option = q.options.find((o) => o.id === optionId);
    if (!option) continue;
    tags.push(option.tag);
    for (const f of option.flags) if (!flags.includes(f)) flags.push(f);
    if (option.housing) housingFromAnswers = { ...option.housing };
    for (const d of DIMENSIONS) {
      const v = option.impact[d];
      if (typeof v === "number") buckets[d].push(v);
    }
  }

  const vector = { ...NEUTRAL };
  const measured: Dimension[] = [];
  for (const d of DIMENSIONS) {
    const arr = buckets[d];
    if (arr.length === 0) continue;
    measured.push(d);
    vector[d] = Math.min(5, Math.max(1, Math.round(arr.reduce((a, b) => a + b, 0) / arr.length)));
  }

  return {
    vector,
    measured,
    tags,
    flags,
    housingFromAnswers,
    recommendedPath: recommendedPathFor(flags),
    answeredCount: Object.keys(answers).length,
  };
}

export function recommendedPathFor(flags: string[]): RecommendedPath {
  const severities = flags.map((f) => FLAG_DEFINITIONS[f]?.severity);
  if (severities.includes("BLOQUEO")) return "APADRINAR";
  if (severities.includes("REDIRECCION")) return "HOGAR_DE_PASO_O_APADRINAR";
  if (severities.includes("ALERTA")) return "REVISION_CUIDADOSA";
  return "ADOPCION_DIRECTA";
}

/** Construye el perfil completo combinando contexto del paso 0 y respuestas. */
export function buildAdopterProfile(input: {
  fullName: string;
  whatsapp: string;
  city: City;
  housingType: HousingContext["housingType"];
  hasSafetyNets: boolean;
  answers: Record<string, string>;
}): AdopterProfile {
  const computed = computePsychometrics(input.answers);
  const housing: HousingContext = {
    housingType: input.housingType,
    hasSafetyNets: input.hasSafetyNets,
    isRented: computed.housingFromAnswers?.isRented ?? false,
    hasLandlordPermission: computed.housingFromAnswers?.hasLandlordPermission ?? true,
  };
  return {
    testVersion: TEST_VERSION,
    fullName: input.fullName.trim(),
    whatsapp: input.whatsapp,
    city: input.city,
    housing,
    vector: computed.vector,
    measured: computed.measured,
    tags: computed.tags,
    flags: computed.flags,
    answers: sanitizeAnswers(input.answers),
    recommendedPath: computed.recommendedPath,
    completedAt: new Date().toISOString(),
  };
}

/**
 * Orden de opciones barajado por SESIÓN (no fijo por pregunta), para que el
 * patrón "A = mejor respuesta" no se pueda aprender, pero estable mientras la
 * persona responde (no salta al volver atrás).
 */
export function shuffledOptions(q: TestQuestion, sessionSeed: number): TestOption[] {
  const copy = [...q.options];
  let seed = (sessionSeed ^ hashString(q.id)) >>> 0;
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = tmp;
  }
  return copy;
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export const PATH_COPY: Record<RecommendedPath, { title: string; body: string; tone: "ok" | "warn" | "info" }> = {
  ADOPCION_DIRECTA: {
    title: "Perfil listo para adoptar",
    body: "Tus respuestas muestran estabilidad y compromiso. En el catálogo verás primero a los animales más compatibles contigo.",
    tone: "ok",
  },
  REVISION_CUIDADOSA: {
    title: "Puedes adoptar con un acompañamiento especial",
    body: "Hay un punto que la fundación revisará contigo (por ejemplo, la presentación con otra mascota). Nada grave: es para que todo salga bien.",
    tone: "warn",
  },
  HOGAR_DE_PASO_O_APADRINAR: {
    title: "Hoy puedes salvar una vida como Hogar de Paso o Padrino",
    body: "Por tu momento actual (mudanza, horarios o presupuesto), una adopción de 15 años podría generarte estrés. Ser hogar temporal o apadrinar cambia una vida ya mismo.",
    tone: "info",
  },
  APADRINAR: {
    title: "Tu mejor forma de ayudar hoy: apadrinar",
    body: "Hay una condición que hoy impide una adopción segura. Puedes apadrinar el alimento o tratamiento de un rescatado y, cuando cambie tu situación, repetir el test.",
    tone: "info",
  },
};
