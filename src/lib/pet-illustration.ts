/**
 * Ilustraciones SVG livianas (≈1 KB) para el modo demo y para fichas sin foto.
 * Reemplazan las fotos de bancos externos del prototipo anterior: no gastan
 * datos móviles, funcionan offline y no simulan ser animales reales.
 */
import type { Species } from "@/lib/types";

const PALETTES: Array<[string, string, string]> = [
  ["#fde68a", "#f59e0b", "#7c2d12"],
  ["#bbf7d0", "#10b981", "#064e3b"],
  ["#bae6fd", "#0ea5e9", "#0c4a6e"],
  ["#fecaca", "#f87171", "#7f1d1d"],
  ["#e9d5ff", "#a855f7", "#4c1d95"],
  ["#fed7aa", "#fb923c", "#7c2d12"],
];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function petIllustration(species: Species, seed: string): string {
  const [bg, fur, ink] = PALETTES[hash(seed) % PALETTES.length]!;
  const ears =
    species === "GATO"
      ? `<path d="M118 92 L138 40 L170 84 Z" fill="${fur}"/><path d="M282 92 L262 40 L230 84 Z" fill="${fur}"/>`
      : `<ellipse cx="122" cy="112" rx="30" ry="58" transform="rotate(20 122 112)" fill="${ink}" opacity=".85"/><ellipse cx="278" cy="112" rx="30" ry="58" transform="rotate(-20 278 112)" fill="${ink}" opacity=".85"/>`;
  const whiskers =
    species === "GATO"
      ? `<g stroke="${ink}" stroke-width="3" stroke-linecap="round" opacity=".6"><path d="M150 190 L105 182"/><path d="M150 200 L105 204"/><path d="M250 190 L295 182"/><path d="M250 200 L295 204"/></g>`
      : `<ellipse cx="200" cy="205" rx="40" ry="28" fill="#fff" opacity=".55"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><circle cx="330" cy="60" r="70" fill="${fur}" opacity=".15"/>${ears}<circle cx="200" cy="160" r="92" fill="${fur}"/>${whiskers}<circle cx="165" cy="148" r="11" fill="${ink}"/><circle cx="235" cy="148" r="11" fill="${ink}"/><circle cx="168" cy="144" r="3.5" fill="#fff"/><circle cx="238" cy="144" r="3.5" fill="#fff"/><path d="M188 186 Q200 198 212 186 Q200 180 188 186Z" fill="${ink}"/><path d="M200 196 Q200 214 184 218 M200 196 Q200 214 216 218" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
