"use client";

import { useEffect, useState, type ReactNode } from "react";
import { srcSet, url } from "@/lib/media";
import { ficha, type Obra } from "@/lib/tipos";

/**
 * Fondo y muestra de la pagina de Encargos: trabajos ya hechos por encargo, de a
 * uno. En el celular queda solo el fondo, para que lo primero sea la pregunta.
 */
export function VitrinaEncargos({ obras, epigrafe, children }: { obras: Obra[]; epigrafe: string; children: ReactNode }) {
  const [activo, setActivo] = useState(0);

  useEffect(() => {
    if (obras.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setActivo((i) => (i + 1) % obras.length), 6000);
    return () => clearInterval(t);
  }, [obras.length]);

  const actual = obras[activo];

  return (
    <section className="relative isolate overflow-clip">
      <div className="carrusel-ambiente" aria-hidden>
        {obras.map((o, i) => (
          <img key={o.id} src={url(o.imagen, "sm")} alt="" style={{ opacity: i === activo ? 1 : 0 }} />
        ))}
      </div>
      <div className="mx-auto grid max-w-[1600px] gap-16 px-5 pt-10 pb-16 md:px-10 md:pt-16 lg:min-h-[calc(100svh-var(--alto-barra))] lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-center lg:py-14">
        <div className="max-w-xl">{children}</div>
        {actual && (
          <figure className="hidden lg:block">
            <div className="relative h-[66svh]">
              {obras.map((o, i) => (
                <img
                  key={o.id}
                  src={url(o.imagen, "md")}
                  srcSet={srcSet(o.imagen)}
                  sizes="45vw"
                  alt={i === activo ? o.titulo : ""}
                  aria-hidden={i !== activo}
                  width={o.imagen_w}
                  height={o.imagen_h}
                  loading="lazy"
                  className="obra-lienzo absolute inset-0 m-auto h-auto max-h-full w-auto max-w-full transition-opacity duration-1000"
                  style={{ opacity: i === activo ? 1 : 0 }}
                />
              ))}
            </div>
            <figcaption className="mt-8 text-center text-[0.8125rem] text-tinta/80">
              <span className="etiqueta block">{epigrafe}</span>
              <span className="mt-2 block">{[actual.titulo, ficha(actual)].filter(Boolean).join(" · ")}</span>
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}
