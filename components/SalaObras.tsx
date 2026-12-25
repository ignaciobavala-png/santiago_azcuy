"use client";

import Link from "next/link";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { useFlechas } from "@/lib/flechas";
import { srcSet, url } from "@/lib/media";
import { ruta, type Diccionario, type Lang } from "@/lib/i18n";
import { enCm } from "@/lib/sala";
import { ficha, precioVisible, type Obra } from "@/lib/tipos";

/**
 * Una pared de galeria que se recorre de costado, con las obras a escala entre
 * si. El recorrido es scroll horizontal nativo (swipe, trackpad y teclado salen
 * gratis, y la rueda sigue bajando la pagina); las flechas y el arrastre con el
 * mouse son un agregado encima.
 */
export function SalaObras({ obras, lang, d, children }: { obras: Obra[]; lang: Lang; d: Diccionario["obras"]; children: ReactNode }) {
  const pista = useRef<HTMLDivElement>(null);
  const arrastre = useRef({ x: 0, desde: 0, activo: false, movio: false });
  const medidas = obras.map(enCm);
  const maxAlto = Math.max(...medidas.map((m) => m.h));
  const maxAncho = Math.max(...medidas.map((m) => m.w));

  function mover(dir: 1 | -1) {
    const el = pista.current;
    if (!el) return;
    const centro = el.scrollLeft + el.clientWidth / 2;
    // Una obra que ya esta casi centrada no cuenta como la siguiente.
    const margen = el.clientWidth * 0.18;
    const paradas = [...el.querySelectorAll<HTMLElement>("[data-obra]")].map((n) => n.offsetLeft + n.offsetWidth / 2);
    const destino = dir === 1 ? paradas.find((p) => p > centro + margen) : paradas.findLast((p) => p < centro - margen);
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: destino === undefined ? (dir === 1 ? el.scrollWidth : 0) : destino - el.clientWidth / 2, behavior: quieto ? "auto" : "smooth" });
  }

  // Las flechas pasan obras solo con la sala a la vista; mas abajo no la mueven.
  useFlechas((dir) => {
    const caja = pista.current?.getBoundingClientRect();
    if (caja && caja.bottom > innerHeight * 0.3) mover(dir);
  });

  return (
    <section className="sala relative" aria-label={d.sala}>
      <div
        ref={pista}
        tabIndex={0}
        role="group"
        aria-label={d.sala}
        className="sala-pista sin-barra relative flex h-full overflow-x-auto overscroll-x-contain"
        style={{ "--max-alto": maxAlto, "--max-ancho": maxAncho } as CSSProperties}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || e.button !== 0) return;
          arrastre.current = { x: e.clientX, desde: e.currentTarget.scrollLeft, activo: true, movio: false };
        }}
        onPointerMove={(e) => {
          const a = arrastre.current;
          if (!a.activo) return;
          const dx = e.clientX - a.x;
          if (!a.movio && Math.abs(dx) > 5) {
            a.movio = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          if (a.movio) e.currentTarget.scrollLeft = a.desde - dx;
        }}
        onPointerUp={() => { arrastre.current.activo = false; }}
        onPointerCancel={() => { arrastre.current.activo = false; }}
        // Soltar despues de arrastrar no tiene que abrir la obra de abajo.
        onClickCapture={(e) => {
          if (!arrastre.current.movio) return;
          e.preventDefault();
          e.stopPropagation();
          arrastre.current.movio = false;
        }}
      >
        <div className="sala-muro flex w-[64vw] shrink-0 flex-col justify-center pl-5 md:w-[26rem] md:pl-10 lg:w-[34rem]">{children}</div>
        {obras.map((o, i) => (
          <Link
            key={o.id}
            href={ruta(lang, `/galeria/${o.slug}`)}
            draggable={false}
            data-obra
            className="sala-obra group"
            style={{ "--ancho": medidas[i].w } as CSSProperties}
          >
            <img
              src={url(o.imagen, "md")}
              srcSet={srcSet(o.imagen)}
              sizes="(min-width: 768px) 45vw, 78vw"
              alt={o.titulo}
              width={o.imagen_w}
              height={o.imagen_h}
              loading={i < 2 ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
              className="sala-cuadro"
            />
            <span className="sala-cedula">
              <span className="block text-[0.8125rem] font-medium group-hover:underline">{o.titulo}</span>
              <span className="mt-0.5 block text-noche/70">{ficha(o)}</span>
              {precioVisible(o, lang) && <span className="mt-1 block font-medium">{precioVisible(o, lang)}</span>}
            </span>
          </Link>
        ))}
        <div className="w-[12vw] shrink-0" aria-hidden />
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-[14%] items-center justify-between gap-6 px-5 md:px-10">
        <p className="text-[0.8125rem] text-luz/70">{d.salaAyuda}</p>
        <div className="pointer-events-auto flex shrink-0 gap-2">
          <button type="button" onClick={() => mover(-1)} aria-label={d.salaAnterior} className="grid h-11 w-11 place-items-center border border-luz/35 text-luz transition-colors hover:bg-luz hover:text-noche">←</button>
          <button type="button" onClick={() => mover(1)} aria-label={d.salaSiguiente} className="grid h-11 w-11 place-items-center border border-luz/35 text-luz transition-colors hover:bg-luz hover:text-noche">→</button>
        </div>
      </div>
    </section>
  );
}
