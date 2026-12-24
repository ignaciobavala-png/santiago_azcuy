import { cache } from "react";
import { admin } from "@/lib/admin/cliente";

/**
 * Numero cargado en /admin/market, o "" si falta o la base no contesta. Solo
 * server: market_config no tiene acceso anon. Guardar en el panel invalida el
 * sitio, asi que las paginas con revalidate toman el cambio al instante.
 */
export const numeroWhatsApp = cache(async (): Promise<string> => {
  const { data, error } = await admin().from("market_config").select("whatsapp").eq("id", true).maybeSingle();
  if (error) console.error("[whatsapp] no se pudo leer el número:", error.message);
  return data?.whatsapp ?? "";
});
