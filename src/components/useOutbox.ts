/**
 * Hook de la bandeja de salida: cuenta pendientes y sincroniza sola cuando
 * vuelve la señal, cuando la app regresa a primer plano y cada 60 s.
 */
import { useCallback, useEffect, useState } from "react";
import { countJobs, onOutboxChange } from "@/lib/offline-vault";
import { syncOutbox, type SyncReport } from "@/lib/supabase-service";

/** `autoSync` solo debe activarlo UN componente (AppShell) para no duplicar temporizadores. */
export function useOutbox({ autoSync = false }: { autoSync?: boolean } = {}) {
  const [pending, setPending] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [lastReport, setLastReport] = useState<SyncReport | null>(null);

  const refresh = useCallback(async () => setPending(await countJobs()), []);

  const syncNow = useCallback(
    async (force = false) => {
      setSyncing(true);
      try {
        const report = await syncOutbox(force);
        setLastReport(report);
      } finally {
        setSyncing(false);
        await refresh();
      }
    },
    [refresh],
  );

  useEffect(() => {
    let alive = true;
    countJobs().then((n) => alive && setPending(n));
    const off = onOutboxChange(() => void refresh());
    return () => {
      alive = false;
      off();
    };
  }, [refresh]);

  useEffect(() => {
    if (!autoSync) return;
    const onOnline = () => void syncNow(true);
    const onVisible = () => {
      if (document.visibilityState === "visible") void syncNow();
    };
    window.addEventListener("online", onOnline);
    document.addEventListener("visibilitychange", onVisible);
    const timer = window.setInterval(() => {
      if (navigator.onLine) void syncNow();
    }, 60_000);
    const first = window.setTimeout(() => void syncNow(), 1500);
    return () => {
      window.clearTimeout(first);
      window.removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(timer);
    };
  }, [autoSync, syncNow]);

  return { pending, syncing, lastReport, syncNow };
}
