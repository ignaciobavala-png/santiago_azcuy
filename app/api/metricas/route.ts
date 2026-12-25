import { admin } from "@/lib/admin/cliente";

const ORIGENES = ["google", "instagram", "facebook", "whatsapp", "youtube", "bing", "directo", "otro"];
const RUTA = /^\/(?:[a-z]+(?:\/[a-z0-9-]{1,120})?)?$/;

/** Suma uno. La funcion de la base descarta las fichas de obras que no existen. */
export async function POST(req: Request) {
  const nada = new Response(null, { status: 204 });
  const desde = req.headers.get("origin");
  if (desde && new URL(desde).host !== req.headers.get("host")) return nada;

  const crudo = await req.text();
  if (crudo.length > 300) return nada;
  let dato: { tipo?: unknown; donde?: unknown } | null = null;
  try { dato = JSON.parse(crudo); } catch { return nada; }
  const { tipo, donde } = dato ?? {};
  if (typeof donde !== "string") return nada;
  const valido = tipo === "origen" ? ORIGENES.includes(donde) : (tipo === "visita" || tipo === "whatsapp") && RUTA.test(donde);
  if (!valido) return nada;

  const { error } = await admin().rpc("sumar_metrica", { p_tipo: tipo, p_donde: donde });
  if (error) console.error("[metricas] no se pudo sumar:", error.message);
  return nada;
}
