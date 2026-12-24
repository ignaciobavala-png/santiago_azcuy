"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useFlechas } from "@/lib/flechas";
import { srcSet, url } from "@/lib/media";
import { ruta, type Lang } from "@/lib/i18n";
import { ficha, type Obra } from "@/lib/tipos";

/**
 * La portada: una sola pantalla con la firma y el texto (children) de un lado y
 * las obras destacadas del otro, pasando de a una cada 3 segundos. El fondo es
 * la obra activa desenfocada, asi que cambia de color con cada cuadro. El
 * listado completo vive en Galeria.
 *
 * El desplazamiento es scroll-snap nativo: el swipe tactil, el arrastre con
 * trackpad y el teclado salen gratis y siguen funcionando sin JS. Los puntos y
 * el avance automatico son un agregado encima.
 *
 * El avance solo corre mientras el carrusel esta a la vista, para no adelantar
 * laminas que nadie mira (cada una pesa cientos de KB). A diferencia de antes,
 * no se pausa con el mouse encima: el carrusel ocupa casi toda la pantalla, asi
 * que el puntero esta siempre adentro y la pausa equivalia a apagarlo.
 */
export function CarruselObras({ obras, lang, children }: { obras: Obra[]; lang: Lang; children: ReactNode }) {
  const pista = useRef<HTMLDivElement>(null);
  const [activo, setActivo] = useState(0);
  const [corre, setCorre] = useState(false);

  const irA = useCallback(
    (i: number) => {
      const el = pista.current;
      if (!el) return;
      const n = obras.length;
      el.scrollTo({ left: el.clientWidth * ((i + n) % n), behavior: "smooth" });
    },
    [obras.length]
  );

  // El indice activo se lee del scroll y no al reves: asi el swipe manual y los
  // botones comparten una sola fuente de verdad.
  useEffect(() => {
    const el = pista.current;
    if (!el) return;
    let pendiente = 0;
    const alScrollear = () => {
      cancelAnimationFrame(pendiente);
      pendiente = requestAnimationFrame(() =>
        setActivo(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)))
      );
    };
    el.addEventListener("scroll", alScrollear, { passive: true });
    return () => {
      cancelAnimationFrame(pendiente);
      el.removeEventListener("scroll", alScrollear);
    };
  }, []);

  useFlechas((dir) => irA(activo + dir));

  // Solo avanza mientras se lo esta viendo.
  useEffect(() => {
    const el = pista.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setCorre(e.isIntersecting), { threshold: 0.25 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!corre || obras.length < 2) return;
    const t = setInterval(() => irA(activo + 1), 3000);
    return () => clearInterval(t);
  }, [corre, activo, irA, obras.length]);

  if (obras.length === 0) return <section className="mx-auto max-w-[1600px] px-5 py-14 md:px-10 md:py-24">{children}</section>;
  const actual = obras[Math.min(activo, obras.length - 1)];

  return (
    <section className="carrusel relative isolate overflow-clip" aria-roledescription="carrusel">
      {/* La miniatura alcanza: desenfocada no se distingue de la grande. */}
      <div className="carrusel-ambiente" aria-hidden>
        {obras.map((o, i) => (
          <img key={o.id} src={url(o.imagen, "sm")} alt="" style={{ opacity: i === activo ? 1 : 0 }} />
        ))}
      </div>

      <div className="mx-auto grid max-w-[1600px] px-5 md:px-10 lg:min-h-[calc(100svh-var(--alto-barra))] lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:grid-rows-[1fr_auto] lg:gap-x-12">
        <div className="pt-8 lg:self-center lg:pt-16">{children}</div>

        <div
          ref={pista}
          // sin-barra: la barra horizontal nativa ensucia una pagina de obra.
          className="carrusel-pista sin-barra -mx-5 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain md:-mx-10 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:ml-0 lg:self-center"
        >
          {obras.map((o, i) => (
            <div
              key={o.id}
              className="flex w-full shrink-0 snap-center items-center justify-center px-7 md:px-14"
              aria-label={`${i + 1} de ${obras.length}`}
            >
              <Link href={ruta(lang, `/galeria/${o.slug}`)} className="block max-w-full">
                <img
                  src={url(o.imagen, "lg")}
                  srcSet={srcSet(o.imagen)}
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  alt={o.titulo}
                  width={o.imagen_w}
                  height={o.imagen_h}
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "auto"}
                  decoding="async"
                  className="carrusel-imagen obra-lienzo h-auto w-auto max-w-full"
                />
              </Link>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 pb-8 lg:col-start-1 lg:row-start-2 lg:pb-14">
          {/* La ficha vive fuera de la pista: si viajara con cada lamina, el alto
              cambiaria segun el largo del titulo y el carrusel saltaria. */}
          <Link href={ruta(lang, `/galeria/${actual.slug}`)} className="group">
            <h2 className="text-[1.0625rem] tracking-tight group-hover:opacity-55">
              {actual.titulo}
            </h2>
            <p className="mt-0.5 text-[0.8125rem] text-tinta/70">{ficha(actual)}</p>
          </Link>

          <div className="flex items-center gap-4">
            <ol className="flex items-center gap-2">
              {obras.map((o, i) => (
                <li key={o.id}>
                  <button
                    type="button"
                    onClick={() => irA(i)}
                    aria-label={o.titulo}
                    aria-current={i === activo}
                    className={`block h-1.5 rounded-full transition-all duration-500 ${
                      i === activo ? "w-6 bg-tinta" : "w-1.5 bg-tinta/35 hover:bg-tinta/70"
                    }`}
                  />
                </li>
              ))}
            </ol>
            <span className="etiqueta tabular-nums text-tinta/70">
              {String(activo + 1).padStart(2, "0")} / {String(obras.length).padStart(2, "0")}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
