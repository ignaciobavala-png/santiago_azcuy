/**
 * Normaliza un WhatsApp a solo digitos con codigo de pais, como lo pide wa.me.
 * Los numeros argentinos se aceptan sin codigo (11 5555-5555, 011 5555-5555) y
 * sin el 9 de celular; los de otro pais tienen que venir con +. Devuelve null
 * si no se puede interpretar.
 */
export function normalizarWhatsApp(crudo: string): string | null {
  const conMas = crudo.trim().startsWith("+");
  let n = crudo.replace(/\D/g, "");
  if (!conMas) {
    if (/^0\d{10}$/.test(n)) n = n.slice(1);
    if (/^[1-9]\d{9}$/.test(n)) n = `549${n}`;
    if (!n.startsWith("54")) return null;
  }
  if (n.startsWith("54")) {
    if (/^54[1-8]\d{9}$/.test(n)) n = `549${n.slice(2)}`;
    return /^549[1-9]\d{9}$/.test(n) ? n : null;
  }
  return /^[1-9]\d{7,14}$/.test(n) ? n : null;
}

/** Link a wa.me con el mensaje armado, o null si no hay un numero valido cargado. */
export function whatsappLink(numero: string | null | undefined, mensaje: string): string | null {
  if (!numero || !/^[1-9]\d{7,14}$/.test(numero)) return null;
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}
