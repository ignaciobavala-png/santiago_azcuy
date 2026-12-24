import {
  AmbientLight,
  BoxGeometry,
  Color,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SpotLight,
  SRGBColorSpace,
  TextureLoader,
  WebGLRenderer,
} from "three";

/**
 * El cuadro colgado en una pared, a tamano real (1 unidad = 1 metro), con la
 * camara a la altura de los ojos. De lejos se lo mira de costado y se ve el
 * espesor del bastidor; de cerca el arrastre pasa a recorrer la tela.
 *
 * Este archivo se importa recien al abrir el visor: three no pesa en la ficha.
 */

export type Visor = {
  /** factor < 1 acerca, > 1 aleja. */
  zoom: (factor: number) => void;
  /** Un paso al costado (o arriba/abajo), en fracciones de lo que se ve. */
  paso: (x: number, y: number) => void;
  destruir: () => void;
};

const FOV = 40;
const ESPESOR = 0.035;
/** Cuantos pixeles de pantalla puede llegar a ocupar uno de la foto. */
const AUMENTO_MAX = 4;

const limitar = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export async function crearVisor(
  lienzo: HTMLCanvasElement,
  opciones: { imagen: string; ancho: number; alto: number; quieto: boolean; alMover: (metros: number) => void },
): Promise<Visor> {
  const { ancho: w, alto: h, quieto, alMover } = opciones;
  const textura = await new TextureLoader().loadAsync(opciones.imagen);
  const renderer = new WebGLRenderer({ canvas: lienzo, antialias: true });
  textura.colorSpace = SRGBColorSpace;
  textura.anisotropy = renderer.capabilities.getMaxAnisotropy();
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const escena = new Scene();
  escena.background = new Color("#0e0d0c");
  const camara = new PerspectiveCamera(FOV, 1, 0.005, 60);
  const lado = Math.max(w, h);

  const muro = new Mesh(new PlaneGeometry(40, 20), new MeshStandardMaterial({ color: "#a59c90", roughness: 1, dithering: true }));
  muro.receiveShadow = true;
  const altura = Math.max(1.5, h / 2 + 0.45);
  const piso = new Mesh(new PlaneGeometry(40, 24), new MeshStandardMaterial({ color: "#5b4a3b", roughness: 0.9, dithering: true }));
  piso.rotation.x = -Math.PI / 2;
  piso.position.set(0, -altura, 12);
  piso.receiveShadow = true;

  // El frente va sin iluminar: los colores de la obra son los de la foto.
  const canto = new MeshStandardMaterial({ color: "#d8d0c2", roughness: 0.95 });
  const frente = new MeshBasicMaterial({ map: textura, toneMapped: false });
  const cuadro = new Mesh(new BoxGeometry(w, h, ESPESOR), [canto, canto, canto, canto, frente, canto]);
  cuadro.position.z = ESPESOR / 2 + 0.012;
  cuadro.castShadow = true;
  const caraZ = ESPESOR + 0.012;

  const foco = new SpotLight("#fff1dc", 3.4, 0, 0.62, 0.95, 0);
  foco.position.set(-lado * 0.35, h / 2 + lado * 1.5 + 0.5, lado * 1.9 + 0.9);
  foco.castShadow = true;
  foco.shadow.mapSize.set(2048, 2048);
  foco.shadow.camera.near = 0.2;
  foco.shadow.camera.far = 30;
  foco.shadow.radius = 2;
  foco.shadow.bias = -0.0005;
  escena.add(muro, piso, cuadro, foco, foco.target, new AmbientLight("#cfd6e6", 0.28));

  const tan = Math.tan((FOV * Math.PI) / 360);
  let dMin = 0.1, dJusta = 1, dMax = 3;
  const meta = { x: 0, y: 0, d: 0, giro: 0, alza: 0 };
  const pos = { ...meta };
  let cuadroPendiente = 0;
  let ultimo = 0;

  /** 1 a distancia de mirar el cuadro entero, 0 con la nariz en la tela. */
  const lejania = (d: number) => limitar((d - dMin) / (dJusta - dMin), 0, 1);

  function acotar() {
    meta.d = limitar(meta.d, dMin, dMax);
    const cerca = 1 - lejania(meta.d) ** 2;
    meta.x = limitar(meta.x, (-w / 2) * cerca, (w / 2) * cerca);
    meta.y = limitar(meta.y, (-h / 2) * cerca, (h / 2) * cerca);
    meta.giro = limitar(meta.giro, -0.75, 0.75);
    meta.alza = limitar(meta.alza, -0.12, 0.35);
  }

  function dibujar(ahora: number) {
    cuadroPendiente = 0;
    // Tras una pausa el primer paso cuenta como un cuadro normal, no un salto.
    const dt = Math.min(0.05, ultimo ? (ahora - ultimo) / 1000 : 0.016);
    const k = quieto ? 1 : 1 - Math.exp(-dt * 6);
    let falta = 0;
    for (const c of ["x", "y", "d", "giro", "alza"] as const) {
      pos[c] += (meta[c] - pos[c]) * k;
      falta = Math.max(falta, Math.abs(meta[c] - pos[c]));
    }
    const f = lejania(pos.d);
    const giro = pos.giro * f;
    const alza = pos.alza * f;
    camara.position.set(
      pos.x + Math.sin(giro) * Math.cos(alza) * pos.d,
      pos.y + Math.sin(alza) * pos.d,
      caraZ + Math.cos(giro) * Math.cos(alza) * pos.d,
    );
    camara.lookAt(pos.x, pos.y, caraZ);
    renderer.render(escena, camara);
    alMover(pos.d);
    ultimo = ahora;
    if (falta > 0.0002) pedir();
    else ultimo = 0;
  }

  function pedir() {
    if (!cuadroPendiente) cuadroPendiente = requestAnimationFrame(dibujar);
  }

  function medir() {
    const W = Math.max(1, lienzo.clientWidth), H = Math.max(1, lienzo.clientHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(W, H, false);
    camara.aspect = W / H;
    camara.updateProjectionMatrix();
    dJusta = Math.max(h / 0.72, w / 0.84 / camara.aspect) / (2 * tan);
    dMax = dJusta * 2.1;
    dMin = Math.min(dJusta * 0.5, (H * h) / (2 * tan * AUMENTO_MAX * textura.image.height));
    acotar();
    pedir();
  }

  /** Acerca hacia un punto de la pantalla (en -1..1), que queda en su lugar. */
  function zoom(factor: number, nx = 0, ny = 0) {
    const antes = meta.d;
    meta.d = limitar(antes * factor, dMin, dMax);
    meta.x += nx * tan * camara.aspect * (antes - meta.d);
    meta.y += ny * tan * (antes - meta.d);
    acotar();
    pedir();
  }

  function mover(dx: number, dy: number) {
    const f = lejania(meta.d);
    const porPixel = (2 * tan * meta.d) / lienzo.clientHeight;
    meta.giro -= dx * 0.004 * f;
    meta.alza += dy * 0.003 * f;
    meta.x -= dx * porPixel * (1 - f * f);
    meta.y += dy * porPixel * (1 - f * f);
    acotar();
    pedir();
  }

  const enPantalla = (x: number, y: number): [number, number] => {
    const r = lienzo.getBoundingClientRect();
    return [((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2];
  };

  // Un dedo o el mouse mueve; dos dedos acercan.
  const dedos = new Map<number, { x: number; y: number }>();
  let recorrido = 0;
  let multiple = false;
  const separacion = () => {
    const [a, b] = [...dedos.values()];
    return { dist: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  };

  const corte = new AbortController();
  const { signal } = corte;
  lienzo.addEventListener("wheel", (e) => {
    e.preventDefault();
    const px = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    zoom(Math.exp(limitar(px, -120, 120) * (e.ctrlKey ? 0.01 : 0.0018)), ...enPantalla(e.clientX, e.clientY));
  }, { signal, passive: false });
  lienzo.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    lienzo.setPointerCapture(e.pointerId);
    if (dedos.size === 0) {
      recorrido = 0;
      multiple = false;
    }
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedos.size > 1) multiple = true;
  }, { signal });
  lienzo.addEventListener("pointermove", (e) => {
    const previo = dedos.get(e.pointerId);
    if (!previo) return;
    const dx = e.clientX - previo.x, dy = e.clientY - previo.y;
    if (dedos.size === 2) {
      const a = separacion();
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const b = separacion();
      zoom(a.dist / Math.max(1, b.dist), ...enPantalla(b.x, b.y));
      mover(b.x - a.x, b.y - a.y);
      return;
    }
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    recorrido += Math.abs(dx) + Math.abs(dy);
    if (dedos.size === 1) mover(dx, dy);
  }, { signal });
  lienzo.addEventListener("pointerup", (e) => {
    // Un toque sin arrastre es "acercate aca"; ya encima de la tela, vuelve.
    if (dedos.delete(e.pointerId) && !multiple && recorrido < 6) {
      if (meta.d < dMin * 1.3) zoom(dJusta / meta.d);
      else zoom(0.45, ...enPantalla(e.clientX, e.clientY));
    }
  }, { signal });
  lienzo.addEventListener("pointercancel", (e) => void dedos.delete(e.pointerId), { signal });

  medir();
  // Se entra desde el fondo de la sala, un poco de costado, y se camina hacia el cuadro.
  Object.assign(meta, { d: dJusta, giro: 0, alza: 0 });
  Object.assign(pos, quieto ? meta : { ...meta, d: dMax, giro: -0.5, alza: 0.06 });
  const observador = new ResizeObserver(medir);
  observador.observe(lienzo);
  pedir();

  return {
    zoom: (f) => zoom(f),
    paso: (x, y) => mover(-x * lienzo.clientHeight, y * lienzo.clientHeight),
    destruir() {
      corte.abort();
      observador.disconnect();
      cancelAnimationFrame(cuadroPendiente);
      for (const m of [muro, piso, cuadro]) {
        m.geometry.dispose();
        for (const mat of [m.material].flat()) mat.dispose();
      }
      textura.dispose();
      foco.dispose();
      renderer.dispose();
    },
  };
}
