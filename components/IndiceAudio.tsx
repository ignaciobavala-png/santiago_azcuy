"use client";

import { useRef, useState } from "react";
import { url } from "@/lib/media";
import { fmt, type Diccionario } from "@/lib/i18n";

export type CapituloAudio = { numero: number | null; titulo: string; frase: string | null; inicio: number; minutos: number };

const A_LA_VISTA = 8;

/**
 * El indice como reproductor: cada capitulo arranca el audiolibro en su minuto.
 * El video de YouTube queda siempre a la vista, como piden sus condiciones, y
 * recien se carga con el primer toque.
 */
export function IndiceAudio({ video, capitulos, d }: { video: string; capitulos: CapituloAudio[]; d: Diccionario["libro"] }) {
  const [activo, setActivo] = useState<number | null>(null);
  const [todos, setTodos] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const nombre = (c: CapituloAudio) => (c.numero === null ? c.titulo : `${c.numero}. ${c.titulo}`);
  const actual = activo === null ? null : capitulos[activo];

  function sonar(i: number) {
    setActivo(i);
    // En el celular el reproductor queda arriba de la lista: si no se ve, se lo trae.
    const r = caja.current?.getBoundingClientRect();
    if (r && r.top < 0) caja.current?.scrollIntoView({ block: "start" });
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
      <div ref={caja} className={`z-10 self-start scroll-mt-[var(--alto-barra)] lg:sticky lg:top-[calc(var(--alto-barra)+2rem)] ${actual ? "sticky top-[var(--alto-barra)] -mx-5 md:mx-0" : ""}`}>
        <div className="relative aspect-video overflow-hidden bg-noche">
          {actual ? (
            <iframe
              key={activo}
              src={`https://www.youtube-nocookie.com/embed/${video}?autoplay=1&rel=0&start=${actual.inicio}`}
              title={`${d.audioEtiqueta}: ${nombre(actual)}`}
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="absolute inset-0 h-full w-full"
            />
          ) : (
            <button type="button" onClick={() => sonar(0)} className="group absolute inset-0 grid h-full w-full place-items-center">
              <img src={url("libro/portada", "md")} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[50%_62%] transition-transform duration-[900ms] group-hover:scale-[1.03]" />
              <span className="relative flex items-center gap-3 bg-luz px-6 py-4 font-medium text-noche">
                <Play />
                {d.escuchar}
              </span>
            </button>
          )}
        </div>
        <p aria-live="polite" className="bg-papel px-5 py-3 text-[0.9375rem] text-tinta/80 md:px-0">
          {actual ? nombre(actual) : d.audioTexto}
        </p>
      </div>

      <div>
        <ol>
          {capitulos.map((c, i) => (
            <li key={i} hidden={!todos && i >= A_LA_VISTA}>
              <button
                type="button"
                onClick={() => sonar(i)}
                aria-current={i === activo || undefined}
                className="group grid min-h-20 w-full grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-4 border-t border-linea py-3.5 text-left"
              >
                <span className={`grid h-11 w-11 place-items-center rounded-full border transition-colors group-hover:border-luz group-hover:bg-luz group-hover:text-noche ${i === activo ? "border-luz bg-luz text-noche" : "border-tinta/35"}`}>
                  <Play />
                </span>
                <span>
                  <span className="block text-lg leading-snug tracking-tight">{nombre(c)}</span>
                  {c.frase && <span className="mt-1 block text-[0.9375rem] leading-snug text-tinta-media">{c.frase}</span>}
                </span>
                <span className="text-sm text-tinta-media tabular-nums">{fmt(d.minutos, { n: c.minutos })}</span>
              </button>
            </li>
          ))}
        </ol>
        {!todos && capitulos.length > A_LA_VISTA && (
          <button type="button" onClick={() => setTodos(true)} className="etiqueta w-full border border-tinta/35 px-6 py-4 transition-colors hover:bg-luz hover:text-noche">
            {fmt(d.verCapitulos, { n: capitulos.length })}
          </button>
        )}
      </div>
    </div>
  );
}

function Play() {
  return (
    <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4 fill-current" aria-hidden>
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}
