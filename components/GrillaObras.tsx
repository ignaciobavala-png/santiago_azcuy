"use client";

import { useState } from "react";
import { ObraCard } from "@/components/ObraCard";
import { fmt, type Diccionario, type Lang } from "@/lib/i18n";
import type { Obra } from "@/lib/tipos";

const TANDA = 12;

/** Por periodo y no por año: con quince años cargados, un boton por año seria otra lista interminable. */
const PERIODOS: { id: string; entra: (anio: number | null) => boolean }[] = [
  { id: "reciente", entra: (a) => a !== null && a >= 2023 },
  { id: "2020–2022", entra: (a) => a !== null && a >= 2020 && a <= 2022 },
  { id: "2016–2019", entra: (a) => a !== null && a >= 2016 && a <= 2019 },
  { id: "antes", entra: (a) => a !== null && a < 2016 },
  { id: "sin", entra: (a) => a === null },
];

/**
 * El resto de la categoria, de a doce y con filtro por periodo. Las imagenes de
 * lo que no se pidio ni se descargan.
 */
export function GrillaObras({ obras, lang, d, prioridad }: { obras: Obra[]; lang: Lang; d: Diccionario["obras"]; prioridad: boolean }) {
  const [periodo, setPeriodo] = useState<string | null>(null);
  const [visibles, setVisibles] = useState(TANDA);

  const etiquetas: Record<string, string> = { reciente: d.periodoReciente, antes: d.periodoAntes, sin: d.periodoSin };
  const periodos = PERIODOS.map((p) => ({ ...p, n: obras.filter((o) => p.entra(o.anio)).length })).filter((p) => p.n > 0);
  const elegido = PERIODOS.find((p) => p.id === periodo);
  const lista = elegido ? obras.filter((o) => elegido.entra(o.anio)) : obras;
  const mostradas = lista.slice(0, visibles);
  const conFiltro = obras.length > TANDA && periodos.length > 1;

  const elegir = (id: string | null) => {
    setPeriodo(id);
    setVisibles(TANDA);
  };
  const chip = (activo: boolean) =>
    `etiqueta rounded-full border px-3.5 py-2 transition-colors ${
      activo ? "border-tinta bg-tinta text-papel" : "border-linea text-tinta-media hover:border-tinta-suave hover:text-tinta"
    }`;

  return (
    <>
      {conFiltro && (
        <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label={d.periodo}>
          <button type="button" aria-pressed={!periodo} onClick={() => elegir(null)} className={chip(!periodo)}>
            {d.todo}
          </button>
          {periodos.map((p) => (
            <button key={p.id} type="button" aria-pressed={periodo === p.id} onClick={() => elegir(p.id)} className={chip(periodo === p.id)}>
              {etiquetas[p.id] ?? p.id}
            </button>
          ))}
        </div>
      )}

      <section className="grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {mostradas.map((o, i) => (
          <ObraCard
            key={o.id}
            obra={o}
            lang={lang}
            prioridad={prioridad && i < 4}
            sizes="(min-width: 1280px) 23vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
          />
        ))}
      </section>

      <div className="mt-16 flex flex-wrap items-center gap-x-6 gap-y-4">
        {mostradas.length < lista.length && (
          <button type="button" onClick={() => setVisibles((v) => v + TANDA)} className="etiqueta border border-tinta px-6 py-3.5 transition-colors hover:bg-tinta hover:text-papel">
            {d.verMas}
          </button>
        )}
        <p className="etiqueta text-tinta-media" aria-live="polite">
          {fmt(d.mostrando, { n: mostradas.length, total: lista.length })}
        </p>
      </div>
    </>
  );
}
