import type { ReactNode } from "react";

/**
 * La novela abierta en su primera pagina: el prologo de un lado y el arranque
 * del capitulo 1 del otro, que se apaga donde sigue el pedido del mail
 * (children). En pantallas angostas son dos hojas, una debajo de la otra.
 */
export function LibroAbierto({ libro, prologo, primero, children }: {
  libro: string;
  prologo: { titulo: string; parrafos: string[] };
  primero: { numero: number | null; titulo: string; parrafos: string[] };
  children: ReactNode;
}) {
  return (
    <div className="libro-abierto" lang="es">
      <article className="hoja hoja-izquierda">
        <p className="hoja-cabezal">Santiago Azcuy</p>
        <h2 className="hoja-titulo">{prologo.titulo}</h2>
        <div className="prosa prosa-novela">
          {prologo.parrafos.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </article>
      <article className="hoja hoja-derecha">
        <p className="hoja-cabezal">{libro}</p>
        <h2 className="hoja-titulo">
          {primero.numero !== null && <span className="hoja-numero">{primero.numero}</span>}
          {primero.titulo}
        </h2>
        <div className="prosa prosa-novela hoja-corte">
          {primero.parrafos.map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <div className="hoja-puerta">{children}</div>
      </article>
    </div>
  );
}
