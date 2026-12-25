import type { Metadata } from "next";
import { ruta, type Lang } from "./i18n";
import { url } from "./media";
import { CANAL_YOUTUBE, SPOTIFY_ARTISTA } from "./musica";
import { enCm } from "./sala";
import { ficha, precioVisible, type Obra } from "./tipos";

export const SITIO = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.santiagoazcuy.art").replace(/\/$/, "");
export const absoluta = (lang: Lang, path: string) => SITIO + (path === "/" && lang === "es" ? "" : ruta(lang, path));

/**
 * Metadata completa de una pagina. Cada una declara su propia canonical y sus
 * dos idiomas: si se heredan del layout, todas dicen ser la portada y Google
 * las descarta como copias. `path` va sin prefijo de idioma.
 */
export function meta({ lang, path, titulo, descripcion, imagen, absoluto = false }: {
  lang: Lang;
  path: string;
  titulo: string;
  descripcion: string;
  imagen?: { url: string; width: number; height: number; alt: string };
  /** Sin el " — Santiago Azcuy" que agrega el layout. */
  absoluto?: boolean;
}): Metadata {
  const completo = absoluto ? titulo : `${titulo} — Santiago Azcuy`;
  const imagenes = [imagen ?? { url: `${SITIO}/compartir.jpg`, width: 1200, height: 630, alt: "Santiago Azcuy" }];
  return {
    title: { absolute: completo },
    description: descripcion,
    alternates: {
      canonical: absoluta(lang, path),
      languages: { es: absoluta("es", path), en: absoluta("en", path), "x-default": absoluta("es", path) },
    },
    openGraph: {
      title: completo,
      description: descripcion,
      url: absoluta(lang, path),
      siteName: "Santiago Azcuy",
      locale: lang === "es" ? "es_AR" : "en_US",
      type: "website",
      images: imagenes,
    },
    twitter: { card: "summary_large_image", title: completo, description: descripcion, images: imagenes.map((i) => i.url) },
  };
}

const TEXTOS = {
  es: {
    inicio: ["Santiago Azcuy, artista plástico: pinturas originales y encargos", "Pinturas originales de Santiago Azcuy, artista argentino: obra figurativa y abstracta a la venta, murales y retratos por encargo. Consultas directas por WhatsApp."],
    galeria: ["Galería de pinturas y dibujos originales", "Obra de Santiago Azcuy: pintura figurativa, pintura abstracta, dibujos y trabajos por encargo."],
    figurativo: ["Pintura figurativa", "Pinturas figurativas de Santiago Azcuy: paisaje, astros, naturaleza y simbolismo espiritual."],
    abstracto: ["Pintura abstracta", "Pinturas abstractas originales de Santiago Azcuy, en acrílico y técnica mixta."],
    dibujo: ["Dibujos", "Dibujos de Santiago Azcuy, muchos hechos en viaje."],
    encargos: ["Obras hechas por encargo", "Retratos, murales, cuadros y objetos intervenidos que Santiago Azcuy realizó por encargo."],
    pedir: ["Encargar un cuadro, retrato o mural", "Encargá una pintura, un retrato, un dibujo o un mural a Santiago Azcuy. Contale la idea en tres pasos y te responde él."],
    contacto: ["Contacto", "Escribile a Santiago Azcuy por WhatsApp: compra de obras, encargos, exposiciones, prensa y música."],
    sobre: ["Sobre el artista", "Santiago Azcuy: pintura, dibujo, música y arquitectura. Una obra atravesada por lo cósmico y lo místico."],
    musica: ["Música: álbumes y videoclips", "La música de Santiago Azcuy: álbumes completos, videoclips y presentaciones."],
    arquitectura: ["Proyectos de arquitectura", "Proyectos de arquitectura de Santiago Azcuy."],
  },
  en: {
    inicio: ["Santiago Azcuy, artist: original paintings and commissions", "Original paintings by Argentine artist Santiago Azcuy: figurative and abstract works for sale, murals and commissioned portraits. Direct contact on WhatsApp."],
    galeria: ["Gallery of original paintings and drawings", "Works by Santiago Azcuy: figurative and abstract paintings, drawings and commissioned pieces."],
    figurativo: ["Figurative paintings", "Figurative paintings by Santiago Azcuy: landscape, celestial bodies, nature and spiritual symbolism."],
    abstracto: ["Abstract paintings", "Original abstract paintings by Santiago Azcuy, in acrylic and mixed media."],
    dibujo: ["Drawings", "Drawings by Santiago Azcuy, many of them made while travelling."],
    encargos: ["Commissioned works", "Portraits, murals, paintings and customised objects Santiago Azcuy made on commission."],
    pedir: ["Commission a painting, portrait or mural", "Commission a painting, portrait, drawing or mural from Santiago Azcuy. Share your idea in three steps and he will reply."],
    contacto: ["Contact", "Message Santiago Azcuy on WhatsApp: buying works, commissions, exhibitions, press and music."],
    sobre: ["About the artist", "Santiago Azcuy: painting, drawing, music and architecture. A body of work run through by the cosmic and the mystical."],
    musica: ["Music: albums and videos", "Music by Santiago Azcuy: full albums, videos and performances."],
    arquitectura: ["Architecture projects", "Architecture projects by Santiago Azcuy."],
  },
} as const;

export type PaginaSeo = keyof (typeof TEXTOS)["es"];

export function metaPagina(lang: Lang, pagina: PaginaSeo, path: string): Metadata {
  const [titulo, descripcion] = TEXTOS[lang][pagina];
  return meta({ lang, path, titulo, descripcion, absoluto: pagina === "inicio" });
}

const TIPO = {
  es: { figurativo: "pintura original", abstracto: "pintura abstracta original", dibujo: "dibujo original", encargo: "obra por encargo" },
  en: { figurativo: "original painting", abstracto: "original abstract painting", dibujo: "original drawing", encargo: "commissioned work" },
} as const;

const tipoDe = (o: Obra, lang: Lang) => TIPO[lang][o.es_encargo ? "encargo" : o.categoria];

export function metaObra(o: Obra, lang: Lang): Metadata {
  const tipo = tipoDe(o, lang);
  const medidas = o.ancho_cm && o.alto_cm ? ` ${o.ancho_cm} × ${o.alto_cm} cm` : "";
  const precio = precioVisible(o, lang);
  const detalle = [ficha(o), precio].filter(Boolean).join(" · ");
  const descripcion = [
    o.descripcion?.slice(0, 110),
    `“${o.titulo}”, ${tipo} ${lang === "es" ? "de" : "by"} Santiago Azcuy.`,
    detalle && `${detalle}.`,
    precio && (lang === "es" ? "Compra directa por WhatsApp." : "Buy directly on WhatsApp."),
  ].filter(Boolean).join(" ");
  // La "md" y no la "lg": alcanza para la vista previa y pesa mucho menos.
  const ancho = Math.min(900, o.imagen_w);
  return meta({
    lang,
    path: `/galeria/${o.slug}`,
    titulo: `${o.titulo}, ${tipo}${medidas}`,
    descripcion,
    imagen: { url: url(o.imagen, "md"), width: ancho, height: Math.round((ancho * o.imagen_h) / o.imagen_w), alt: o.titulo },
  });
}

const ARTISTA = { "@type": "Person", "@id": `${SITIO}/#artista`, name: "Santiago Azcuy", url: SITIO };

export const jsonArtista = (lang: Lang) => ({
  "@context": "https://schema.org",
  "@graph": [
    { ...ARTISTA, jobTitle: lang === "es" ? "Artista plástico" : "Visual artist", sameAs: [CANAL_YOUTUBE, `https://open.spotify.com/artist/${SPOTIFY_ARTISTA}`] },
    { "@type": "WebSite", "@id": `${SITIO}/#sitio`, url: SITIO, name: "Santiago Azcuy", inLanguage: ["es", "en"], publisher: { "@id": `${SITIO}/#artista` } },
  ],
});

/** Obra con medidas, tecnica y autor; con oferta solo si el precio esta a la vista. */
export function jsonObra(o: Obra, lang: Lang, grupo: { path: string; titulo: string }, galeria: string) {
  const pagina = absoluta(lang, `/galeria/${o.slug}`);
  const cm = Number(o.ancho_cm) > 0 && Number(o.alto_cm) > 0 ? enCm(o) : null;
  const medida = (n: number) => ({ "@type": "QuantitativeValue", value: Math.round(n), unitCode: "CMT" });
  const enVenta = precioVisible(o, lang) !== null;
  const migas = [
    { nombre: galeria, item: absoluta(lang, "/galeria") },
    { nombre: grupo.titulo, item: absoluta(lang, grupo.path) },
    { nombre: o.titulo, item: pagina },
  ];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": enVenta ? ["VisualArtwork", "Product"] : "VisualArtwork",
        "@id": `${pagina}#obra`,
        url: pagina,
        name: o.titulo,
        description: o.descripcion ?? `${o.titulo}, ${tipoDe(o, lang)} ${lang === "es" ? "de" : "by"} Santiago Azcuy. ${ficha(o)}`.trim(),
        image: url(o.imagen, "lg"),
        creator: ARTISTA,
        ...(o.tecnica && { artMedium: o.tecnica }),
        ...(o.anio && { dateCreated: String(o.anio) }),
        ...(cm && { width: medida(cm.w), height: medida(cm.h) }),
        ...(enVenta && {
          offers: { "@type": "Offer", url: pagina, price: Number(o.precio), priceCurrency: o.moneda, availability: "https://schema.org/InStock", seller: ARTISTA },
        }),
      },
      { "@type": "BreadcrumbList", itemListElement: migas.map((m, i) => ({ "@type": "ListItem", position: i + 1, name: m.nombre, item: m.item })) },
    ],
  };
}
