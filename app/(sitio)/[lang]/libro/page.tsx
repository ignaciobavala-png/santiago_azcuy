import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { IndiceAudio } from "@/components/IndiceAudio";
import { LibroAbierto } from "@/components/LibroAbierto";
import { PuertaLibro } from "@/components/PuertaLibro";
import { srcSet, url } from "@/lib/media";
import { muestra } from "@/lib/libro";
import { texto } from "@/lib/consultas";
import { novela } from "@/lib/fuentes";
import { AUDIOLIBRO } from "@/lib/musica";
import { fmt, ruta, type Lang } from "@/lib/i18n";
import { dic } from "@/lib/textos";
import { meta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = await dic(lang);
  return meta({ lang, path: "/libro", titulo: `${d.libro.titulo}, ${d.libro.subtitulo}: ${lang === "es" ? "novela y audiolibro" : "novel and audiobook"}`, descripcion: d.libro.sinopsis.slice(0, 200) });
}

/**
 * Se empieza leyendo: el prologo esta abierto y el mail se pide recien cuando
 * arranca el capitulo 1. Debajo, el indice hace sonar el audiolibro, que va sin
 * puerta porque ya es publico en YouTube.
 */
export default async function Libro({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const [d, libro, sinopsis, ck] = await Promise.all([dic(lang), muestra(), texto("libro.sinopsis", lang), cookies()]);
  const yaEntro = ck.get("libro")?.value === "1";

  const puerta = yaEntro ? (
    <Link href={ruta(lang, "/libro/leer")} className="inline-block bg-[#2a2119] px-7 py-4 font-medium text-luz transition-opacity hover:opacity-85">
      {d.libro.seguir} →
    </Link>
  ) : (
    <PuertaLibro lang={lang} d={d.libro} />
  );

  // Los minutos vienen en el orden del libro; si el indice cambiara de largo, se ofrece lo que coincide.
  const { inicios, segundos } = AUDIOLIBRO;
  const audio = (libro?.indice ?? []).slice(0, inicios.length).map((c, i) => ({
    ...c,
    inicio: inicios[i],
    minutos: Math.max(1, Math.round(((inicios[i + 1] ?? segundos) - inicios[i]) / 60)),
  }));

  return (
    <main className={novela.variable}>
      <section className="relative isolate overflow-clip">
        <div className="carrusel-ambiente" aria-hidden>
          <img src={url("libro/portada", "sm")} alt="" />
        </div>
        <div className="mx-auto grid max-w-[1600px] gap-10 px-5 pt-10 pb-20 md:px-10 md:pt-14 xl:grid-cols-[17rem_minmax(0,1fr)] xl:gap-16">
          <header className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-start gap-x-6 gap-y-6 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-x-10 xl:sticky xl:top-[calc(var(--alto-barra)+2.5rem)] xl:grid-cols-1 xl:self-start">
            <img
              src={url("libro/portada", "md")}
              srcSet={srcSet("libro/portada")}
              sizes="(min-width: 768px) 14rem, 7rem"
              alt={`${d.libro.titulo}, ${d.libro.subtitulo}`}
              width={1131}
              height={1600}
              className="sobre-imagen w-full xl:w-52"
            />
            <div>
              <h1 className="text-[clamp(1.75rem,2.6vw,2.4rem)] leading-[1.05] font-medium tracking-[-0.035em]">
                {d.libro.titulo}
                <br />
                {d.libro.subtitulo}
              </h1>
              <p className="mt-3 text-sm text-tinta/80">{d.libro.etiqueta}</p>
              <p className="mt-5 hidden max-w-xl leading-relaxed text-tinta/85 md:block">{sinopsis || d.libro.sinopsis}</p>
              <a href="#escuchar" className="mt-4 inline-block py-2 underline underline-offset-4 hover:no-underline">{d.libro.audioTitulo}</a>
            </div>
            <p className="col-span-2 leading-relaxed text-tinta/85 md:hidden">{sinopsis || d.libro.sinopsis}</p>
          </header>

          {libro ? (
            <LibroAbierto libro={d.libro.titulo} prologo={libro.prologo} primero={libro.primero}>{puerta}</LibroAbierto>
          ) : (
            <div className="hoja self-start">{puerta}</div>
          )}
        </div>
      </section>

      {audio.length > 0 && (
        <section id="escuchar" className="mx-auto max-w-[1600px] scroll-mt-[var(--alto-barra)] px-5 pt-12 pb-28 md:px-10">
          <h2 className="titular">{d.libro.audioTitulo}</h2>
          <p className="mt-4 mb-10 text-tinta-media">
            {fmt(d.libro.ficha, { capitulos: audio.length, horas: (segundos / 3600).toFixed(1).replace(".", lang === "es" ? "," : ".") })}
          </p>
          <IndiceAudio video={AUDIOLIBRO.id} capitulos={audio} d={d.libro} />
        </section>
      )}
    </main>
  );
}
