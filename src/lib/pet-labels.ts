/** Etiquetas legibles compartidas por tarjetas, ficha y acta. */
import type { Pet } from "@/lib/types";

export const STATUS_CHIP: Record<Pet["status"], { label: string; cls: string }> = {
  DISPONIBLE_ADOPCION: { label: "Busca familia", cls: "bg-marca-100 text-marca-900" },
  EN_RECUPERACION_APADRINABLE: { label: "Busca padrinos", cls: "bg-sky-100 text-sky-900" },
  URGENTE_HOGAR_PASO: { label: "Urgente: hogar de paso", cls: "bg-amber-100 text-amber-900" },
  EN_PROCESO: { label: "En proceso", cls: "bg-slate-200 text-slate-700" },
  ADOPTADO: { label: "Adoptado", cls: "bg-slate-200 text-slate-700" },
};

export function ageLabel(months: number): string {
  if (months < 12) return `${months} ${months === 1 ? "mes" : "meses"}`;
  const y = Math.round(months / 12);
  return `${y} ${y === 1 ? "año" : "años"}`;
}
