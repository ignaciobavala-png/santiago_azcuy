import type { Metadata } from "next";
import { SobreApertura, SobreCapitulos } from "@/components/SobreIndice";
import type { Lang } from "@/lib/i18n";
import { dic } from "@/lib/textos";
import { texto } from "@/lib/consultas";
import { sobreGaleria } from "@/lib/sobre";
import { srcSet, url } from "@/lib/media";
import { embedUrl } from "@/lib/embed";
import { metaPagina } from "@/lib/seo";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  return metaPagina((await params).lang, "sobre", "/sobre");
}

export default async function Pagina({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const d = await dic(lang);
  const [bio, media] = await Promise.all([texto("biografia", lang), sobreGaleria()]);

  return (
    <main>
      <SobreApertura d={d} />

      {(bio || media.length > 0) && <div className="mx-auto max-w-[1600px] px-5 pt-20 pb-16 md:px-10">
      {bio && (
        <p className="max-w-prose whitespace-pre-line text-[1.0625rem] leading-relaxed text-tinta-media">
          {bio}
        </p>
      )}

      {media.length > 0 && (
        <div className="mt-16 space-y-16 pb-8">
          {media.map((m, i) =>
            m.tipo === "foto" ? (
              <figure key={m.id} className="revelar">
                <div
                  className="relative overflow-hidden bg-papel-alt"
                  style={{ aspectRatio: `${m.imagen_w} / ${m.imagen_h}` }}
                >
                  {m.blur && (
                    <img
                      src={m.blur}
                      alt=""
                      aria-hidden
                      className="absolute inset-0 h-full w-full scale-105 object-cover blur-xl"
                    />
                  )}
                  <img
                    src={url(m.imagen!, "lg")}
                    srcSet={srcSet(m.imagen!)}
                    sizes="(min-width: 1024px) 90vw, 100vw"
                    alt={m.epigrafe ?? d.sobre.titulo}
                    width={m.imagen_w!}
                    height={m.imagen_h!}
                    loading={i < 2 ? "eager" : "lazy"}
                    className="relative w-full"
                  />
                </div>
                {m.epigrafe && (
                  <figcaption className="mt-4 max-w-prose text-[0.875rem] leading-relaxed text-tinta-media">
                    {m.epigrafe}
                  </figcaption>
                )}
              </figure>
            ) : (
              <figure key={m.id} className="revelar">
                <div className="relative aspect-video overflow-hidden bg-papel-alt">
                  <iframe
                    src={embedUrl(m.video_url ?? "") ?? undefined}
                    title={m.epigrafe ?? d.sobre.titulo}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="absolute inset-0 h-full w-full"
                  />
                </div>
                {m.epigrafe && (
                  <figcaption className="mt-4 max-w-prose text-[0.875rem] leading-relaxed text-tinta-media">
                    {m.epigrafe}
                  </figcaption>
                )}
              </figure>
            )
          )}
        </div>
      )}
      </div>}

      <SobreCapitulos lang={lang} d={d} />
    </main>
  );
}
