/** Destino de los archivos sueltos que no existen (ver rewrites en next.config.ts). */
export const GET = () => new Response("No existe", { status: 404 });
