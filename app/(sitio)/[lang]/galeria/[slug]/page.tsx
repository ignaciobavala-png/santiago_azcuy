import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { obra, obras } from "@/lib/consultas";
import { srcSet, url } from "@/lib/media";
import { IDIOMAS, fmt, ruta, type Lang } from "@/lib/i18n";
import { dic } from "@/lib/textos";
import { whatsappLink } from "@/lib/whatsapp";
import { numeroWhatsApp } from "@/lib/whatsapp-sitio";
import { ficha } from "@/lib/tipos";
import { ObraCard } from "@/components/ObraCard";
import { BotonCarrito } from "@/components/market/Carrito";

export const revalidate = 3600;

export async function generateStaticParams() {
  const lista = await obras();
  return IDIOMAS.flatMap((lang) => lista.map((o) => ({ lang, slug: o.slug })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Lang; slug: string }>;
}): Promise<Metadata> {
  const o = await obra((await params).slug);
  if (!o) return {};
  return {
    title: o.titulo,
    description: ficha(o) || undefined,
    openGraph: { images: [{ url: url(o.imagen, "lg") }] },
  };
}

/**
 * Aca el sitio pasa a fondo oscuro en los dos temas. La cascara editorial sirve
 * para indices; frente a una obra sola, el negro la deja respirar y le va al
 * costado cosmico del trabajo, sin agregar decoracion.
 */
export default async function PaginaObra({
  params,
}: {
  params: Promise<{ lang: Lang; slug: string }>;
}) {
  const { lang, slug } = await params;
  const d = await dic(lang);
  const o = await obra(slug);
  if (!o) notFound();

  // Consultar abre WhatsApp con la obra ya nombrada; sin numero cargado, Contacto.
  const sitio = process.env.NEXT_PUBLIC_SITE_URL;
  const consulta = whatsappLink(
    await numeroWhatsApp(),
    [fmt(d.contacto.mensajeObra, { titulo: o.titulo }), sitio ? new URL(ruta(lang, `/galeria/${o.slug}`), sitio).href : ""].filter(Boolean).join("\n"),
  );

  // Las relacionadas salen del mismo grupo que la obra: si esta ofrecida por
  // encargo, de Encargos; si no, de su categoria sin las ofrecidas.
  const relacionadas = (
    await obras(
      o.ofrecer_encargo
        ? { ofrecidas: true, limite: 5 }
        : { categoria: o.categoria, ofrecidas: false, limite: 5 },
    )
  )
    .filter((r) => r.id !== o.id)
    .slice(0, 4);

  return (
    <>
      <article className="-mt-px bg-noche text-luz">
        <div className="mx-auto max-w-[1600px] px-5 py-12 md:px-10 md:py-20">
          <figure
            className="relative mx-auto max-h-[82vh] w-fit overflow-hidden"
            style={{ aspectRatio: `${o.imagen_w} / ${o.imagen_h}` }}
          >
            <img
              src={url(o.imagen, "lg")}
              srcSet={srcSet(o.imagen)}
              sizes="(min-width: 1024px) 78vw, 100vw"
              alt={o.titulo}
              width={o.imagen_w}
              height={o.imagen_h}
              fetchPriority="high"
              className="max-h-[82vh] w-auto object-contain"
            />
          </figure>

          <div className="mt-12 grid gap-8 md:grid-cols-12">
            <div className="md:col-span-7">
              <h1 className="titular text-balance">{o.titulo}</h1>
              {o.descripcion && (
                <p className="mt-6 max-w-prose leading-relaxed text-luz/70">
                  {o.descripcion}
                </p>
              )}
            </div>

            <dl className="grid h-fit grid-cols-2 gap-x-6 gap-y-5 md:col-span-5">
              <Dato termino={d.obras.categoria} valor={d.obras.categorias[o.categoria]} />
              {o.tecnica && <Dato termino={d.obras.tecnica} valor={o.tecnica} />}
              {o.ancho_cm && o.alto_cm && (
                <Dato termino={d.obras.medidas} valor={`${o.ancho_cm} × ${o.alto_cm} cm`} />
              )}
              {o.anio && <Dato termino={d.obras.anio} valor={String(o.anio)} />}
              {o.es_encargo && <Dato termino={d.obras.origen} valor={d.obras.encargo} />}
              <Dato
                termino={d.obras.estado}
                valor={
                  o.estado === "vendido"
                    ? d.obras.vendido
                    : o.estado === "disponible"
                      ? d.obras.disponible
                      : d.obras.noDisponible
                }
              />
            </dl>
          </div>

          {o.para_venta && o.estado === "disponible" && o.precio != null ? (
            <div className="mt-12 flex flex-wrap items-center gap-5">
              <p className="titular text-2xl">{new Intl.NumberFormat(lang === "es" ? "es-AR" : "en-US", { style: "currency", currency: o.moneda, maximumFractionDigits: 0 }).format(Number(o.precio))} <span className="etiqueta text-luz/50">{o.moneda}</span></p>
              <BotonCarrito obra={o} />
            </div>
          ) : <Link
            href={consulta ?? ruta(lang, "/contacto")}
            {...(consulta ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="etiqueta mt-12 inline-block border border-luz/25 px-6 py-3 transition-colors hover:bg-luz hover:text-noche"
          >
            {d.obras.consultar}
          </Link>}
        </div>
      </article>

      {relacionadas.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-5 py-20 md:px-10">
          <h2 className="etiqueta mb-8 text-tinta-suave">
            {fmt(d.obras.mas, { categoria: d.obras.categorias[o.ofrecer_encargo ? "encargos" : o.categoria].toLowerCase() })}
          </h2>
          <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
            {relacionadas.map((r) => (
              <ObraCard key={r.id} obra={r} lang={lang} sizes="(min-width: 1024px) 23vw, 45vw" />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function Dato({ termino, valor }: { termino: string; valor: string }) {
  return (
    <div>
      <dt className="etiqueta text-luz/45">{termino}</dt>
      <dd className="mt-1.5 text-[0.9375rem]">{valor}</dd>
    </div>
  );
}
