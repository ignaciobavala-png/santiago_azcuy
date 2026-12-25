import Link from "next/link";
import { admin } from "@/lib/admin/cliente";
import { exigirAdmin } from "@/lib/admin/sesion";

export const dynamic = "force-dynamic";

type Fila = { tipo: string; donde: string; cantidad: number };
const PERIODOS = [7, 30, 90];

export default async function PaginaMetricas({ searchParams }: { searchParams: Promise<{ dias?: string }> }) {
  await exigirAdmin();
  const pedido = Number((await searchParams).dias);
  const dias = PERIODOS.includes(pedido) ? pedido : 30;
  const db = admin();
  const [{ data, error }, { data: obras }] = await Promise.all([
    db.rpc("resumen_metricas", { p_dias: dias }),
    db.from("obras").select("slug,titulo,precio,para_venta"),
  ]);
  const filas = (data ?? []) as Fila[];
  const nombre = new Map((obras ?? []).map((o) => [`/galeria/${o.slug}`, o.para_venta && o.precio ? `${o.titulo} · USD ${o.precio}` : o.titulo]));
  const de = (tipo: string) => filas.filter((f) => f.tipo === tipo);
  const suma = (l: Fila[]) => l.reduce((s, f) => s + Number(f.cantidad), 0);
  const toques = new Map(de("whatsapp").map((f) => [f.donde, Number(f.cantidad)]));
  const visitas = new Map(de("visita").map((f) => [f.donde, Number(f.cantidad)]));
  const paginas = [...new Set([...visitas.keys(), ...toques.keys()])].sort((a, b) => (toques.get(b) ?? 0) - (toques.get(a) ?? 0) || (visitas.get(b) ?? 0) - (visitas.get(a) ?? 0));
  const celda = "border-b border-linea py-2.5 pr-6 text-left";

  return (
    <main className="mx-auto max-w-[1600px] px-5 py-10 md:px-8">
      <h1 className="titular">Métricas</h1>
      <nav className="mt-4 flex gap-5">
        {PERIODOS.map((n) => (
          <Link key={n} href={`/admin/metricas?dias=${n}`} aria-current={n === dias ? "page" : undefined} className={`etiqueta ${n === dias ? "underline underline-offset-8" : "text-tinta-media hover:text-tinta"}`}>{n} días</Link>
        ))}
      </nav>
      {error ? (
        <p className="mt-10">Todavía no se puede leer el conteo. Falta correr la migración de métricas en Supabase.</p>
      ) : filas.length === 0 ? (
        <p className="mt-10 text-tinta-media">Todavía no hay visitas contadas en este período.</p>
      ) : (
        <>
          <p className="mt-8 text-xl">{suma(de("whatsapp"))} toques a WhatsApp en {suma(de("visita"))} páginas vistas</p>
          <div className="mt-10 grid gap-12 lg:grid-cols-[2fr_1fr]">
            <table className="w-full self-start text-sm">
              <thead><tr className="etiqueta text-tinta-media"><th className={celda}>Página</th><th className={celda}>Vistas</th><th className={celda}>WhatsApp</th></tr></thead>
              <tbody>{paginas.slice(0, 60).map((p) => <tr key={p}><td className={celda}>{nombre.get(p) ?? (p === "/" ? "Portada" : p)}</td><td className={celda}>{visitas.get(p) ?? 0}</td><td className={celda}>{toques.get(p) ?? 0}</td></tr>)}</tbody>
            </table>
            <table className="w-full self-start text-sm">
              <thead><tr className="etiqueta text-tinta-media"><th className={celda}>Desde dónde llegan</th><th className={celda}>Entradas</th></tr></thead>
              <tbody>{de("origen").map((f) => <tr key={f.donde}><td className={`${celda} capitalize`}>{f.donde}</td><td className={celda}>{f.cantidad}</td></tr>)}</tbody>
            </table>
          </div>
        </>
      )}
    </main>
  );
}
