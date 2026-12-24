import type { Obra } from "./tipos";

/** Obras aptas para la pared: con medidas, y ni diminutas ni gigantes al lado del resto. */
export function obrasDeSala(lista: Obra[], limite = 8): Obra[] {
  // Las destacadas del panel van primero: es la forma de elegir que se cuelga.
  return [...lista.filter((o) => o.destacada), ...lista.filter((o) => !o.destacada)]
    .filter((o) => {
      const largo = Math.max(Number(o.ancho_cm), Number(o.alto_cm));
      return Number(o.ancho_cm) > 0 && Number(o.alto_cm) > 0 && largo >= 60 && largo <= 160;
    })
    .slice(0, limite);
}

/**
 * Tamano real en cm. La ficha no siempre carga ancho y alto en ese orden, asi
 * que el lado largo de la foto manda: el mayor de los dos numeros es el suyo y
 * el otro sale de la proporcion de la imagen, para no deformarla.
 */
export function enCm(o: Obra) {
  const largo = Math.max(Number(o.ancho_cm), Number(o.alto_cm));
  const p = o.imagen_w / o.imagen_h;
  return p >= 1 ? { w: largo, h: largo / p } : { w: largo * p, h: largo };
}
