/**
 * Estado global mínimo de la aplicación: ciudad activa, perfil del
 * adoptante, sesión de la organización y estado de conectividad.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { type City, isCity } from "@/config/brand";
import { readJSON, removeKey, STORAGE_KEYS, writeJSON } from "@/lib/safe-storage";
import { getMembership, isDemoMode, onAuthChange } from "@/lib/supabase-service";
import type { AdopterProfile, Membership } from "@/lib/types";

interface AppState {
  city: City | null;
  setCity: (c: City) => void;
  profile: AdopterProfile | null;
  setProfile: (p: AdopterProfile | null) => void;
  membership: Membership | null;
  membershipLoading: boolean;
  refreshMembership: () => Promise<void>;
  online: boolean;
  demo: boolean;
}

const Ctx = createContext<AppState | null>(null);

function loadProfile(): AdopterProfile | null {
  const p = readJSON<AdopterProfile | null>(STORAGE_KEYS.adopterProfile, null);
  if (!p || !isCity(p.city) || !p.vector || !p.housing) return null;
  return p;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [city, setCityState] = useState<City | null>(() => {
    const saved = readJSON<string | null>(STORAGE_KEYS.city, null);
    return isCity(saved) ? saved : null;
  });
  const [profile, setProfileState] = useState<AdopterProfile | null>(loadProfile);
  const [membership, setMembership] = useState<Membership | null>(null);
  const [membershipLoading, setMembershipLoading] = useState(true);
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));

  const setCity = useCallback((c: City) => {
    setCityState(c);
    writeJSON(STORAGE_KEYS.city, c);
  }, []);

  const setProfile = useCallback((p: AdopterProfile | null) => {
    setProfileState(p);
    if (p) writeJSON(STORAGE_KEYS.adopterProfile, p);
    else removeKey(STORAGE_KEYS.adopterProfile);
  }, []);

  const refreshMembership = useCallback(async () => {
    setMembershipLoading(true);
    try {
      setMembership(await getMembership());
    } catch {
      setMembership(null);
    } finally {
      setMembershipLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    getMembership()
      .then((m) => !cancelled && setMembership(m))
      .catch(() => !cancelled && setMembership(null))
      .finally(() => !cancelled && setMembershipLoading(false));
    const unsubscribe = onAuthChange(() => void refreshMembership());
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [refreshMembership]);

  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);

  const value = useMemo<AppState>(
    () => ({ city, setCity, profile, setProfile, membership, membershipLoading, refreshMembership, online, demo: isDemoMode() }),
    [city, setCity, profile, setProfile, membership, membershipLoading, refreshMembership, online],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp debe usarse dentro de <AppProvider>.");
  return v;
}
