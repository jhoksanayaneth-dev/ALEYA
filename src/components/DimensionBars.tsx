/**
 * Barras de las 5 dimensiones. Con `compare` muestra el "espejo"
 * animal (lo que exige) vs. hogar (lo que ofrece).
 */
import { DIMENSION_LABELS } from "@/lib/psychometrics";
import { DIMENSIONS, type Vector5D } from "@/lib/types";

const COLORS: Record<string, string> = {
  E: "bg-sky-500",
  S: "bg-marca-500",
  T: "bg-violet-500",
  F: "bg-amber-500",
  C: "bg-rose-500",
};

interface Props {
  vector: Vector5D;
  compare?: Vector5D;
  compareLabel?: string;
  vectorLabel?: string;
}

export default function DimensionBars({ vector, compare, vectorLabel = "Hogar", compareLabel = "Animal" }: Props) {
  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
      {DIMENSIONS.map((d) => {
        const human = vector[d];
        const pet = compare?.[d];
        const deficit = pet !== undefined && d !== "E" && d !== "C" ? human < pet : pet !== undefined && d === "C" ? human > pet : false;
        return (
          <div key={d}>
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700">
                {d} · {DIMENSION_LABELS[d].label}
              </span>
              <span className="font-mono font-bold text-slate-700">
                {pet !== undefined ? `${compareLabel} ${pet} · ${vectorLabel} ${human}` : `${human}/5`}
              </span>
            </div>
            {pet !== undefined && (
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-white">
                <div className="h-full rounded-full bg-slate-400" style={{ width: `${(pet / 5) * 100}%` }} />
              </div>
            )}
            <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-white">
              <div className={`h-full rounded-full ${deficit ? "bg-amber-500" : (COLORS[d] ?? "bg-marca-500")}`} style={{ width: `${(human / 5) * 100}%` }} />
            </div>
            {pet === undefined && (
              <p className="mt-0.5 text-[11px] text-slate-500">{human >= 4 ? DIMENSION_LABELS[d].high : human <= 2 ? DIMENSION_LABELS[d].low : "Punto medio"}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
