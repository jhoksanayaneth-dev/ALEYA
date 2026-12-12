/**
 * SELECTOR BINARIO DE CIUDAD · un solo toque, sin menús desplegables.
 * Reemplaza los <select> de municipios del prototipo anterior.
 */
import { CITIES, CITY_INFO, type City } from "@/config/brand";

interface Props {
  value: City | null;
  onChange: (city: City) => void;
  label?: string;
  compact?: boolean;
}

export default function CitySelector({ value, onChange, label = "¿En qué ciudad estás?", compact = false }: Props) {
  return (
    <fieldset>
      <legend className="etiqueta mb-2">{label}</legend>
      <div role="radiogroup" className="grid grid-cols-2 gap-2.5">
        {CITIES.map((c) => {
          const active = value === c;
          const info = CITY_INFO[c];
          return (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(c)}
              className={`rounded-2xl border-2 text-left transition ${compact ? "px-3 py-2.5" : "px-4 py-4"} ${
                active ? "border-marca-600 bg-marca-50 shadow-sm" : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <span className={`block font-extrabold ${compact ? "text-sm" : "text-base"} text-slate-900`}>{info.chip}</span>
              {!compact && <span className="mt-0.5 block text-xs text-slate-500">{c === "Riohacha" ? "Nodo Caribe" : "Nodo Eje Cafetero"}</span>}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
