"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Columns2, Columns3, CornerDownRight, Expand, Maximize2, Mic2, Minus, Music2, Music4, Plus, RotateCcw, Shrink, SlidersHorizontal, Square, TextQuote, X } from "lucide-react";

import { estrofasDe } from "@/lib/letras";

import SeccionRepartida from "@/components/sheets/SeccionRepartida";
import SelectorColoresSeccion, { usePaletaSecciones } from "@/components/sheets/ColoresSeccion";
import Pentagrama from "@/components/sheets/Pentagrama";
import Reproductor from "@/components/sheets/Reproductor";
import { parsearMelodia, tramosDe } from "@/lib/melodia";
import { semitonosQueSuenan, type Momento } from "@/lib/reproduccion";
import { ChordPopoverProvider } from "@/components/sheets/ChordPopover";
import { cn } from "@/lib/utils";
import { parseSections } from "@/lib/sections";
import { esMenor, notasDeEscala, transposeContent } from "@/lib/music";
import { tonoLeido } from "@/lib/tonoLeido";
import {
  TRANSPOSITORES,
  TRANSPOSITOR_POR_DEFECTO,
  guardarTranspositor,
  leerTranspositor,
  semitonosDe,
} from "@/lib/transpositores";
import type { PresentSong } from "@/types";


type Props = {
  title:    string;
  songs:    PresentSong[];
  backHref: string;
  /**
   * Dirección de salida armada CON LA CANCIÓN QUE SE ESTÁ VIENDO (O-40).
   *
   * Isaac: «si la primera canción fue "x" y en la pantalla quedamos en la "y",
   * cuando le demos para salir que nos deje en el modo vista de la "y"». Con
   * `backHref` a secas se volvía siempre a la canción por la que se entró, y
   * después de pasar tres se perdía por dónde ibas.
   *
   * 🔴 Va como DATOS y no como función: esto es componente de cliente y quien
   * lo monta es de servidor, así que una función no se puede pasar.
   *
   * Solo lo usa la pantalla completa de UNA canción. Entrando por «Presentar»
   * desde el culto, la X vuelve al culto y así está bien: allí no se entró por
   * una canción concreta.
   */
  volverPorCancion?: { base: string; sufijo: string };
  /** Canción por la que se empieza. Se usa al abrir una canción concreta del
      catálogo: la lista es la que el músico estaba viendo, pero se arranca en
      la que abrió (O-16). */
  startIndex?: number;
};

// Límites del tamaño de letra: 40% – 800% (el auto-ajuste, hasta 400%).
const MIN_SCALE = 0.4;
// 🔴 SUBIDO de 2 a 4 el 2026-09-01, y lo pidio Isaac con «Avivamiento»: *«por
// mas que quiera que se ponga grande para aprovechar el tamano de la pantalla y
// la poca estructura que tiene, no se pone mas grande»*.
//
// Tenia razon y el numero lo explica: una cancion corta cabe de sobra, asi que
// el auto-ajuste queria crecer — y **chocaba contra este techo**, dejando media
// pantalla vacia. El techo no protegia de nada: el auto-ajuste ya para solo
// cuando el contenido llena el alto, y ademas itera hasta converger.
//
// 🔴 Y SUBIDO otra vez, de 4 a 8, el 2026-11-04 (O-101), pero SOLO para los
// botones −/+ del musico: *«extiendas el limite de la letra para poder agrandar
// mas»*. El auto-ajuste se queda en 4 (`MAX_AUTO`): nadie pidio que las
// canciones se ABRAN mas grandes, solo poder agrandarlas a mano.
const MAX_SCALE = 8;
const MAX_AUTO = 4;

// ─────────────────────────────────────────────────────────────
// Tamaño de letra guardado, POR CANCIÓN y POR MÚSICO.
//
// Se guarda en el navegador de cada uno (no en la base de datos) por dos
// motivos: cada músico lo quiere a su manera, y el tamaño que hace falta
// depende de la pantalla —no es lo mismo una tablet que un móvil que un PC—.
// Así también funciona para lectores y músicos, que no tienen permiso para
// escribir en las canciones.
// ─────────────────────────────────────────────────────────────
const CLAVE_TAMANOS = "presentacion-tamanos";

// ─────────────────────────────────────────────────────────────
// Qué se está leyendo: los acordes, la letra (J.4) o la melodía (O-57 · R.4).
//
// 📌 Es UN botón que va rotando, no tres. Se lee tocando y con una mano
// ocupada: tres botones en esa barra serían tres sitios donde mirar.
type Modo = "acordes" | "letra" | "melodia";

/**
 * El siguiente modo QUE ESTA CANCIÓN TIENE.
 *
 * 🔴 Salta los que no existen aquí a proposito: *un botón que lleva a una
 * pantalla vacía es peor que no tenerlo*. Si la canción no tiene melodía
 * escrita, la rotación va acordes → letra → acordes y ya.
 */
function siguienteModo(actual: Modo, hayLetra: boolean, hayMelodia: boolean): Modo {
  const orden: Modo[] = ["acordes", "letra", "melodia"];
  const tiene = (m: Modo) => m === "acordes" || (m === "letra" ? hayLetra : hayMelodia);
  const desde = orden.indexOf(actual);
  for (let i = 1; i <= orden.length; i++) {
    const m = orden[(desde + i) % orden.length];
    if (tiene(m)) return m;
  }
  return "acordes";
}

/** Lo que dice el botón: a dónde lleva. */
function etiquetaModo(m: Modo): string {
  return m === "acordes" ? "Ver los acordes" : m === "letra" ? "Ver la letra" : "Ver la melodía";
}

// Cómo se recorren las secciones cuando hay más de una columna (O-26).
//
//   "filas"    → izquierda, derecha, y luego la fila de abajo  (A B / C D)
//   "columnas" → la primera columna entera de arriba abajo, y
//                después la segunda                            (A C / B D)
//
// Lo pidió un músico del grupo de alabanza: según cómo esté escrita la canción,
// una de las dos se lee mucho mejor. Se guarda en el navegador de cada uno,
// igual que el tamaño de letra: es preferencia de quien lee, no de la canción.
// ─────────────────────────────────────────────────────────────
type Recorrido = "filas" | "columnas";
const CLAVE_RECORRIDO = "presentacion-recorrido";

// ¿Se enseñan las notas de la escala? (O-104) Preferencia de quien lee, como el
// recorrido: el trompetista que la quiere la quiere en todas las canciones.
const CLAVE_ESCALA = "presentacion-escala";

// El aviso de «instala la página» en iPhone sale UNA vez por aparato (O-105).
const CLAVE_AVISO_IPHONE = "presentacion-aviso-iphone";

/** ¿La página está abierta como app instalada (sin las barras del navegador)? */
function abiertaComoApp(): boolean {
  try {
    return (
      window.matchMedia?.("(display-mode: standalone)").matches === true ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true
    );
  } catch {
    return false;
  }
}

function leerRecorrido(): Recorrido {
  if (typeof window === "undefined") return "filas";
  try {
    return localStorage.getItem(CLAVE_RECORRIDO) === "columnas" ? "columnas" : "filas";
  } catch {
    return "filas";
  }
}

function leerTamanos(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_TAMANOS) || "{}");
    return guardado && typeof guardado === "object" ? guardado : {};
  } catch {
    return {};
  }
}

/** Guarda el tamaño de una canción; con `null` lo borra (vuelve al automático). */
function guardarTamano(songId: string, escala: number | null) {
  if (typeof window === "undefined") return;
  try {
    const todos = leerTamanos();
    if (escala === null) delete todos[songId];
    else todos[songId] = escala;
    localStorage.setItem(CLAVE_TAMANOS, JSON.stringify(todos));
  } catch {
    /* almacenamiento lleno o bloqueado: se sigue sin guardar */
  }
}

export default function PresentationView({ title, songs, backHref, startIndex = 0, volverPorCancion }: Props) {
  const [index, setIndex] = useState(startIndex);
  // El tamaño de letra lo decide el auto-ajuste; el usuario puede ajustarlo a
  // mano (40%–200%), lo que desactiva el auto-ajuste para esa canción.
  const [fontScale, setFontScale] = useState(1);
  const [autoFit, setAutoFit] = useState(true);
  const [liveOffset, setLiveOffset] = useState(0); // semitonos manuales (±)
  const [columns, setColumns] = useState<1 | 2 | 3>(2); // 1, 2 ó 3 columnas
  // Se arranca en "filas" y se lee el guardado ya en el navegador: leerlo en el
  // estado inicial rompería el render del servidor (no hay localStorage allí).
  const [recorrido, setRecorrido] = useState<Recorrido>("filas");

  // ── El color de las secciones (O-83) ──────────────────────
  //
  // Otra preferencia de quien lee, como el recorrido y el tamaño: vive en su
  // aparato y arranca apagada. Aquí es donde Carlos lo va a usar — tocando.
  const { paletaId, elegir: elegirPaleta } = usePaletaSecciones();

  // ── El instrumento de quien lee (D-28) ────────────────────
  //
  // Un instrumento en Bb SUENA UN TONO MÁS GRAVE de lo que lee, así que su
  // parte se escribe un tono por encima. Si el trompetista lee el `D` de la
  // página y toca su `D`, suena `C`: un tono por debajo del grupo. Ahora la
  // cuenta la hace la página y él no transpone nada de cabeza.
  //
  // Se arranca en «como suena» y lo guardado se lee ya en el navegador:
  // leerlo en el estado inicial rompería el render del servidor.
  const [transpositor, setTranspositor] = useState(TRANSPOSITOR_POR_DEFECTO);
  useEffect(() => {
    setTranspositor(leerTranspositor());
  }, []);

  function elegirTranspositor(id: string) {
    setTranspositor(id);
    guardarTranspositor(id);
  }

  const desplazamiento = semitonosDe(transpositor);

  // Acordes · letra (J.4) · melodía (O-57 · R.4).
  //
  // 🔴 SE MANTIENE al pasar de canción. Primero se reiniciaba a acordes
  // para no dejar una pantalla vacía si la siguiente no tenía letra, y era
  // el arreglo equivocado: Isaac lo vio cantando un culto entero —«paso a
  // la otra canción y me muestra los acordes, tengo que darle otra vez al
  // botón»—. Quien canta, canta TODO el repertorio.
  //
  // El caso vacío se resuelve abajo, sin perder su elección: si la canción
  // no tiene letra se enseñan los acordes, y en cuanto llega una que sí la
  // tiene, vuelve a salir la letra sola. **La melodía va igual**: el
  // trompetista pasa de canción y sigue leyendo su pentagrama.
  const [modo, setModo] = useState<Modo>("acordes");
  useEffect(() => setRecorrido(leerRecorrido()), []);
  // O-63 · En pantalla completa las barras YA NO SE AUTO-OCULTAN. Ahora
  // RESERVAN su sitio, así que esconderlas no ganaría ni un píxel y en cambio
  // haría saltar el contenido. Con el auto-ocultado se va `pokeChrome`, que era
  // justo lo que le robaba el toque al acorde: el dedo despertaba las barras y
  // el `click` posterior —que llega después del `touchend`— caía en el botón.
  //
  // Lo que no cabe en la cabecera encogida (tono, tamaño, columnas, modo e
  // instrumento) pasa a este panel: se abre a propósito y se cierra.
  const [ajustesAbiertos, setAjustesAbiertos] = useState(false);

  // Pantalla completa real (Fullscreen API) sobre el contenedor de la
  // presentación: al pedir fullscreen sobre la raíz de este componente, el
  // navegador muestra SOLO la presentación y deja la navbar/sidebar del layout
  // fuera por completo.
  const rootRef = useRef<HTMLDivElement>(null);
  const [fsReal, setFsReal] = useState(false);

  // ── «Sin barras»: la pantalla completa donde el navegador no la deja (O-105) ──
  //
  // 🔴 El iPhone NO deja poner en pantalla completa nada que no sea un video:
  // ni `requestFullscreen` ni `webkitRequestFullscreen` existen para un `div`
  // (el iPad sí). Y Chrome en iPhone es Safari por dentro, así que falla igual.
  // Antes el botón no hacía NADA. Ahora, donde no existe, la propia página
  // tapa su cabecera, su menú y su barra de abajo, y se ve igual que la
  // pantalla completa del PC. Lo que no puede quitar son las barras de Safari:
  // para eso está el aviso de instalarla (aprobado por Isaac, 2026-11-14).
  const [sinBarras, setSinBarras] = useState(false);
  // Espejo para los atajos de teclado, que no se re-enganchan en cada cambio.
  const sinBarrasRef = useRef(false);
  const [avisoIphone, setAvisoIphone] = useState(false);

  // Para todo lo que se dibuja, las dos son «pantalla completa».
  const isFullscreen = fsReal || sinBarras;

  // Las notas de la escala (O-104), encendidas o no.
  const [verEscala, setVerEscala] = useState(false);
  useEffect(() => {
    try {
      setVerEscala(localStorage.getItem(CLAVE_ESCALA) === "1");
    } catch {
      /* almacenamiento bloqueado: arranca apagada */
    }
  }, []);
  function alternarEscala() {
    const nuevo = !verEscala;
    setVerEscala(nuevo);
    try {
      localStorage.setItem(CLAVE_ESCALA, nuevo ? "1" : "0");
    } catch {
      /* almacenamiento lleno o bloqueado: se sigue sin guardar */
    }
  }

  // Referencias para medir el espacio disponible vs. el contenido y auto-ajustar.
  const mainRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // 🔴 O-106 · El alto del pie (Anterior/Siguiente), en `--pie-presentacion`.
  // Lo que flota abajo —el «− 100 % + ☾» del teléfono y el iconito «sin
  // internet»— se sube esa cantidad y deja de tapar «Siguiente». Isaac eligió
  // subirlo (2026-12-16) y no esconderlo. Fuera de la presentación la variable
  // no existe y cada uno vuelve a su sitio de siempre.
  const pieRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const pie = pieRef.current;
    if (!pie) return;
    const raiz = document.documentElement;
    const medir = () => raiz.style.setProperty("--pie-presentacion", `${Math.ceil(pie.getBoundingClientRect().height)}px`);
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(pie);
    return () => {
      obs.disconnect();
      raiz.style.removeProperty("--pie-presentacion");
    };
  }, []);
  // Espejo del tamaño actual para el lazo de auto-ajuste (sin re-disparar efecto).
  const scaleRef = useRef(fontScale);
  useEffect(() => {
    scaleRef.current = fontScale;
  }, [fontScale]);
  // Tamaño de ventana: re-dispara el auto-ajuste al rotar/redimensionar.
  const [viewport, setViewport] = useState({ w: 0, h: 0 });

  const song = songs[index];

  // A dónde lleva la X. Si quien montó la pantalla dio una plantilla, se sale
  // por la canción que se está viendo (O-40); si no, por donde se entró.
  const salirA =
    volverPorCancion && song?.id
      ? `${volverPorCancion.base}/${song.id}${volverPorCancion.sufijo}`
      : backHref;
  const total = songs.length;

  const go = useCallback(
    (dir: -1 | 1) => {
      setIndex((i) => {
        const next = i + dir;
        if (next < 0 || next >= total) return i;
        return next;
      });
      setLiveOffset(0); // reinicia la transposición manual al cambiar de canción
      // El tamaño lo decide el efecto de más abajo: si la canción nueva tiene
      // uno guardado se respeta, y si no, se vuelve al ajuste automático.
    },
    [total]
  );

  // Entra en «sin barras» (O-105) y, la primera vez, avisa de que instalada
  // ocupa TODA la pantalla. Si ya está instalada, no hay nada que avisar.
  // 🔴 El aviso habla del iPhone, así que SOLO sale donde la pantalla completa
  // no existe (`conAviso`). Si un navegador la tiene pero la niega —le pasa a
  // Brave sin ventana, y puede pasar en un PC—, se esconden las barras igual
  // pero sin decirle a nadie «En iPhone…». Lo cazó una captura del PC.
  const entrarSinBarras = useCallback((conAviso: boolean) => {
    sinBarrasRef.current = true;
    setSinBarras(true);
    if (!conAviso || abiertaComoApp()) return;
    try {
      if (localStorage.getItem(CLAVE_AVISO_IPHONE) === "1") return;
      localStorage.setItem(CLAVE_AVISO_IPHONE, "1");
    } catch {
      /* sin almacenamiento: se avisa, mejor de más que nunca */
    }
    setAvisoIphone(true);
  }, []);

  const salirSinBarras = useCallback(() => {
    sinBarrasRef.current = false;
    setSinBarras(false);
    setAvisoIphone(false);
    setAjustesAbiertos(false);
  }, []);

  // Entrar/salir de pantalla completa (con prefijos para Safari antiguo). Donde
  // el navegador no la deja —iPhone—, «sin barras» (O-105).
  const toggleFullscreen = useCallback(() => {
    const el = rootRef.current as any;
    const doc = document as any;
    const fsElement =
      document.fullscreenElement || doc.webkitFullscreenElement || null;
    if (fsElement) {
      const exit = document.exitFullscreen || doc.webkitExitFullscreen;
      exit?.call(document);
      return;
    }
    if (sinBarrasRef.current) {
      salirSinBarras();
      return;
    }
    const req = el?.requestFullscreen || el?.webkitRequestFullscreen;
    if (!req) {
      entrarSinBarras(true);
      return;
    }
    try {
      const promesa = req.call(el);
      // Si el navegador la tiene pero la niega, tampoco se queda muerto.
      if (promesa && typeof promesa.catch === "function") promesa.catch(() => entrarSinBarras(false));
    } catch {
      entrarSinBarras(false);
    }
  }, [entrarSinBarras, salirSinBarras]);

  // Mantener el estado sincronizado con el navegador (ESC, gestos, etc.).
  useEffect(() => {
    const onChange = () => {
      const doc = document as any;
      const fs = Boolean(document.fullscreenElement || doc.webkitFullscreenElement);
      setFsReal(fs);
      // No se toca el tamaño: si el músico fijó uno, manda el suyo. Si está en
      // automático, el propio auto-ajuste se re-dispara al cambiar el espacio.
      // Al salir de pantalla completa el panel sobra: sus mandos vuelven a estar
      // a la vista en las sub-barras.
      if (!fs) setAjustesAbiertos(false);
    };
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, []);

  // Ajuste manual del tamaño: desactiva el auto-ajuste para esta canción y
  // GUARDA la elección, para que la próxima vez se abra así (O-06).
  const bumpScale = useCallback(
    (delta: number) => {
      setAutoFit(false);
      const nuevo = Math.min(MAX_SCALE, Math.max(MIN_SCALE, +(scaleRef.current + delta).toFixed(2)));
      scaleRef.current = nuevo;
      setFontScale(nuevo);
      if (song?.id) guardarTamano(song.id, nuevo);
    },
    [song?.id]
  );

  // Al abrir una canción (y al pasar a la siguiente): si el músico le guardó un
  // tamaño, se usa ese; si no, se deja que el auto-ajuste haga su trabajo.
  //
  // Va en useLayoutEffect y ANTES del auto-ajuste a propósito: así se decide el
  // tamaño antes de pintar. Con un useEffect normal se vería un parpadeo — la
  // canción aparecería un instante con el tamaño calculado y saltaría al
  // guardado.
  useLayoutEffect(() => {
    if (!song?.id) return;
    const guardado = leerTamanos()[song.id];
    if (typeof guardado === "number" && guardado >= MIN_SCALE && guardado <= MAX_SCALE) {
      scaleRef.current = guardado;
      setFontScale(guardado);
      setAutoFit(false);
    } else {
      setAutoFit(true);
    }
  }, [song?.id]);

  // Navegación con teclado (flechas / espacio).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // No robar las teclas si se está escribiendo en algún campo.
      const destino = e.target as HTMLElement | null;
      // Tampoco en una lista desplegable: el instrumento del reproductor de la
      // melodía (O-75) es una, y con ella abierta las flechas eligen, no pasan
      // de canción.
      if (
        destino?.tagName === "INPUT" ||
        destino?.tagName === "TEXTAREA" ||
        destino?.tagName === "SELECT" ||
        destino?.isContentEditable
      ) return;

      if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); go(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
      else if (e.key === "f" || e.key === "F") { e.preventDefault(); toggleFullscreen(); }
      // Esc saca de la pantalla completa real por sí solo; de «sin barras», aquí.
      else if (e.key === "Escape" && sinBarrasRef.current) { e.preventDefault(); salirSinBarras(); }
      // + y − ajustan el tamaño de letra, igual que los botones (O-21). Se
      // aceptan las variantes del teclado: "=" es el "+" sin Shift, y el pad
      // numérico manda "Add"/"Subtract" en algunos navegadores.
      else if (e.key === "+" || e.key === "=" || e.key === "Add") { e.preventDefault(); bumpScale(0.1); }
      else if (e.key === "-" || e.key === "_" || e.key === "Subtract") { e.preventDefault(); bumpScale(-0.1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, toggleFullscreen, bumpScale, salirSinBarras]);

  // Mantener la pantalla encendida durante el servicio (best-effort).
  useEffect(() => {
    let lock: any = null;
    const request = async () => {
      try {
        lock = await (navigator as any).wakeLock?.request("screen");
      } catch { /* no soportado */ }
    };
    request();
    const onVisible = () => { if (document.visibilityState === "visible") request(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      try { lock?.release?.(); } catch { /* ignore */ }
    };
  }, []);

  // Swipe en móvil/tablet.
  const touchX = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
  };

  // Re-dispara el auto-ajuste cuando cambia el tamaño de la ventana.
  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    onResize();
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
    };
  }, []);

  // Auto-ajuste: escala la letra para que la canción ocupe toda la pantalla sin
  // scroll. La iteración se hace con requestAnimationFrame y un TOPE de pasos —
  // NO depende de `fontScale` (evita el bucle de re-render / React #185), y se
  // detiene al converger o tras unos pocos cuadros (el reflujo al envolver hace
  // que el ajuste no sea monótono, así que el tope garantiza terminar).
  useLayoutEffect(() => {
    // 🔴 En MELODÍA no se auto-ajusta, y no es pereza: `abcjs` se carga
    // diferido y dibuja DESPUÉS de este efecto, así que aquí se mediría una
    // caja vacía y la escala se dispararía al tope. El pentagrama usa la
    // escala que haya, y los ± del músico la siguen moviendo.
    if (!autoFit || modo === "melodia") return;
    let raf = 0;
    let steps = 0;
    const step = () => {
      const main = mainRef.current;
      const content = contentRef.current;
      if (!main || !content) return;

      const cs = getComputedStyle(main);
      const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      const availH = main.clientHeight - padY;
      const contentH = content.scrollHeight;
      if (availH <= 0 || contentH <= 0) return;

      const prev = scaleRef.current;
      const ratio = (availH / contentH) * 0.985; // pequeño margen para no rozar
      const next = Math.min(MAX_AUTO, Math.max(MIN_SCALE, +(prev * ratio).toFixed(3)));

      if (Math.abs(next - prev) > 0.015 && steps < 10) {
        steps += 1;
        scaleRef.current = next;
        setFontScale(next);
        raf = requestAnimationFrame(step); // mide de nuevo tras repintar
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [autoFit, index, viewport, liveOffset, desplazamiento, columns, recorrido, modo, isFullscreen, verEscala]);


  // 🔴 LA CUENTA DEL TONO VIVE EN `lib/tonoLeido.ts`, no aquí (O-86).
  // La necesita también el PDF del culto —el trompetista se lo lleva en papel—
  // y dos copias de esto acabarían diciendo tonos distintos en mitad de un
  // culto. De ahí salen las cuatro cosas de golpe, para que ninguna pueda
  // contradecir a las otras (T-14).
  const tono = tonoLeido({
    original: song?.original_key,
    destino: song?.target_key,
    ajuste: liveOffset,
    desplazamiento,
  });
  const totalSemitones = tono.semitonos;
  const flats = tono.bemoles;

  const content = useMemo(
    () => (song?.content ? transposeContent(song.content, totalSemitones, flats) : ""),
    [song?.content, totalSemitones, flats]
  );

  const sections = useMemo(() => (content ? parseSections(content) : []), [content]);

  // Las estrofas que se cantan de esta canción. Las vacías son las
  // instrumentales y no se enseñan.
  const estrofas = useMemo(
    () => estrofasDe(song?.lyrics ?? "").filter((e) => e.texto),
    [song?.lyrics]
  );
  // Los tramos de la MELODÍA, uno por sección (O-57 · R.4).
  //
  // 🔴 `song.melody` solo llega relleno si el rol puede ver la melodía: la
  // página lo comprueba EN EL SERVIDOR y, si no le toca, el texto ni siquiera
  // sale de ahí — igual que la letra (D-22). Aquí no hay nada que esconder
  // porque no hay nada que haya llegado.
  const tramos = useMemo(
    () => tramosDe(song?.melody ?? "").filter((t) => t.abc),
    [song?.melody]
  );
  // Lo que SUENA en el reproductor (O-75, fase 2), sección por sección, y la
  // nota que va sonando. Memorizado: si cambiara en cada pintado, el
  // reproductor rehará el sonido sin parar.
  const elementosMelodia = useMemo(() => tramos.map((t) => parsearMelodia(t.abc)), [tramos]);
  const [sonandoMelodia, setSonandoMelodia] = useState<Momento | null>(null);

  // Lo que se enseña de verdad: si él eligió letra o melodía y esta canción no
  // la tiene, salen los acordes — sin perder su elección para la siguiente.
  const hayLetra = estrofas.length > 0;
  const hayMelodia = tramos.length > 0;
  const mostrandoLetra = modo === "letra" && hayLetra;
  const mostrandoMelodia = modo === "melodia" && hayMelodia;
  // A dónde lleva el botón. Se calcula desde lo que se está ENSEÑANDO, no
  // desde lo elegido: si eligió letra y esta canción no la tiene, está
  // mirando acordes, y el botón tiene que llevarle a lo siguiente de ahí.
  // Cuánto se mueve la MELODÍA, y por qué no es `totalSemitones` a secas.
  //
  // 🔴 `totalSemitones` está normalizado a 0..11, que para los ACORDES da
  // igual —`Bb` es `Bb` esté donde esté— pero en un pentagrama **no**: bajar
  // un semitono se convertiría en subir una séptima mayor, y la melodía se
  // iría al techo del pentagrama con líneas adicionales. Se coge la dirección
  // MÁS CORTA, que es la que el músico espera ver.
  const semitonosMelodia = totalSemitones > 6 ? totalSemitones - 12 : totalSemitones;

  // La escala del pentagrama va acotada a propósito: el auto-ajuste de los
  // acordes puede haber dejado `fontScale` en 4 (O-52, para canciones cortas),
  // y una partitura a ese tamaño no cabe ni en un compás por renglón.
  const escalaMelodia = Math.min(2, Math.max(0.8, fontScale));

  const proximo = siguienteModo(
    mostrandoLetra ? "letra" : mostrandoMelodia ? "melodia" : "acordes",
    hayLetra,
    hayMelodia
  );

  // Las dos etiquetas salen de la MISMA cuenta que los acordes (T-14): así la
  // barra no puede volver a contradecir a la partitura.
  //
  // 🔴 Y se enseñan LAS DOS cuando hay instrumento transpositor, a propósito.
  // Con solo la suya, el trompetista diría «estamos en E» y el resto «no, en
  // D», y acabarían discutiendo el tono en mitad del servicio. Dos números no
  // cuestan nada y quitan el malentendido (D-28).
  const keyLabel = tono.seLee;
  const etiquetaQueSuena = tono.suena;

  // Las 7 notas de la escala (O-104), del tono que SE LEE: ya transpuesto, con
  // los ± del músico y con su instrumento — la misma cuenta que los acordes
  // (T-14), así que la escala no puede contradecir a la partitura. Menor =
  // natural, como pidió Isaac.
  const escala = notasDeEscala(keyLabel);
  const escalaMenor = esMenor(keyLabel);

  if (!song) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-white p-8 text-center dark:bg-slate-950">
        <p className="text-slate-500">Este culto no tiene canciones.</p>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className={cn(
        "flex flex-col bg-white dark:bg-slate-950",
        // «Sin barras» (O-105): tapa el menú y la barra de abajo de la página.
        // `inset-0` y no `h-dvh`: en un iPhone viejo `dvh` no existe (O-102).
        sinBarras ? "fixed inset-0 z-[60]" : "relative min-h-dvh"
      )}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Tocar fuera cierra el panel de ajustes. */}
      {isFullscreen && ajustesAbiertos && (
        <button
          type="button"
          onClick={() => setAjustesAbiertos(false)}
          aria-label="Cerrar los ajustes"
          className="absolute inset-0 z-30 cursor-default"
        />
      )}

      {/* Cabecera + sub-barras. 🔴 O-63 · En pantalla completa YA NO FLOTAN
          sobre los acordes: reservan su sitio, la cabecera encogida a una fila
          y el resto guardado en el panel de ajustes. Antes tapaban 178 px de
          540 —un tercio del teléfono de Isaac— y, peor, el toque en un acorde
          de la franja de abajo despertaba las barras y acababa en «Siguiente»:
          se le pasaba la canción en mitad del culto. Al no haber ya nada encima
          del acorde, esa familia de fallos desaparece sola. */}
      <div className="relative z-40 flex-shrink-0">
      {/* Barra superior. Encogida en pantalla completa: salir, la canción, el
          tono —que es lo que más se mira— y los dos botones. */}
      <header className={cn(
        "sticky top-0 z-10 flex items-center gap-2 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95",
        isFullscreen ? "px-2 py-1" : "px-3 py-2"
      )}>
        <Link
          href={salirA}
          className={cn(
            "flex flex-shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300",
            isFullscreen ? "h-7 w-7" : "h-9 w-9"
          )}
          aria-label="Salir de la presentacion"
        >
          <X className={isFullscreen ? "h-4 w-4" : "h-5 w-5"} />
        </Link>

        <div className="min-w-0 flex-1 text-center">
          {/* En pantalla completa cabe UNA línea, y manda la canción: el nombre
              del culto ya se lo sabe quien está tocando. */}
          {!isFullscreen && <p className="truncate text-xs text-slate-400">{title}</p>}
          <p className={cn(
            "truncate font-semibold text-slate-900 dark:text-slate-50",
            isFullscreen ? "text-xs" : "text-sm"
          )}>
            {index + 1}/{total} · {song.title}
          </p>
        </div>

        {/* El tono NO se esconde: es lo que más se mira mientras se toca. Va en
            la propia chapa que abre los ajustes, así que sigue a la vista y de
            paso se sabe dónde quedaron los mandos. */}
        {isFullscreen && (
          <button
            type="button"
            onClick={() => setAjustesAbiertos((a) => !a)}
            aria-expanded={ajustesAbiertos}
            aria-label="Ajustes de la presentacion"
            title="Tono, tamaño, columnas, modo e instrumento"
            className={cn(
              "flex h-7 flex-shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-bold text-white transition-colors",
              ajustesAbiertos ? "bg-brand-700" : "bg-brand-600"
            )}
          >
            {keyLabel ?? "—"}
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>
        )}

        {/* Pantalla completa real: oculta por completo la navbar del layout. */}
        <button
          type="button"
          onClick={toggleFullscreen}
          className={cn(
            "flex flex-shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300",
            isFullscreen ? "h-7 w-7" : "h-9 w-9"
          )}
          aria-label={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
          title={isFullscreen ? "Salir de pantalla completa (F)" : "Pantalla completa (F)"}
        >
          {isFullscreen ? <Shrink className="h-4 w-4" /> : <Expand className="h-5 w-5" />}
        </button>
      </header>

      {/* Los mandos que no caben en la fila de arriba. Cuando la presentación
          es normal van a la vista, como siempre; en pantalla completa viven en
          este panel, que FLOTA sobre los acordes —eso sí es deliberado— y solo
          está mientras se pide. */}
      <div className={cn(
        isFullscreen && "absolute inset-x-0 top-full z-40 border-b border-slate-200 shadow-xl dark:border-slate-800",
        isFullscreen && !ajustesAbiertos && "hidden"
      )}>
        {/* Sub-barra: tono y transposición manual */}
        <div className={cn(
          "flex flex-wrap items-center justify-center gap-2 border-b border-slate-100 px-3 py-1.5 text-sm dark:border-slate-800",
          "bg-slate-50 dark:bg-slate-900"
        )}>
          <span className="text-slate-500 dark:text-slate-400">Tono</span>
          <span className="rounded-md bg-brand-600 px-2 py-0.5 font-bold text-white">
            {keyLabel ?? "—"}
          </span>
          <button
            type="button"
            onClick={() => setLiveOffset((o) => o - 1)}
            className="ml-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
            aria-label="Bajar medio tono"
          >
            ♭
          </button>
          <button
            type="button"
            onClick={() => setLiveOffset((o) => o + 1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
            aria-label="Subir medio tono"
          >
            ♯
          </button>
          {/* Las notas de la escala (O-104). Junto a ♭ y ♯ porque es del tono:
              se mueve con ellos. Solo si hay tono del que sacarla. */}
          {escala.length > 0 && (
            <button
              type="button"
              onClick={alternarEscala}
              aria-pressed={verEscala}
              title={verEscala ? "Ocultar las notas de la escala" : "Ver las notas de la escala"}
              className={cn(
                "flex h-8 items-center rounded-lg px-2 text-xs font-semibold ring-1 transition-colors",
                verEscala
                  ? "bg-brand-600 text-white ring-brand-600"
                  : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
              )}
            >
              Escala
            </button>
          )}
          {liveOffset !== 0 && (
            <button
              type="button"
              onClick={() => setLiveOffset(0)}
              className="flex h-8 items-center gap-1 rounded-lg px-2 text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {liveOffset > 0 ? `+${liveOffset}` : liveOffset}
            </button>
          )}

          {/* Tamaño de letra (40%–800%) + volver al ajuste automático. */}
          <span className="mx-1 h-5 w-px bg-slate-200 dark:bg-slate-700" />
          <button
            type="button"
            onClick={() => bumpScale(-0.1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
            aria-label="Reducir letra"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => bumpScale(0.1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
            aria-label="Aumentar letra"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoFit(true);
              if (song?.id) guardarTamano(song.id, null); // olvida el tamaño fijado
            }}
            title="Ajustar a pantalla (olvida el tamaño guardado de esta canción)"
            aria-label="Ajustar a pantalla"
            className={
              "flex h-8 w-8 items-center justify-center rounded-lg ring-1 transition-colors " +
              (autoFit
                ? "bg-brand-600 text-white ring-brand-600"
                : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700")
            }
          >
            <Maximize2 className="h-4 w-4" />
          </button>

          {/* Alternar columnas: 1 → 2 → 3 → 1. */}
          <button
            type="button"
            onClick={() => setColumns((c) => (c === 3 ? 1 : ((c + 1) as 1 | 2 | 3)))}
            title={`Columnas: ${columns} (cambiar)`}
            aria-label={`Columnas: ${columns}. Pulsa para cambiar`}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
          >
            {columns === 1 ? <Square className="h-4 w-4" /> : columns === 2 ? <Columns2 className="h-4 w-4" /> : <Columns3 className="h-4 w-4" />}
          </button>

          {/* Acordes ↔ letra (J.4) ↔ melodía (R.4). Solo si esa canción tiene
              algo más que acordes: un botón que lleva a una pantalla vacía es
              peor que no tenerlo.
              📌 El icono es el del modo AL QUE SE VA, no el actual — que es como
              venía funcionando con la letra y como se lee de un vistazo. */}
          {(hayLetra || hayMelodia) && (
            <button
              type="button"
              onClick={() => setModo((m) => siguienteModo(m, hayLetra, hayMelodia))}
              title={etiquetaModo(proximo)}
              aria-label={etiquetaModo(proximo)}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg ring-1 transition-colors",
                mostrandoLetra || mostrandoMelodia
                  ? "bg-brand-600 text-white ring-brand-600"
                  : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
              )}
            >
              {proximo === "acordes" ? (
                <Music2 className="h-4 w-4" />
              ) : proximo === "letra" ? (
                <Mic2 className="h-4 w-4" />
              ) : (
                <Music4 className="h-4 w-4" />
              )}
            </button>
          )}

          {/* Cómo se recorren las secciones (O-26). Con una sola columna no hay
              nada que elegir, así que el botón no aparece. */}
          {columns > 1 && (
            <button
              type="button"
              onClick={() => {
                const otro: Recorrido = recorrido === "filas" ? "columnas" : "filas";
                setRecorrido(otro);
                try {
                  localStorage.setItem(CLAVE_RECORRIDO, otro);
                } catch {
                  /* almacenamiento lleno o bloqueado: se sigue sin guardar */
                }
              }}
              title={
                recorrido === "filas"
                  ? "Se lee de izquierda a derecha y luego abajo. Pulsa para leer por columnas"
                  : "Se lee la primera columna entera y luego la siguiente. Pulsa para leer por filas"
              }
              aria-label={`Lectura ${recorrido === "filas" ? "por filas" : "por columnas"}. Pulsa para cambiar`}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
            >
              {recorrido === "filas" ? <CornerDownRight className="h-4 w-4" /> : <TextQuote className="h-4 w-4" />}
            </button>
          )}

          {/* El color de las secciones (O-83). Va aquí, con el recorrido y las
              columnas, porque es de la misma familia: cómo quiere VER esto el
              que está tocando, no qué canción es. */}
          <SelectorColoresSeccion paletaId={paletaId} elegir={elegirPaleta} variante="compacto" />
        </div>

        {/* Tu instrumento (D-28). Va pegado al tono porque es justo lo que
            cambia: qué tono ves escrito. */}
        <div className={cn(
          "flex flex-wrap items-center justify-center gap-2 border-b border-slate-100 px-3 py-1.5 text-sm dark:border-slate-800",
          "bg-slate-50 dark:bg-slate-900"
        )}>
          <span className="text-slate-500 dark:text-slate-400">Tu instrumento</span>
          {TRANSPOSITORES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => elegirTranspositor(t.id)}
              aria-pressed={t.id === transpositor}
              title={t.ejemplos}
              className={cn(
                "rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors",
                t.id === transpositor
                  ? "bg-brand-600 text-white"
                  : "bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
              )}
            >
              {t.nombre}
            </button>
          ))}
          {desplazamiento > 0 && (
            <span className="text-xs text-slate-400">
              se te muestra un tono más arriba — así lo que suena va con el grupo
            </span>
          )}
        </div>
      </div>
      </div>

      {/* Contenido de la canción */}
      <main
        ref={mainRef}
        className={cn(
          "flex-1 overflow-auto px-3 md:px-8",
          isFullscreen ? "py-1" : "py-3"
        )}
      >
        <div ref={contentRef}>
          {/* ── LAS NOTAS DE LA ESCALA (O-104) ──
              Dentro de `contentRef`, como la nota privada: el auto-ajuste las
              cuenta y la canción sigue cabiendo entera. Fuera del panel de
              ajustes a propósito: el panel se cierra, la escala se queda. */}
          {verEscala && escala.length > 0 && (
            <div
              data-escala
              className="mb-2 flex flex-wrap items-center justify-center gap-1.5 text-sm md:text-base"
            >
              <span className="text-slate-500 dark:text-slate-400">
                Escala de {keyLabel}
                {escalaMenor ? " (natural)" : ""}:
              </span>
              {escala.map((n) => (
                <span
                  key={n}
                  className="rounded-md bg-slate-100 px-2 py-0.5 font-bold text-slate-900 dark:bg-slate-800 dark:text-slate-50"
                >
                  {n}
                </span>
              ))}
            </div>
          )}
          {/* ── LA NOTA PRIVADA de quien toca (O-74) ──
              Isaac, 2026-09-10: «salen a pantalla completa y en los cultos como
              un aviso pequeño arriba». Solo llega si es suya (la lee el
              servidor con su sesión) y solo a músico y administrador.
              📌 Va DENTRO de `contentRef` a propósito: el auto-ajuste mide esa
              caja, así que cuenta la nota y la canción sigue cabiendo entera. */}
          {song?.nota && (
            <div
              data-nota-pantalla
              className="mb-2 whitespace-pre-line rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100"
            >
              <span className="mr-1.5 font-semibold">📝 Tu nota:</span>
              {song.nota}
            </div>
          )}
          {/* 🔴 El AUTOR no se dibuja en la presentacion, ni en pantalla
              completa ni fuera de ella. Isaac, 2026-09-02, con mayusculas:
              *«QUE NO SALGA EN EL MODO PANTALLA COMPLETA PARA NADA, NI CUANDO
              NO SE PRESIONA F, NI CUANDO SE LE DA EL BOTON»*.
              Mi primera version solo lo quitaba con `isFullscreen`, y esta
              pantalla se usa para tocar tambien sin pantalla completa — que es
              justo la captura que mando. **El modo presentacion es para leer
              acordes; de quien es la cancion ya se sabe.** Sigue estando en la
              vista normal y en la tarjeta. */}

          {mostrandoMelodia ? (
            // ── LA MELODÍA (O-57 · R.4) ──
            //
            // 🔴 A UNA COLUMNA SIEMPRE, aunque el músico tenga puestas dos o
            // tres. Un pentagrama estrecho no se lee: `abcjs` reparte sus
            // renglones según el ancho que se le dé, así que darle el ancho
            // entero es lo que hace que quepan más compases por línea — la
            // misma razón por la que se quitaron los topes de ancho (O-56).
            //
            // Y se transpone con `totalSemitones`, EL MISMO que los acordes:
            // ahí ya están el tono del culto, los ± del músico y su
            // instrumento. Si la melodía se moviera por su cuenta, el
            // trompetista leería una cosa y el grupo tocaría otra.
            <div className={cn("flex w-full flex-col", isFullscreen ? "gap-2" : "gap-4")}>
              {/* ── EL REPRODUCTOR (O-75, fase 2) ──
                  🔴 Suena en el tono del CULTO y con los ± del músico, pero
                  **nunca** con su instrumento: la trompeta LEE un tono arriba
                  y SUENA en el de todos (`semitonosQueSuenan`).
                  `key` = la canción: al pasar de canción se desmonta, y lo que
                  sonaba se calla. Seguir tocando la anterior sería peor que
                  nada. */}
              <Reproductor
                key={song?.id}
                tramos={elementosMelodia}
                compas={song?.time_signature}
                tono={song?.original_key}
                tempoInicial={song?.tempo}
                semitonos={semitonosQueSuenan(tono.semitonosDelCulto, liveOffset)}
                onMomento={setSonandoMelodia}
              />
              {tramos.map((t, i) => (
                <section key={i}>
                  {t.titulo && (
                    <h3
                      className="mb-1 font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400"
                      style={{ fontSize: `${0.75 * fontScale}rem` }}
                    >
                      {t.titulo}
                    </h3>
                  )}
                  <Pentagrama
                    elementos={elementosMelodia[i]}
                    compas={song?.time_signature || "4/4"}
                    tono={song?.original_key || "C"}
                    transponer={semitonosMelodia}
                    escala={escalaMelodia}
                    resaltar={sonandoMelodia?.tramo === i ? sonandoMelodia.orden : null}
                  />
                </section>
              ))}
            </div>
          ) : mostrandoLetra ? (
            // ── LA LETRA (J.4) ──
            //
            // Reparte las estrofas EXACTAMENTE igual que los acordes: una,
            // dos o tres columnas, y por FILAS o por COLUMNAS (O-26). Al
            // principio se dibujaba siempre en multi-columna, así que el
            // recorrido por filas no hacía nada — lo vio Isaac usándolo.
            // Quien canta ajusta la lectura igual que quien toca.
            <div
              className={cn(
                "mx-auto",
                columns === 1
                  ? cn("flex w-full flex-col", isFullscreen ? "gap-3" : "gap-5")
                  : recorrido === "columnas"
                    ? "w-full"
                    : cn(
                        "grid items-start gap-x-8",
                        columns === 2 ? "grid-cols-2" : "grid-cols-3",
                        isFullscreen ? "gap-y-3" : "gap-y-5"
                      )
              )}
              style={
                columns > 1 && recorrido === "columnas"
                  ? { columnCount: columns, columnGap: "2rem" }
                  : undefined
              }
            >
              {estrofas.map((e, i) => {
                const bloque = (
                  <>
                    {e.titulo && (
                      <h3
                        className="mb-1 font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400"
                        style={{ fontSize: `${0.75 * fontScale}rem` }}
                      >
                        {e.titulo}
                      </h3>
                    )}
                    {/* Los saltos de línea SON el contenido de una letra. */}
                    <p
                      className="whitespace-pre-line leading-snug text-slate-900 dark:text-slate-50"
                      style={{ fontSize: `${1.35 * fontScale}rem` }}
                    >
                      {e.texto}
                    </p>
                  </>
                );
                // En multi-columna hace falta el envoltorio con
                // `break-inside: avoid`, o una estrofa se parte por la mitad
                // entre dos columnas. En rejilla cada hijo ya es una celda.
                return columns > 1 && recorrido === "columnas" ? (
                  <div
                    key={i}
                    className={cn("break-inside-avoid", isFullscreen ? "mb-4" : "mb-6")}
                    style={{ breakInside: "avoid" }}
                  >
                    {bloque}
                  </div>
                ) : (
                  <section key={i}>{bloque}</section>
                );
              })}
            </div>
          ) : sections.length > 0 ? (
            // Los acordes se pueden pulsar para ver cómo se tocan (fase I).
            // `bemoles` viene de la tonalidad, o un `Cm7` se dibujaría con
            // «D# A#» en vez de «Eb Bb» y a un músico le chirría.
            // Dos maneras de repartir las secciones en varias columnas (O-26):
            //
            //   FILAS    → CSS grid. Se llena de izquierda a derecha y luego
            //              baja: A B / C D. Es lo de siempre.
            //   COLUMNAS → CSS multi-columna. Se llena la primera columna de
            //              arriba abajo y luego la siguiente: A C / B D.
            //
            // Para "columnas" se usa multi-columna y NO `grid-auto-flow: column`,
            // que era lo primero que se pensó: el grid por columnas obliga a
            // fijar cuántas filas hay, y como las secciones miden distinto
            // (un puente no ocupa lo que un coro) deja huecos grandes al
            // alinear las filas. Multi-columna reparte por altura y las
            // equilibra sola. `break-inside: avoid` impide lo único malo que
            // podría hacer: partir una sección entre dos columnas.
            <ChordPopoverProvider bemoles={flats}>
            {/* 🔴 SIN TOPE DE ANCHO. Lo cazo Isaac el 2026-09-02: *«¿por que las
                estructuras no aprovechan del ancho de la pantalla? mira que
                tambien mucho espacio y no se aprovecha para nada»*.
                Y tenia razon: la rejilla llevaba `max-w-6xl` / `max-w-7xl`
                —1152 y 1280 px—, asi que en un monitor ancho **se dejaba a los
                lados todo lo que sobrara de ahi**. Un tope de ancho tiene
                sentido en un texto que se lee de corrido —lineas muy largas
                cansan— pero **esto es una cuadricula de acordes que se lee de un
                vistazo**: cuanto mas ancha, mas compases por fila y menos
                envolver. */}
            {/* 🔴 O-103 · Los huecos entre secciones van en `em` del tamaño de
                los acordes (`marco-*`, globals.css), no en `rem`: con la letra
                del teléfono al 200 % crecían ellos y no los acordes, y el
                auto-ajuste encogía los acordes para hacerles sitio. */}
            <div
              className={cn(
                "mx-auto",
                columns === 1
                  ? cn("flex w-full flex-col", isFullscreen ? "marco-filas-fs" : "marco-filas")
                  : recorrido === "columnas"
                    ? "marco-columnas w-full"
                    : cn(
                        "marco-columnas grid items-start",
                        columns === 2 ? "grid-cols-2" : "grid-cols-3",
                        isFullscreen ? "marco-filas-fs" : "marco-filas"
                      )
              )}
              style={{
                fontSize: `${16 * fontScale}px`,
                ...(columns > 1 && recorrido === "columnas" ? { columnCount: columns } : {}),
              }}
            >
              {/* 📌 O-52 · `SeccionRepartida` en vez de `TablaturePreview` a
                  secas. Una sección que cabe se dibuja EXACTAMENTE igual que
                  antes; una que no cabe se reparte entre varias casillas, así
                  que lo que sigue cae en la casilla siguiente —arriba-derecha o
                  abajo-izquierda según el recorrido— en vez de apretarse.
                  Isaac ya no tiene que partir a mano una sección en dos. */}
              {sections.map((sec, i) => (
                <SeccionRepartida
                  key={i}
                  notes={sec.content}
                  label={sec.title}
                  paletaId={paletaId}
                  fontScale={fontScale}
                  dense
                  marcoEscalado
                  // El envoltorio es lo que se mantiene entero dentro de una
                  // columna; el margen hace de separación entre secciones,
                  // porque en multi-columna `gap` no aplica.
                  claseCelda={
                    columns > 1 && recorrido === "columnas"
                      ? cn("break-inside-avoid", isFullscreen ? "marco-pie-fs" : "marco-pie")
                      : undefined
                  }
                  estiloCelda={
                    columns > 1 && recorrido === "columnas" ? { breakInside: "avoid" } : undefined
                  }
                />
              ))}
            </div>
            </ChordPopoverProvider>
          ) : (
            <p className="py-16 text-center text-slate-400">Esta cancion no tiene acordes para mostrar.</p>
          )}
        </div>
      </main>

      {/* El aviso de instalar la página, la primera vez que se usa «sin barras»
          (O-105). Texto aprobado por Isaac el 2026-11-14. */}
      {avisoIphone && (
        <div
          role="status"
          data-aviso-iphone
          className="absolute inset-x-3 bottom-14 z-50 flex items-start gap-2 rounded-xl bg-slate-900 p-3 text-sm text-white shadow-xl dark:bg-slate-800"
        >
          <p className="flex-1">
            En iPhone, para que ocupe TODA la pantalla, instala la página:{" "}
            <b>Compartir → Añadir a pantalla de inicio</b>
          </p>
          <button
            type="button"
            onClick={() => setAvisoIphone(false)}
            aria-label="Cerrar el aviso"
            className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navegación inferior. En pantalla completa se ENCOGE y reserva su
          sitio, igual que la cabecera (O-63): flotando, el toque en un acorde
          de la franja de abajo acababa pulsando «Siguiente».
          🔴 O-106 · `z-20`: el número de casilla (1, 2) y las figuras llevan
          `z-10`, y sin capa propia la barra quedaba DEBAJO de ellos — Isaac vio
          el «1» y el «2» encima de Anterior/Siguiente. Por debajo del clic que
          cierra los ajustes (z-30) y de la cabecera (z-40). */}
      <footer ref={pieRef} className={cn(
        "z-20 flex flex-shrink-0 items-center gap-3 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950",
        isFullscreen ? "relative px-2 py-1" : "sticky bottom-0 px-3 py-2.5"
      )}>
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={index === 0}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-100 font-semibold text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-30 dark:bg-slate-800 dark:text-slate-200",
            isFullscreen ? "py-1.5 text-xs" : "py-3 text-sm"
          )}
        >
          <ChevronLeft className={isFullscreen ? "h-4 w-4" : "h-5 w-5"} />
          Anterior
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={index === total - 1}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-30",
            isFullscreen ? "py-1.5 text-xs" : "py-3 text-sm"
          )}
        >
          Siguiente
          <ChevronRight className={isFullscreen ? "h-4 w-4" : "h-5 w-5"} />
        </button>
      </footer>
    </div>
  );
}
