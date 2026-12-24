"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { url } from "@/lib/media";
import { enCm } from "@/lib/sala";
import { fmt, type Diccionario, type Lang } from "@/lib/i18n";
import type { Obra } from "@/lib/tipos";
import type { Visor } from "@/lib/visor3d";

/** La obra de la ficha como puerta a la sala 3D: tocarla es acercarse. */
export function VisorObra({ obra, lang, d, children }: { obra: Obra; lang: Lang; d: Diccionario["obras"]; children: ReactNode }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <div className="flex flex-col items-center gap-10">
      <button type="button" onClick={() => setAbierto(true)} aria-label={`${d.acercarse}: ${obra.titulo}`} className="block cursor-zoom-in">
        {children}
      </button>
      <button type="button" onClick={() => setAbierto(true)} className="etiqueta relative border border-luz/35 px-5 py-3.5 transition-colors hover:bg-luz hover:text-noche">
        {d.acercarse}
      </button>
      {abierto && <Sala obra={obra} lang={lang} d={d} cerrar={() => setAbierto(false)} />}
    </div>
  );
}

function Sala({ obra, lang, d, cerrar }: { obra: Obra; lang: Lang; d: Diccionario["obras"]; cerrar: () => void }) {
  const ventana = useRef<HTMLDialogElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const distancia = useRef<HTMLSpanElement>(null);
  const visor = useRef<Visor | null>(null);
  const [estado, setEstado] = useState<"cargando" | "listo" | "plano">("cargando");

  useEffect(() => {
    const el = ventana.current;
    el?.showModal();
    const previo = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previo;
      el?.close();
    };
  }, []);

  useEffect(() => {
    let vivo = true;
    const conMedidas = Number(obra.ancho_cm) > 0 && Number(obra.alto_cm) > 0;
    // Sin medidas cargadas se cuelga a un tamano comun y no se informa distancia.
    const p = obra.imagen_w / obra.imagen_h;
    const cm = conMedidas ? enCm(obra) : p >= 1 ? { w: 90, h: 90 / p } : { w: 90 * p, h: 90 };
    const numero = new Intl.NumberFormat(lang === "es" ? "es-AR" : "en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

    (async () => {
      try {
        const { crearVisor } = await import("@/lib/visor3d");
        if (!vivo || !lienzo.current) return;
        const v = await crearVisor(lienzo.current, {
          imagen: url(obra.imagen, "lg"),
          ancho: cm.w / 100,
          alto: cm.h / 100,
          quieto: matchMedia("(prefers-reduced-motion: reduce)").matches,
          alMover: (m) => {
            if (!conMedidas || !distancia.current) return;
            const n = m < 1 ? `${Math.round(m * 100)} cm` : `${numero.format(m)} m`;
            distancia.current.textContent = fmt(d.visorDistancia, { n });
          },
        });
        if (!vivo) return v.destruir();
        visor.current = v;
        setEstado("listo");
      } catch {
        // Sin WebGL (o si fallo la carga) queda la foto entera, en plano.
        if (vivo) setEstado("plano");
      }
    })();
    return () => {
      vivo = false;
      visor.current?.destruir();
      visor.current = null;
    };
  }, [obra, lang, d]);

  const boton = "grid h-12 w-12 place-items-center border border-luz/40 bg-noche/60 text-xl text-luz transition-colors hover:bg-luz hover:text-noche";

  return (
    <dialog
      ref={ventana}
      aria-label={obra.titulo}
      onClose={(e) => {
        if (!e.currentTarget.open) cerrar();
      }}
      onKeyDown={(e) => {
        const v = visor.current;
        if (!v) return;
        const pasos: Record<string, () => void> = {
          "+": () => v.zoom(0.75),
          "=": () => v.zoom(0.75),
          "-": () => v.zoom(1.33),
          ArrowLeft: () => v.paso(-0.12, 0),
          ArrowRight: () => v.paso(0.12, 0),
          ArrowUp: () => v.paso(0, 0.12),
          ArrowDown: () => v.paso(0, -0.12),
        };
        if (!pasos[e.key] || e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        pasos[e.key]();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-noche text-luz"
    >
      {estado === "plano" ? (
        <img src={url(obra.imagen, "lg")} alt={obra.titulo} className="h-full w-full object-contain p-5" />
      ) : (
        <canvas ref={lienzo} className={`block h-full w-full cursor-grab touch-none transition-opacity duration-700 active:cursor-grabbing ${estado === "listo" ? "opacity-100" : "opacity-0"}`} />
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-6 bg-gradient-to-b from-noche/80 to-transparent p-5 pb-16 md:px-10">
        <p>
          <span className="block text-lg tracking-tight">{obra.titulo}</span>
          <span ref={distancia} className="mt-1 block text-[0.8125rem] text-luz/80 tabular-nums" />
        </p>
        <button type="button" autoFocus onClick={cerrar} aria-label={d.visorCerrar} className={`${boton} pointer-events-auto shrink-0`}>×</button>
      </div>

      {estado === "listo" && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 bg-gradient-to-t from-noche/80 to-transparent p-5 pt-16 md:px-10">
          <p className="max-w-[16rem] text-[0.8125rem] leading-relaxed text-luz/80 md:max-w-none">{d.visorAyuda}</p>
          <div className="pointer-events-auto flex shrink-0 gap-2">
            <button type="button" onClick={() => visor.current?.zoom(1.6)} aria-label={d.visorAlejar} className={boton}>−</button>
            <button type="button" onClick={() => visor.current?.zoom(0.62)} aria-label={d.acercarse} className={boton}>+</button>
          </div>
        </div>
      )}
    </dialog>
  );
}
