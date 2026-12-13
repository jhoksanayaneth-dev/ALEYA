/**
 * Armazón visual: barra superior, avisos de red/demo/actualización y
 * navegación inferior tipo app (pulgar-friendly en celulares).
 */
import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink } from "react-router";
import { ClipboardList, Compass, House, Inbox, RefreshCw, Smartphone, Sparkles, WifiOff } from "lucide-react";
import { BRAND, CITY_INFO } from "@/config/brand";
import { useApp } from "@/app/AppContext";
import { useOutbox } from "@/components/useOutbox";
import { applyUpdate, getPwaState, isIosSafariWithoutInstall, promptInstall, subscribePwa } from "@/lib/pwa";

function usePwa() {
  const [state, setState] = useState(getPwaState);
  useEffect(() => subscribePwa(() => setState(getPwaState())), []);
  return state;
}

export default function AppShell({ children }: { children: ReactNode }) {
  const { online, demo, city, membership } = useApp();
  const { pending, syncing, syncNow } = useOutbox({ autoSync: true });
  const pwa = usePwa();
  const [iosHint, setIosHint] = useState(false);

  const navItems = [
    { to: "/", label: "Inicio", icon: House, end: true },
    { to: "/test", label: "Test", icon: Sparkles, end: false },
    { to: "/catalogo", label: "Catálogo", icon: Compass, end: false },
    membership
      ? { to: "/panel", label: "Mi refugio", icon: ClipboardList, end: false }
      : { to: "/seguimiento", label: "3-3-3", icon: ClipboardList, end: false },
  ];

  return (
    <div className="flex min-h-dvh flex-col">
      {!online && (
        <div role="status" className="bg-amber-400 px-4 py-2 text-center text-sm font-bold text-slate-950 print:hidden">
          <WifiOff className="mr-1.5 inline h-4 w-4 align-[-3px]" />
          Sin señal: puedes seguir usando la app. Lo que guardes se sube solo cuando vuelva la conexión.
        </div>
      )}
      {demo && (
        <div className="bg-indigo-600 px-4 py-1.5 text-center text-xs font-semibold text-white print:hidden">
          Modo demo · datos ficticios guardados solo en este navegador (sin base de datos conectada)
        </div>
      )}
      {pwa.updateReady && (
        <div className="flex items-center justify-center gap-3 bg-sky-600 px-4 py-2 text-sm font-semibold text-white print:hidden">
          Hay una versión nueva de {BRAND.name}.
          <button type="button" onClick={applyUpdate} className="rounded-lg bg-white px-3 py-1 text-xs font-bold text-sky-700">
            Actualizar ahora
          </button>
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur print:hidden">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
          <Link to="/" className="flex items-center gap-2">
            <img src="/icons/icon.svg" alt="" className="h-8 w-8" />
            <span className="text-lg font-extrabold tracking-tight text-slate-900">{BRAND.name}</span>
            {city && <span className="hidden rounded-full bg-arena-100 px-2 py-0.5 text-xs font-semibold text-slate-600 sm:inline">{CITY_INFO[city].chip}</span>}
          </Link>
          <div className="flex items-center gap-2">
            {pending > 0 && (
              <button
                type="button"
                onClick={() => void syncNow(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-100 px-2.5 py-1.5 text-xs font-bold text-amber-900"
                title="Expedientes guardados en este celular pendientes de subir"
              >
                {syncing ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Inbox className="h-3.5 w-3.5" />}
                {pending} por subir
              </button>
            )}
            {pwa.canInstall && (
              <button type="button" onClick={() => void promptInstall()} className="inline-flex items-center gap-1.5 rounded-xl bg-marca-50 px-2.5 py-1.5 text-xs font-bold text-marca-700">
                <Smartphone className="h-3.5 w-3.5" /> Instalar
              </button>
            )}
            {!pwa.canInstall && isIosSafariWithoutInstall() && (
              <button type="button" onClick={() => setIosHint((v) => !v)} className="inline-flex items-center gap-1.5 rounded-xl bg-marca-50 px-2.5 py-1.5 text-xs font-bold text-marca-700">
                <Smartphone className="h-3.5 w-3.5" /> Instalar
              </button>
            )}
            <NavLink to={membership ? "/panel" : "/ingresar"} className="hidden text-xs font-semibold text-slate-500 hover:text-slate-800 sm:block">
              {membership ? membership.orgName ?? "Mi refugio" : "Soy fundación"}
            </NavLink>
          </div>
        </div>
        {iosHint && (
          <p className="border-t border-slate-200 bg-marca-50 px-4 py-2 text-center text-xs text-marca-900">
            En iPhone: toca el botón <strong>Compartir</strong> de Safari y luego <strong>“Agregar a inicio”</strong>.
          </p>
        )}
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 pt-5 print:p-0">{children}</main>

      <footer className="mx-auto w-full max-w-5xl px-4 pb-28 text-center text-xs text-slate-500 print:hidden">
        <p>
          {BRAND.name} opera solo en {CITY_INFO.Riohacha.chip} y {CITY_INFO.Armenia.chip}. ·{" "}
          <Link to="/privacidad" className="underline">
            Tratamiento de datos (Ley 1581)
          </Link>{" "}
          ·{" "}
          <Link to="/ingresar" className="underline">
            Acceso fundaciones
          </Link>
        </p>
      </footer>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur print:hidden">
        <ul className="mx-auto grid max-w-md grid-cols-4">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold ${isActive ? "text-marca-700" : "text-slate-500"}`
                }
              >
                <Icon className="h-5 w-5" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
