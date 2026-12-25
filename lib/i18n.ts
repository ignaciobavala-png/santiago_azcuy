/**
 * El español vive sin prefijo y el inglés bajo /en, igual que ivavala.com.
 * Un `proxy.ts` reescribe (no redirige) todo lo que no arranca con /en hacia
 * /es, asi que el segmento [lang] siempre existe para el router pero la URL
 * que ve el visitante sigue siendo limpia.
 */
export const IDIOMAS = ["es", "en"] as const;
export type Lang = (typeof IDIOMAS)[number];

export const esIdioma = (v: string): v is Lang =>
  (IDIOMAS as readonly string[]).includes(v);

/** Prefija una ruta interna con el idioma. `ruta("en", "/galeria") -> "/en/galeria"` */
export const ruta = (lang: Lang, path: string) =>
  lang === "es" ? path : path === "/" ? "/en" : `/en${path}`;

/** La contraria de la actual, para el conmutador ES/EN. */
export const otro = (lang: Lang): Lang => (lang === "es" ? "en" : "es");

/**
 * Quita el prefijo /en de un pathname para poder reconstruirlo en el otro
 * idioma sin perder en que pagina estaba el visitante.
 */
export const sinPrefijo = (pathname: string) =>
  pathname === "/en" ? "/" : pathname.replace(/^\/en(?=\/)/, "") || "/";

const es = {
  nav: {
    obras: "Galería",
    encargos: "Encargos",
    carrito: "Carrito",
    musica: "Música",
    libro: "Novela",
    arquitectura: "Arquitectura",
    sobre: "Sobre",
    contacto: "Contacto",
    abrirMenu: "Abrir el menú",
    cerrarMenu: "Cerrar el menú",
    cambiarIdioma: "Read in English",
  },
  home: {
    statement:
      "Pintura, dibujo, música y arquitectura. Una obra atravesada por lo cósmico y lo místico.",
    verObras: "Ver la galería ({n} obras) →",
  },
  obras: {
    titulo: "Galería",
    vacio: "No hay obras que combinen esos filtros.",
    cuentaUna: "{n} obra",
    cuentaVarias: "{n} obras",
    todo: "Todo",
    categoria: "Categoría",
    tecnica: "Técnica",
    medidas: "Medidas",
    anio: "Año",
    origen: "Origen",
    encargo: "Por encargo",
    estado: "Estado",
    disponible: "Disponible",
    vendido: "Vendido",
    noDisponible: "No disponible",
    consultar: "Consultar por esta obra",
    comprar: "Comprar por WhatsApp",
    mas: "Más {categoria}",
    sala: "Sala de obras",
    salaAyuda: "Obras a escala entre sí",
    salaAnterior: "Obra anterior",
    salaSiguiente: "Obra siguiente",
    periodo: "Filtrar por período",
    periodoReciente: "Desde 2023",
    periodoAntes: "Hasta 2015",
    periodoSin: "Sin fecha",
    verMas: "Ver más obras",
    mostrando: "{n} de {total}",
    acercarse: "Acercarse a la obra",
    visorDistancia: "A {n} de la obra",
    visorAyuda: "Tocá la obra o usá la rueda para acercarte. Arrastrá para moverte.",
    visorAlejar: "Alejarse",
    visorCerrar: "Cerrar",
    categorias: { figurativo: "Figurativo", abstracto: "Abstracto", dibujo: "Dibujo", encargos: "Por encargo" },
  },
  encargos: {
    titulo: "Proyectos por Encargo",
    bajada: "Contale a Santiago qué tenés en mente. Son tres pasos y te responde él.",
    directo: "Prefiero hablarlo por WhatsApp →",
    comoTitulo: "Cómo se trabaja un encargo",
    hechas: "Obra hecha por encargo",
    pasoDe: "Paso {n} de {total}",
    paso1: "¿Qué te gustaría encargar?",
    paso2: "Contanos la idea",
    paso2Ejemplo: "Un retrato, un mural para el living, un paisaje… Si sabés las medidas aproximadas, sumalas.",
    paso3: "¿A quién le respondemos?",
    destinoOpcional: "¿Para dónde es? (opcional)",
    seguir: "Seguir",
    atras: "Atrás",
    intro:
      "Este formulario está destinado a la recepción de solicitudes para la realización de obras y proyectos artísticos por encargo.",
    evaluacion:
      "Cada propuesta se evalúa de manera individual considerando su alcance, características técnicas, dimensiones, plazos de ejecución y requerimientos específicos. Una vez recibida la información, se elabora una propuesta y su correspondiente cotización.",
    recibe:
      "Pinturas · Dibujos · Diseño de Marca · Murales · Arte Digital · Proyectos expositivos",
    campos: {
      nombre: "Nombre y apellido",
      whatsapp: "Whatsapp de contacto",
      adjuntos: "Adjuntar imágenes",
      adjuntosAyuda:
        "Hasta 8 imágenes. Se comprimen solas antes de subir: no hace falta prepararlas.",
      sumar: "Sumar imágenes",
      quitar: "Quitar",
    },
    opciones: {
      tipos: {
        pintura: "Pintura",
        dibujo: "Dibujo",
        diseno: "Diseño",
        mural: "Mural",
        exposicion: "Exposición",
        otro: "Otro",
      },
      destinos: {
        residencia: "Residencia particular",
        comercial: "Espacio comercial",
        institucion: "Institución",
        publico: "Espacio público",
        galeria: "Galería",
        otro: "Otro",
      },
    },
    enviar: "Enviar solicitud",
    enviando: "Enviando…",
    exitoTitulo: "Recibimos tu solicitud",
    exitoTexto:
      "La vamos a evaluar y, si es viable, nos comunicamos para continuar con la propuesta y la cotización.",
    cierre:
      "Una vez recibida la solicitud, la información será evaluada y, de ser viable, se establecerá contacto para continuar con el desarrollo de la propuesta y la cotización correspondiente.",
    errorCorto: "Contá un poco más sobre el proyecto.",
    errorNombre: "Falta tu nombre.",
    errorWhatsapp: "Falta un WhatsApp para responderte.",
    errorEnvio: "No se pudo enviar la solicitud. Probá de nuevo en un momento.",
  },
  musica: {
    titulo: "Música",
    escuchar: "Escuchar en Spotify",
    albumes: "Álbumes completos",
    albumesNota: "Cada uno se escucha entero, sin cortes.",
    clips: "Videoclips",
    temas: "Temas y presentaciones",
    verCanal: "Ver el canal completo en YouTube →",
    verSpotify: "Ver el perfil en Spotify →",
    reproducir: "Reproducir «{titulo}»",
    cargando: "Cargando el reproductor…",
  },
  libro: {
    titulo: "El Aprendiz",
    etiqueta: "Novela · Editorial Dunken, 2023",
    subtitulo: "Ciudad Intradorada",
    sinopsis: "Ángel es un muchacho de veintitrés años que decidió emprender un enigmático viaje en busca de las grandes verdades que se ocultan en un antiguo valle en las Montañas del Sur.",
    ficha: "{capitulos} capítulos · {horas} h de audio",
    seguir: "Seguir leyendo",
    puertaLabel: "Seguí leyendo",
    puertaBoton: "Leer",
    puertaNota: "Se guarda solo para avisarte de novedades. Nada más.",
    audioEtiqueta: "Audiolibro",
    audioTitulo: "O que te la lean",
    audioTexto: "El audiolibro completo, sin dejar el mail.",
    fin: "Fin.",
    volverObras: "Ver la galería →",
    puertaTexto: "Dejá tu mail y se abre la novela completa.",
    puertaEjemplo: "tu@mail.com",
    escuchar: "Escuchar desde el prólogo",
    verCapitulos: "Ver los {n} capítulos",
    minutos: "{n} min",
  },
  arq: {
    titulo: "Arquitectura",
    ubicacion: "Ubicación",
    anio: "Año",
    estado: "Estado",
    laminas: "Láminas",
    lamina: "{titulo}, lámina {n}",
  },
  sobre: { titulo: "Sobre", entrar: "Entrar", cierre: "¿Tenés una obra en mente?", frase: "Pintura, dibujo, música y arquitectura. Una obra atravesada por lo cósmico y lo místico." },
  contacto: {
    titulo: "Contacto", pregunta: "¿De qué querés hablar?", ayuda: "Elegí un tema y se abre WhatsApp con el mensaje empezado. Responde Santiago.", redes: "También en",
    motivos: {
      obra: "Me interesa una obra", obraNota: "Disponibilidad, precio y envíos",
      encargo: "Quiero un encargo", encargoNota: "Retratos, murales, diseño",
      expo: "Exposiciones y prensa", expoNota: "Muestras, notas, colaboraciones",
      musica: "Música", musicaNota: "Presentaciones y proyectos",
    },
    mensajes: {
      obra: "Hola Santiago, me interesa una de tus obras. ",
      expo: "Hola Santiago, te escribo por una exposición o nota de prensa. ",
      musica: "Hola Santiago, te escribo por tu música. ",
    },
    mensajeObra: "Hola Santiago, me interesa la obra “{titulo}”.", mensajeCompra: "Hola Santiago, quiero comprar la obra “{titulo}” ({precio}).", mensajeEncargoDirecto: "Hola Santiago, quiero encargarte una obra.", mensajeEncargo: "Hola Santiago, soy {nombre}. Acabo de enviar una solicitud de encargo desde tu web ({tipo})." },
  meta: {
    descripcion:
      "Obra de Santiago Azcuy: pintura, dibujo, música, arquitectura y El Aprendiz.",
  },
  err: {
    titulo: "404",
    texto: "Esta página no existe.",
    volver: "Volver al inicio",
    mientras: "Mientras tanto, ver la galería →",
  },
};

/** El inglés replica la forma del español; TypeScript avisa si falta una clave. */
const en: typeof es = {
  nav: {
    obras: "Gallery",
    encargos: "Commissions",
    carrito: "Cart",
    musica: "Music",
    libro: "Novel",
    arquitectura: "Architecture",
    sobre: "About",
    contacto: "Contact",
    abrirMenu: "Open menu",
    cerrarMenu: "Close menu",
    cambiarIdioma: "Leer en español",
  },
  home: {
    statement:
      "Painting, drawing, music and architecture. A body of work run through by the cosmic and the mystical.",
    verObras: "See the gallery ({n} works) →",
  },
  obras: {
    titulo: "Gallery",
    vacio: "No works match those filters.",
    cuentaUna: "{n} work",
    cuentaVarias: "{n} works",
    todo: "All",
    categoria: "Category",
    tecnica: "Technique",
    medidas: "Size",
    anio: "Year",
    origen: "Origin",
    encargo: "Commission",
    estado: "Status",
    disponible: "Available",
    vendido: "Sold",
    noDisponible: "Not available",
    consultar: "Ask about this work",
    comprar: "Buy on WhatsApp",
    sala: "Exhibition room",
    salaAyuda: "Works shown to scale",
    salaAnterior: "Previous work",
    salaSiguiente: "Next work",
    periodo: "Filter by period",
    periodoReciente: "Since 2023",
    periodoAntes: "Up to 2015",
    periodoSin: "Undated",
    verMas: "See more works",
    mostrando: "{n} of {total}",
    acercarse: "Step closer",
    visorDistancia: "{n} from the work",
    visorAyuda: "Tap the work or scroll to step closer. Drag to move around.",
    visorAlejar: "Step back",
    visorCerrar: "Close",
    mas: "More {categoria}",
    categorias: { figurativo: "Figurative", abstracto: "Abstract", dibujo: "Drawing", encargos: "Commissioned" },
  },
  encargos: {
    titulo: "Commissions",
    bajada: "Tell Santiago what you have in mind. It takes three steps, and he answers himself.",
    directo: "I'd rather talk on WhatsApp →",
    comoTitulo: "How a commission works",
    hechas: "Commissioned work",
    pasoDe: "Step {n} of {total}",
    paso1: "What would you like to commission?",
    paso2: "Tell us the idea",
    paso2Ejemplo: "A portrait, a mural for the living room, a landscape… If you know the approximate size, add it.",
    paso3: "Who should we reply to?",
    destinoOpcional: "Where is it for? (optional)",
    seguir: "Continue",
    atras: "Back",
    intro:
      "This form is for requests to create commissioned artworks and art projects.",
    evaluacion:
      "Each proposal is reviewed individually, considering its scope, technical features, dimensions, timeline and specific requirements. Once the information is received, a proposal and its corresponding quote are prepared.",
    recibe: "Paintings · Drawings · Brand Design · Murals · Digital Art · Exhibition projects",
    campos: {
      nombre: "Full name",
      whatsapp: "WhatsApp",
      adjuntos: "Attach images",
      adjuntosAyuda:
        "Up to 8 images. They are compressed automatically before uploading, so no need to prepare them.",
      sumar: "Add images",
      quitar: "Remove",
    },
    opciones: {
      tipos: {
        pintura: "Painting",
        dibujo: "Drawing",
        diseno: "Design",
        mural: "Mural",
        exposicion: "Exhibition",
        otro: "Other",
      },
      destinos: {
        residencia: "Private residence",
        comercial: "Commercial space",
        institucion: "Institution",
        publico: "Public space",
        galeria: "Gallery",
        otro: "Other",
      },
    },
    enviar: "Send request",
    enviando: "Sending…",
    exitoTitulo: "We received your request",
    exitoTexto:
      "We'll review it and, if viable, get in touch to continue with the proposal and the quote.",
    cierre:
      "Once the request is received, the information will be reviewed and, if viable, we will get in touch to continue developing the proposal and its corresponding quote.",
    errorCorto: "Tell us a bit more about the project.",
    errorNombre: "Please add your name.",
    errorWhatsapp: "Please add a WhatsApp number so we can reply.",
    errorEnvio: "We couldn't send your request. Please try again shortly.",
  },
  musica: {
    titulo: "Music",
    escuchar: "Listen on Spotify",
    albumes: "Full albums",
    albumesNota: "Each one plays end to end, uncut.",
    clips: "Music videos",
    temas: "Tracks and appearances",
    verCanal: "See the full channel on YouTube →",
    verSpotify: "See the Spotify profile →",
    reproducir: "Play “{titulo}”",
    cargando: "Loading the player…",
  },
  libro: {
    titulo: "El Aprendiz",
    etiqueta: "Novel · Editorial Dunken, 2023",
    subtitulo: "Ciudad Intradorada",
    sinopsis: "Ángel is a twenty-three-year-old who sets out on an enigmatic journey in search of the great truths hidden in an ancient valley in the Southern Mountains. Written in Spanish.",
    ficha: "{capitulos} chapters · {horas} h of audio",
    seguir: "Keep reading",
    puertaLabel: "Keep reading",
    puertaBoton: "Read",
    puertaNota: "Kept only to let you know about new work. Nothing else.",
    audioEtiqueta: "Audiobook",
    audioTitulo: "Or have it read to you",
    audioTexto: "The full audiobook in Spanish, no email needed.",
    fin: "The end.",
    volverObras: "See the gallery →",
    puertaTexto: "Leave your email and the full novel opens.",
    puertaEjemplo: "you@mail.com",
    escuchar: "Listen from the prologue",
    verCapitulos: "See all {n} chapters",
    minutos: "{n} min",
  },
  arq: {
    titulo: "Architecture",
    ubicacion: "Location",
    anio: "Year",
    estado: "Status",
    laminas: "Plates",
    lamina: "{titulo}, plate {n}",
  },
  sobre: { titulo: "About", entrar: "Enter", cierre: "Do you have a work in mind?", frase: "Painting, drawing, music and architecture. A body of work run through by the cosmic and the mystical." },
  contacto: {
    titulo: "Contact", pregunta: "What would you like to talk about?", ayuda: "Pick a topic and WhatsApp opens with the message started. Santiago answers himself.", redes: "Also on",
    motivos: {
      obra: "I'm interested in a work", obraNota: "Availability, price and shipping",
      encargo: "I'd like a commission", encargoNota: "Portraits, murals, design",
      expo: "Exhibitions and press", expoNota: "Shows, features, collaborations",
      musica: "Music", musicaNota: "Performances and projects",
    },
    mensajes: {
      obra: "Hi Santiago, I'm interested in one of your works. ",
      expo: "Hi Santiago, I'm writing about an exhibition or press feature. ",
      musica: "Hi Santiago, I'm writing about your music. ",
    },
    mensajeObra: "Hi Santiago, I'm interested in the work “{titulo}”.", mensajeCompra: "Hi Santiago, I'd like to buy the work “{titulo}” ({precio}).", mensajeEncargoDirecto: "Hi Santiago, I'd like to commission a work.", mensajeEncargo: "Hi Santiago, I'm {nombre}. I just sent a commission request from your website ({tipo})." },
  meta: {
    descripcion:
      "The work of Santiago Azcuy: painting, drawing, music, architecture and The Apprentice.",
  },
  err: {
    titulo: "404",
    texto: "This page doesn't exist.",
    volver: "Back to the start",
    mientras: "In the meantime, see the gallery →",
  },
};

const DICC = { es, en };
export type Diccionario = typeof es;

export const t = (lang: Lang): Diccionario => DICC[lang];

/** Formato de miles segun idioma: 70.271 en español, 70,271 en inglés. */
export const miles = (n: number, lang: Lang) => n.toLocaleString(lang === "es" ? "es-AR" : "en-US");

/**
 * Rellena los huecos `{clave}` de una plantilla. Las frases con numeros o
 * titulos adentro se guardan asi, en vez de como funciones, para que Santiago
 * pueda reescribirlas desde el panel sin tocar codigo: lo unico que tiene que
 * respetar es dejar el hueco donde va el dato.
 */
export const fmt = (plantilla: string, vals: Record<string, string | number>) =>
  plantilla.replace(/\{(\w+)\}/g, (hueco, clave) =>
    clave in vals ? String(vals[clave]) : hueco
  );
