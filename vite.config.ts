import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { BRAND } from "./src/config/brand";

const rootDir = fileURLToPath(new URL(".", import.meta.url));

/**
 * Inyecta en dist/sw.js la lista exacta de archivos generados por el build
 * (JS/CSS con hash, íconos, manifest) y un BUILD_ID único.
 *
 * Por qué: si sw.js nunca cambia byte a byte, el navegador NUNCA instala la
 * versión nueva del Service Worker y los celulares quedan atrapados en una
 * versión vieja de la app. Al estampar el BUILD_ID, cada despliegue cambia
 * sw.js y fuerza la actualización controlada.
 */
function serviceWorkerPrecache(): Plugin {
  return {
    name: "aleya-sw-precache",
    apply: "build",
    closeBundle() {
      const distDir = join(rootDir, "dist");
      const files: string[] = [];
      const walk = (dir: string) => {
        for (const entry of readdirSync(dir)) {
          const full = join(dir, entry);
          if (statSync(full).isDirectory()) {
            walk(full);
            continue;
          }
          const rel = "/" + relative(distDir, full).split(sep).join("/");
          if (rel === "/sw.js" || rel.endsWith(".map") || rel === "/_headers" || rel === "/robots.txt") continue;
          files.push(rel);
        }
      };
      walk(distDir);
      files.sort();

      const hash = createHash("sha256");
      for (const f of files) hash.update(f).update(readFileSync(join(distDir, f)));
      const buildId = hash.digest("hex").slice(0, 16);

      const swPath = join(distDir, "sw.js");
      const sw = readFileSync(swPath, "utf8")
        .replace('"__ALEYA_BUILD_ID__"', JSON.stringify(buildId))
        .replace('"__ALEYA_PRECACHE_MANIFEST__"', JSON.stringify(files));
      writeFileSync(swPath, sw);
      console.log(`[aleya-sw] Service Worker estampado: build ${buildId} · ${files.length} archivos precacheados`);
    },
  };
}

/**
 * Propaga el nombre de marca de src/config/brand.ts al <title> y al
 * manifest.json: cambiar ACTIVE_BRAND renombra TODA la app en 1 segundo.
 */
function brandInjection(): Plugin {
  return {
    name: "aleya-brand",
    transformIndexHtml(html) {
      return html.replaceAll("%ALEYA_BRAND%", BRAND.name);
    },
    closeBundle() {
      const manifestPath = join(rootDir, "dist", "manifest.json");
      try {
        const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as Record<string, unknown>;
        manifest.name = `${BRAND.name} · Adopción ética en Riohacha y Armenia`;
        manifest.short_name = BRAND.name;
        writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
      } catch {
        /* en `vite dev` no existe dist/ */
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), brandInjection(), serviceWorkerPrecache()],
  resolve: {
    alias: {
      "@": join(rootDir, "src"),
    },
  },
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 700,
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
