import { describe, expect, it } from "vitest";
import { calculateEthicalMatch, clampLevel, DEFAULT_MATCHING_CONFIG, type MatchAdopterInput, type MatchPetInput } from "@/lib/matching-engine";
import { buildAdopterProfile, computePsychometrics, QUESTIONS, sanitizeAnswers, shuffledOptions } from "@/lib/psychometrics";
import type { HousingContext } from "@/lib/types";

const HOUSE_OK: HousingContext = { housingType: "CASA_CON_PATIO", isRented: false, hasLandlordPermission: true, hasSafetyNets: true };

function pet(over: Partial<MatchPetInput> = {}): MatchPetInput {
  return {
    vector: { E: 3, S: 3, T: 2, F: 2, C: 3 },
    species: "PERRO",
    requiresEnclosedYard: false,
    specialCondition: null,
    ...over,
  };
}

function adopter(over: Partial<MatchAdopterInput> = {}): MatchAdopterInput {
  return {
    vector: { E: 3, S: 4, T: 4, F: 4, C: 1 },
    housing: HOUSE_OK,
    flags: [],
    tags: [],
    ...over,
  };
}

describe("calculateEthicalMatch · pruebas de borde", () => {
  it("emparejamiento ideal da Filtro Verde y 100%", () => {
    const r = calculateEthicalMatch(pet(), adopter());
    expect(r.status).toBe("FILTRO_VERDE");
    expect(r.score).toBe(100);
    expect(r.knockouts).toHaveLength(0);
  });

  it("gato tímido (C=1) con niños pequeños (C=5) es Filtro Rojo, no 100%", () => {
    const r = calculateEthicalMatch(
      pet({ species: "GATO", vector: { E: 1, S: 2, T: 2, F: 2, C: 1 } }),
      adopter({ vector: { E: 1, S: 4, T: 4, F: 4, C: 5 } }),
    );
    expect(r.status).toBe("FILTRO_ROJO");
    expect(r.score).toBeLessThanOrEqual(25);
    expect(r.knockouts.join(" ")).toMatch(/Riesgo de seguridad/);
  });

  it("hogar santuario (C=1) NO penaliza a un animal que debe ser único (C=1)", () => {
    const r = calculateEthicalMatch(pet({ vector: { E: 3, S: 3, T: 2, F: 2, C: 1 } }), adopter({ vector: { E: 3, S: 4, T: 4, F: 4, C: 1 } }));
    expect(r.dimensionScores.C).toBe(100);
  });

  it("arriendo sin permiso es knock-out aunque el vector sea perfecto", () => {
    const r = calculateEthicalMatch(pet(), adopter({ housing: { ...HOUSE_OK, isRented: true, hasLandlordPermission: false } }));
    expect(r.status).toBe("FILTRO_ROJO");
  });

  it("bandera BLOQUEO del test (rechaza esterilización) fuerza Filtro Rojo", () => {
    const r = calculateEthicalMatch(pet(), adopter({ flags: ["RECHAZA_ESTERILIZACION"] }));
    expect(r.status).toBe("FILTRO_ROJO");
  });

  it("bandera REDIRECCION sugiere hogar de paso sin bloquear", () => {
    const r = calculateEthicalMatch(pet(), adopter({ flags: ["PROYECCION_MUDANZA_CORTA"] }));
    expect(r.redirectSuggested).toBe(true);
    expect(r.status).toBe("FILTRO_AMARILLO");
  });

  it("energía es simétrica: humano muy activo con animal senior también resta", () => {
    const r = calculateEthicalMatch(pet({ vector: { E: 1, S: 3, T: 2, F: 2, C: 3 } }), adopter({ vector: { E: 5, S: 4, T: 4, F: 4, C: 1 } }));
    expect(r.dimensionScores.E).toBe(100 - 4 * DEFAULT_MATCHING_CONFIG.penaltyPerPoint.E);
  });

  it("capacidad: humano que supera la demanda no se penaliza", () => {
    const r = calculateEthicalMatch(pet({ vector: { E: 3, S: 2, T: 2, F: 2, C: 3 } }), adopter({ vector: { E: 3, S: 5, T: 5, F: 5, C: 1 } }));
    expect(r.dimensionScores.S).toBe(100);
    expect(r.dimensionScores.T).toBe(100);
    expect(r.dimensionScores.F).toBe(100);
  });

  it("perro que requiere patio en apartamento resta y alerta", () => {
    const r = calculateEthicalMatch(pet({ requiresEnclosedYard: true }), adopter({ housing: { ...HOUSE_OK, housingType: "APARTAMENTO" } }));
    expect(r.score).toBe(100 - DEFAULT_MATCHING_CONFIG.yardInApartmentPenalty);
    expect(r.status).not.toBe("FILTRO_VERDE");
  });

  it("gato en apartamento sin mallas queda en Amarillo con compromiso, no en Rojo", () => {
    const r = calculateEthicalMatch(pet({ species: "GATO" }), adopter({ housing: { ...HOUSE_OK, housingType: "APARTAMENTO", hasSafetyNets: false } }));
    expect(r.status).toBe("FILTRO_AMARILLO");
    expect(r.alerts.join(" ")).toMatch(/mallas/);
  });

  it("valores corruptos (NaN, 9, -2, texto) se fuerzan a 1..5 sin romper", () => {
    expect(clampLevel(Number.NaN)).toBe(3);
    expect(clampLevel(9)).toBe(5);
    expect(clampLevel(-2)).toBe(1);
    expect(clampLevel("4")).toBe(4);
    const r = calculateEthicalMatch(
      pet({ vector: { E: Number.NaN, S: 99, T: -1, F: 3, C: 3 } }),
      adopter(),
    );
    expect(r.score).toBeGreaterThanOrEqual(0);
    expect(r.score).toBeLessThanOrEqual(100);
  });

  it("los pesos del JSON suman 1", () => {
    const sum = Object.values(DEFAULT_MATCHING_CONFIG.weights).reduce((a, b) => a + b, 0);
    expect(Math.abs(sum - 1)).toBeLessThan(1e-9);
  });
});

describe("psicometría del adoptante", () => {
  it("ignora respuestas inventadas (manipulación del navegador)", () => {
    const clean = sanitizeAnswers({ q1_frustracion_adaptacion: "q1_z", q2_presencia_diaria: "q2_a", hack: "x" });
    expect(clean).toEqual({ q2_presencia_diaria: "q2_a" });
  });

  it("vivienda y ética ya NO contaminan la dimensión T (corrección de validez de constructo)", () => {
    const r = computePsychometrics({ q1_frustracion_adaptacion: "q1_d", q4_vivienda_dos_anos: "q4_a" });
    expect(r.vector.T).toBe(1);
    expect(r.flags).toContain("BAJA_TOLERANCIA_CRITICA");
  });

  it("perfil completo con arriendo sin permiso queda en ruta APADRINAR", () => {
    const answers = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.options[0]!.id]));
    answers.q4_vivienda_dos_anos = "q4_c";
    const profile = buildAdopterProfile({
      fullName: "Prueba",
      whatsapp: "3001234567",
      city: "Riohacha",
      housingType: "CASA",
      hasSafetyNets: false,
      answers,
    });
    expect(profile.housing.isRented).toBe(true);
    expect(profile.housing.hasLandlordPermission).toBe(false);
    expect(profile.recommendedPath).toBe("APADRINAR");
    expect(profile.measured).toEqual(["E", "S", "T", "F", "C"]);
  });

  it("el barajado conserva todas las opciones y es estable por sesión", () => {
    const q = QUESTIONS[0]!;
    const a = shuffledOptions(q, 12345).map((o) => o.id);
    const b = shuffledOptions(q, 12345).map((o) => o.id);
    expect(a).toEqual(b);
    expect([...a].sort()).toEqual(q.options.map((o) => o.id).sort());
  });
});

