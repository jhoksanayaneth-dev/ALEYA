/**
 * Mapa inicial de rutas públicas con carga diferida para conexiones móviles.
 */
import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import { AppProvider } from "@/app/AppContext";
import AppShell from "@/app/AppShell";
import Inicio from "@/app/routes/Inicio";
import Catalogo from "@/app/routes/Catalogo";
import NoEncontrada from "@/app/routes/NoEncontrada";

const TestCompatibilidad = lazy(() => import("@/app/routes/TestCompatibilidad"));
const Mascota = lazy(() => import("@/app/routes/Mascota"));
const Privacidad = lazy(() => import("@/app/routes/Privacidad"));

function Cargando() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center text-sm font-semibold text-slate-500" role="status">
      Cargando…
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppShell>
          <Suspense fallback={<Cargando />}>
            <Routes>
              <Route path="/" element={<Inicio />} />
              <Route path="/test" element={<TestCompatibilidad />} />
              <Route path="/catalogo" element={<Catalogo />} />
              <Route path="/mascota/:id" element={<Mascota />} />
              <Route path="/privacidad" element={<Privacidad />} />
              <Route path="*" element={<NoEncontrada />} />
            </Routes>
          </Suspense>
        </AppShell>
      </BrowserRouter>
    </AppProvider>
  );
}
