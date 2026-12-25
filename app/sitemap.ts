import type { MetadataRoute } from "next";
import { obras } from "@/lib/consultas";
import { IDIOMAS } from "@/lib/i18n";
import { url } from "@/lib/media";
import { proyectos } from "@/lib/proyectos";
import { absoluta } from "@/lib/seo";

export const revalidate = 3600;

const SECCIONES = [
  "/", "/galeria", "/galeria?categoria=figurativo", "/galeria?categoria=abstracto",
  "/galeria?categoria=dibujo", "/galeria?categoria=encargos", "/encargos", "/sobre", "/contacto", "/libro", "/musica", "/arquitectura",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [lista, arq] = await Promise.all([obras(), proyectos()]);
  const paginas: { path: string; images?: string[] }[] = [
    ...SECCIONES.map((path) => ({ path })),
    ...arq.map((p) => ({ path: `/arquitectura/${p.slug}` })),
    ...lista.map((o) => ({ path: `/galeria/${o.slug}`, images: [url(o.imagen, "lg")] })),
  ];
  return paginas.flatMap(({ path, images }) =>
    IDIOMAS.map((lang) => ({
      url: absoluta(lang, path),
      alternates: { languages: { es: absoluta("es", path), en: absoluta("en", path), "x-default": absoluta("es", path) } },
      ...(images && { images }),
    })),
  );
}
