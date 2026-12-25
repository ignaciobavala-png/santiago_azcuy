"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { sinPrefijo } from "@/lib/i18n";

const enviar = (tipo: string, donde: string) => {
  // Los navegadores automatizados no son visitas.
  if (navigator.webdriver) return;
  navigator.sendBeacon("/api/metricas", JSON.stringify({ tipo, donde }));
};

/** De donde llega, sin guardar la direccion: solo el nombre del canal. */
function origen(): string {
  const utm = new URLSearchParams(location.search).get("utm_source")?.toLowerCase() ?? "";
  let host = "";
  try { host = document.referrer ? new URL(document.referrer).hostname : ""; } catch {}
  if (host === location.hostname) return "";
  const pista = `${utm} ${host}`;
  for (const canal of ["google", "instagram", "facebook", "whatsapp", "youtube", "bing"]) if (pista.includes(canal)) return canal;
  return pista.trim() ? "otro" : "directo";
}

/**
 * Conteo propio y anonimo: visitas por pagina, canal de llegada y toques a
 * WhatsApp. Sin cookies ni datos de la persona; la base solo guarda totales.
 */
export function Metricas() {
  const pathname = usePathname();
  // Al prerenderizar, el español llega como "/es/..." y no sin prefijo.
  const donde = sinPrefijo(pathname.replace(/^\/es(?=\/|$)/, "") || "/");

  useEffect(() => {
    const o = origen();
    if (o) enviar("origen", o);
  }, []);

  useEffect(() => enviar("visita", donde), [donde]);

  useEffect(() => {
    const alTocar = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.('a[href^="https://wa.me/"]')) enviar("whatsapp", donde);
    };
    document.addEventListener("click", alTocar, true);
    return () => document.removeEventListener("click", alTocar, true);
  }, [donde]);

  return null;
}
