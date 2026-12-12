/**
 * GUARDIÁN TERRITORIAL: el software opera SOLO en Riohacha y Armenia.
 * Falla el build si aparece cualquier municipio descartado en el código,
 * la base de datos o los archivos públicos.
 * Uso: npm run verificar:ciudades
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const SCAN = ["src", "supabase", "public", "index.html"];
const EXT = /\.(ts|tsx|js|mjs|json|sql|html|css)$/i;

// Municipios de La Guajira y el Quindío descartados (y variantes sin tilde).
const BANNED = [
  "Maicao", "Uribia", "Manaure", "Fonseca", "San Juan del Cesar", "Barrancas", "Dibulla", "Hatonuevo", "Villanueva",
  "Distracción", "Distraccion", "El Molino", "Urumita", "La Jagua del Pilar", "Albania (La Guajira)",
  "Calarcá", "Calarca", "Circasia", "Montenegro", "La Tebaida", "Salento", "Filandia", "Quimbaya", "Pijao", "Génova", "Genova",
  "Córdoba (Quindío)", "Buenavista (Quindío)",
];

const files = [];
function walk(p) {
  const full = join(root, p);
  let st;
  try {
    st = statSync(full);
  } catch {
    return;
  }
  if (st.isDirectory()) {
    for (const e of readdirSync(full)) walk(join(p, e));
  } else if (EXT.test(full)) files.push(full);
}
SCAN.forEach(walk);

const hits = [];
for (const f of files) {
  if (f.endsWith("verificar-ciudades.mjs")) continue;
  const lines = readFileSync(f, "utf8").split(/\r?\n/);
  lines.forEach((line, i) => {
    for (const name of BANNED) {
      const re = new RegExp(`(^|[^\\p{L}])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^\\p{L}]|$)`, "u");
      if (re.test(line)) hits.push(`${relative(root, f)}:${i + 1} → "${name}"`);
    }
  });
}

if (hits.length > 0) {
  console.error("\n🚫 Se encontraron municipios descartados. Solo se permiten Riohacha y Armenia:\n");
  hits.forEach((h) => console.error("   " + h));
  console.error("\nCorrige esas líneas y vuelve a ejecutar el build.\n");
  process.exit(1);
}
console.log(`✔ Guardián territorial: ${files.length} archivos revisados, solo Riohacha y Armenia.`);
