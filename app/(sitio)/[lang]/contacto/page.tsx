import type { Metadata } from "next";
import Link from "next/link";
import { ruta, type Lang } from "@/lib/i18n";
import { obras } from "@/lib/consultas";
import { url } from "@/lib/media";
import { CANAL_YOUTUBE, SPOTIFY_ARTISTA } from "@/lib/musica";
import { dic } from "@/lib/textos";
import { whatsappLink } from "@/lib/whatsapp";
import { numeroWhatsApp } from "@/lib/whatsapp-sitio";
import { metaPagina } from "@/lib/seo";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  return metaPagina((await params).lang, "contacto", "/contacto");
}

/**
 * Contacto por tema: en vez de un boton suelto, cada motivo abre WhatsApp con el
 * mensaje empezado, asi Santiago sabe de que le hablan antes de responder. Sin
 * numero cargado, cada tema lleva a la seccion que mas se le parece.
 */
export default async function Pagina({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const [d, numero, lista] = await Promise.all([dic(lang), numeroWhatsApp(), obras({ encargo: false, limite: 3 })]);
  const { motivos: m, mensajes } = d.contacto;
  const fondo = lista[2] ?? lista[0];

  const temas = [
    { nombre: m.obra, nota: m.obraNota, href: whatsappLink(numero, mensajes.obra), si: "/galeria" },
    { nombre: m.encargo, nota: m.encargoNota, href: whatsappLink(numero, d.contacto.mensajeEncargoDirecto), si: "/encargos" },
    { nombre: m.expo, nota: m.expoNota, href: whatsappLink(numero, mensajes.expo), si: "/sobre" },
    { nombre: m.musica, nota: m.musicaNota, href: whatsappLink(numero, mensajes.musica), si: "/musica" },
  ];
  const tema = "group flex items-center justify-between gap-6 py-6 md:py-7";

  return (
    <main className="relative isolate overflow-clip">
      <div className="carrusel-ambiente" aria-hidden>
        {fondo && <img src={url(fondo.imagen, "sm")} alt="" />}
      </div>
      <div className="mx-auto grid max-w-[1600px] gap-12 px-5 pt-12 pb-20 md:px-10 lg:min-h-[calc(100svh-var(--alto-barra))] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-24 lg:py-14">
        <div>
          <h1 className="etiqueta text-tinta/80">{d.contacto.titulo}</h1>
          <p className="titular mt-5 text-balance">{d.contacto.pregunta}</p>
          {numero && <p className="mt-6 max-w-sm leading-relaxed text-tinta/80">{d.contacto.ayuda}</p>}
          <p className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-tinta/80">
            {d.contacto.redes}
            <a href={CANAL_YOUTUBE} target="_blank" rel="noopener noreferrer" className="text-tinta underline underline-offset-4 hover:no-underline">YouTube</a>
            <a href={`https://open.spotify.com/artist/${SPOTIFY_ARTISTA}`} target="_blank" rel="noopener noreferrer" className="text-tinta underline underline-offset-4 hover:no-underline">Spotify</a>
          </p>
        </div>
        <ul className="border-b border-tinta/25">
          {temas.map((t) => {
            const contenido = (
              <>
                <span>
                  <span className="block text-2xl tracking-tight md:text-[1.75rem]">{t.nombre}</span>
                  <span className="mt-1.5 block text-[0.9375rem] text-tinta/80">{t.nota}</span>
                </span>
                <span className="text-2xl transition-transform duration-300 group-hover:translate-x-2" aria-hidden>→</span>
              </>
            );
            return (
              <li key={t.si} className="border-t border-tinta/25">
                {t.href ? (
                  <a href={t.href} target="_blank" rel="noopener noreferrer" className={tema}>{contenido}</a>
                ) : (
                  <Link href={ruta(lang, t.si)} className={tema}>{contenido}</Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
