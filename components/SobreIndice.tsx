import Link from "next/link";
import { conteos, obras } from "@/lib/consultas";
import { srcSet, url } from "@/lib/media";
import { musica } from "@/lib/musica";
import { proyectos } from "@/lib/proyectos";
import { fmt, ruta, type Diccionario, type Lang } from "@/lib/i18n";

/** Apertura de "Sobre": la frase y tres obras flotando a distinta altura. */
export async function SobreApertura({ d }: { d: Diccionario }) {
  const [elegidas, recientes] = await Promise.all([obras({ enCarrusel: true, limite: 3 }), obras({ ofrecidas: false, limite: 3 })]);
  const tres = elegidas.length === 3 ? elegidas : recientes;

  return (
    <section className="relative isolate overflow-clip">
      {tres[0] && (
        <div className="carrusel-ambiente" aria-hidden>
          <img src={url(tres[0].imagen, "sm")} alt="" />
        </div>
      )}
      <div className="mx-auto grid max-w-[1600px] gap-12 px-5 pt-12 pb-20 md:px-10 lg:min-h-[calc(100svh-var(--alto-barra))] lg:grid-cols-2 lg:items-center lg:py-14">
        <div>
          <h1 className="etiqueta text-tinta/80">{d.sobre.titulo} · Santiago Azcuy</h1>
          <p className="titular mt-6 max-w-[20ch] text-balance">{d.sobre.frase}</p>
        </div>
        <div className="sobre-trio">
          {tres.map((o) => (
            <div key={o.id}>
              <img src={url(o.imagen, "md")} srcSet={srcSet(o.imagen)} sizes="(min-width: 1024px) 26vw, 52vw" alt={o.titulo} width={o.imagen_w} height={o.imagen_h} className="obra-lienzo h-auto w-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

type Capitulo = { href: string; nombre: string; dato: string; src: string; set?: string; alto?: boolean };

/** Un capitulo por disciplina, cada uno con su imagen y los colores de esa imagen. */
export async function SobreCapitulos({ lang, d }: { lang: Lang; d: Diccionario }) {
  const [c, arq, m, lista] = await Promise.all([conteos(), proyectos(), musica(), obras({ ofrecidas: false, limite: 8 })]);
  // Una obra que no este ya en la apertura.
  const obra = lista[5] ?? lista[0];
  const tapa = m.album[0] ?? m.clip[0];

  const capitulos: Capitulo[] = [];
  if (obra) capitulos.push({ href: "/galeria", nombre: d.nav.obras, dato: fmt(c.total === 1 ? d.obras.cuentaUna : d.obras.cuentaVarias, { n: c.total }), src: url(obra.imagen, "md"), set: srcSet(obra.imagen) });
  if (tapa) capitulos.push({ href: "/musica", nombre: d.nav.musica, dato: `${d.musica.albumes} · ${d.musica.clips}`, src: `https://i.ytimg.com/vi/${tapa.recurso}/${tapa.miniatura}.jpg` });
  capitulos.push({ href: "/libro", nombre: d.libro.subtitulo, dato: d.libro.etiqueta, src: url("libro/portada", "md"), set: srcSet("libro/portada"), alto: true });
  if (arq[0]) capitulos.push({ href: "/arquitectura", nombre: d.nav.arquitectura, dato: arq.map((p) => p.titulo).join(" · "), src: url(`proyectos/${arq[0].slug}/01`, "md"), set: srcSet(`proyectos/${arq[0].slug}/01`) });

  return (
    <>
      {capitulos.map((k, i) => (
        <section key={k.href} className="relative isolate overflow-clip">
          <div className="carrusel-ambiente sobre-ambiente" aria-hidden>
            <img src={k.src} alt="" loading="lazy" />
          </div>
          <Link
            href={ruta(lang, k.href)}
            className="group mx-auto grid max-w-[1600px] items-center gap-10 px-5 py-20 md:px-10 lg:min-h-[78svh] lg:grid-cols-2 lg:gap-20"
          >
            <div className={i % 2 ? "lg:order-2" : ""}>
              <img
                src={k.src}
                srcSet={k.set}
                sizes="(min-width: 1024px) 45vw, 92vw"
                alt=""
                loading="lazy"
                className={`sobre-imagen mx-auto h-auto w-auto max-w-full transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.02] ${k.alto ? "max-h-[62svh]" : "max-h-[58svh]"}`}
              />
            </div>
            <div className={i % 2 ? "lg:order-1" : ""}>
              <h2 className="display-col text-balance">{k.nombre}</h2>
              <p className="mt-5 max-w-md leading-relaxed text-tinta/80">{k.dato}</p>
              <span className="etiqueta mt-8 inline-block border-b border-tinta/50 pb-2 transition-colors group-hover:border-tinta">{d.sobre.entrar} →</span>
            </div>
          </Link>
        </section>
      ))}

      <section className="mx-auto max-w-[1600px] px-5 pt-20 pb-28 md:px-10">
        <h2 className="titular text-balance">{d.sobre.cierre}</h2>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
          <Link href={ruta(lang, "/encargos")} className="etiqueta inline-block bg-tinta px-7 py-4 text-papel transition-opacity hover:opacity-80">{d.nav.encargos}</Link>
          <Link href={ruta(lang, "/contacto")} className="etiqueta underline-offset-8 hover:underline">{d.nav.contacto}</Link>
        </div>
      </section>
    </>
  );
}
