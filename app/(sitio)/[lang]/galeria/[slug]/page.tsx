import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { obra, obras, recorrido } from "@/lib/consultas";
import { srcSet, url } from "@/lib/media";
import { IDIOMAS, fmt, ruta, type Lang } from "@/lib/i18n";
import { dic } from "@/lib/textos";
import { whatsappLink } from "@/lib/whatsapp";
import { numeroWhatsApp } from "@/lib/whatsapp-sitio";
import { ficha } from "@/lib/tipos";
import { ObraCard } from "@/components/ObraCard";
import { PasoObras } from "@/components/PasoObras";
import { VisorObra } from "@/components/VisorObra";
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

  const grupo = o.ofrecer_encargo ? "encargos" : o.categoria;
  const fila = await recorrido(o);
  const i = fila.findIndex((r) => r.id === o.id);
  const vecina = (n: number) => {
    if (i < 0 || fila.length < 2) return null;
    const v = fila[(i + n + fila.length) % fila.length];
    return { href: ruta(lang, `/galeria/${v.slug}`), titulo: v.titulo };
  };

  return (
    <>
      <article className="relative -mt-px overflow-clip bg-noche text-luz">
        <PasoObras
          volver={{ href: ruta(lang, `/galeria?categoria=${grupo}`), titulo: d.obras.categorias[grupo] }}
          anterior={vecina(-1)}
          siguiente={vecina(1)}
          cuenta={fmt(d.obras.mostrando, { n: i + 1, total: fila.length })}
          textos={{ anterior: d.obras.salaAnterior, siguiente: d.obras.salaSiguiente }}
        />
        <div className="mx-auto grid max-w-[1600px] items-center gap-14 px-5 pt-10 pb-14 md:px-10 md:pb-16 lg:min-h-[calc(100svh-var(--alto-barra)-4.5rem)] lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-20 xl:grid-cols-[minmax(0,1fr)_25rem] xl:gap-28">
          <VisorObra key={o.id} obra={o} lang={lang} d={d.obras}>
          <span className="obra-flotante relative mx-auto block w-fit">
            {/* La luz de atras es la propia obra desenfocada: sobre negro una
                sombra sola no se ve, y asi cada cuadro ilumina su pared. */}
            <img src={url(o.imagen, "sm")} alt="" aria-hidden className="obra-halo" />
            <img
              src={url(o.imagen, "lg")}
              srcSet={srcSet(o.imagen)}
              sizes="(min-width: 1024px) 62vw, 100vw"
              alt={o.titulo}
              width={o.imagen_w}
              height={o.imagen_h}
              fetchPriority="high"
              className="obra-lienzo relative h-auto max-h-[62svh] w-auto max-w-full"
            />
          </span>
          </VisorObra>

          {/* Cedula de museo: clara, para que los datos se lean contra el negro.
              Sin estado a la vista: el sitio es un muestrario y la disponibilidad
              la define Santiago al responder la consulta. */}
          <div className="relative mx-auto w-full max-w-xl bg-luz p-7 text-noche sm:p-9 lg:max-w-none">
            <h1 className="text-balance text-[clamp(1.75rem,2.6vw,2.5rem)] leading-[1.05] font-medium tracking-[-0.03em] break-words">{o.titulo}</h1>
            {o.descripcion && (
              <p className="mt-5 leading-relaxed text-noche/75">{o.descripcion}</p>
            )}

            <dl className="mt-8 border-b border-noche/15">
              <Dato termino={d.obras.categoria} valor={d.obras.categorias[o.categoria]} />
              {o.tecnica && <Dato termino={d.obras.tecnica} valor={o.tecnica} />}
              {o.ancho_cm && o.alto_cm && (
                <Dato termino={d.obras.medidas} valor={`${o.ancho_cm} × ${o.alto_cm} cm`} />
              )}
              {o.anio && <Dato termino={d.obras.anio} valor={String(o.anio)} />}
              {o.es_encargo && <Dato termino={d.obras.origen} valor={d.obras.encargo} />}
            </dl>

            {o.para_venta && o.estado === "disponible" && o.precio != null ? (
              <div className="mt-8 grid gap-5">
                <p className="text-2xl font-medium tracking-tight">{new Intl.NumberFormat(lang === "es" ? "es-AR" : "en-US", { style: "currency", currency: o.moneda, maximumFractionDigits: 0 }).format(Number(o.precio))} <span className="etiqueta text-noche/65">{o.moneda}</span></p>
                <BotonCarrito obra={o} />
              </div>
            ) : <Link
              href={consulta ?? ruta(lang, "/contacto")}
              {...(consulta ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="etiqueta mt-8 block bg-noche px-6 py-4 text-center text-luz transition-opacity hover:opacity-80"
            >
              {d.obras.consultar}
            </Link>}
          </div>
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
    <div className="grid grid-cols-[7rem_1fr] items-baseline gap-4 border-t border-noche/15 py-3">
      <dt className="etiqueta text-noche/65">{termino}</dt>
      <dd className="text-[0.9375rem]">{valor}</dd>
    </div>
  );
}
