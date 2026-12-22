import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import { fragmento, sombraF, sombraV, vertice } from "./shaders";

/** Valores que GSAP anima desde fuera y la escena lee en cada cuadro. */
export type Pose = {
  /** giro y cabeceo, en radianes */
  giro: number;
  cabeceo: number;
  /** posición como fracción de la pantalla */
  x: number;
  y: number;
  /** alto de la prenda como fracción de la pantalla */
  tam: number;
  /** separación de los paneles, de 0 a 1 */
  separa: number;
  /** posición y tamaño en pantallas angostas */
  yMovil: number;
  tamMovil: number;
};

export type Estado = Pose & {
  /** entrada inicial, de 0 (fuera) a 1 (en su sitio) */
  entrada: number;
  /** true cuando el recorrido ya salió del inicio: el arrastre regresa solo */
  enRecorrido: boolean;
};

export type Escena = {
  color(i: number): void;
  voltear(): void;
  girar(radianes: number): void;
  proyectar(p: readonly [number, number, number]): { x: number; y: number };
  desvio(): number;
  destruir(): void;
};

type Opciones = {
  lienzo: HTMLCanvasElement;
  marco: HTMLElement;
  estado: Estado;
  colorInicial: number;
  quieto: boolean;
  alMostrarCara: (espalda: boolean) => void;
  alCuadro: () => void;
};

const RUTA = "/prenda/";
const TONOS = ["gris", "negro", "vino"] as const;
/** Color del logo sobre cada tono, en el mismo orden que TONOS. */
const TINTAS = [0x5a5c60, 0x6e7078, 0x161828].map((h) => new THREE.Color().setHex(h, THREE.LinearSRGBColorSpace));
/** Dónde va el logo en el pecho: centro u, centro v, ancho y alto. */
const LOGO = new THREE.Vector4(0.4992, 0.7885, 0.177, 0.0354);
const ALTO_PRENDA = 5.98;
const VUELTA = Math.PI * 2;

async function cargarMalla(signal: AbortSignal) {
  const r = await fetch(`${RUTA}malla.bin`, { signal });
  if (!r.ok) throw new Error(`No se pudo cargar la malla (${r.status})`);
  const b = await r.arrayBuffer();
  const [nv, ni] = new Uint32Array(b, 0, 2);
  let o = 8;
  const tomar = <T,>(C: new (b: ArrayBuffer, o: number, n: number) => T, n: number) => {
    const a = new C(b, o, n);
    o += n * 2;
    return a;
  };
  const pos = tomar(Int16Array, nv * 3);
  const nor = tomar(Int16Array, nv * 3);
  const uv = tomar(Uint16Array, nv * 2);
  const lado = tomar(Uint16Array, nv);
  const ind = tomar(Uint16Array, ni);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(Float32Array.from(pos, (v) => v / 8000), 3));
  g.setAttribute("normal", new THREE.BufferAttribute(Float32Array.from(nor, (v) => v / 32000), 3));
  g.setAttribute("uv", new THREE.BufferAttribute(Float32Array.from(uv, (v) => v / 65535), 2));
  g.setAttribute("lado", new THREE.BufferAttribute(Float32Array.from(lado), 1));
  g.setIndex(new THREE.BufferAttribute(ind, 1));
  return g;
}

export async function crearEscena(op: Opciones, signal: AbortSignal): Promise<Escena> {
  const { lienzo, marco, estado, quieto } = op;
  const cargador = new THREE.TextureLoader();
  const textura = async (archivo: string) => {
    const t = await cargador.loadAsync(RUTA + archivo);
    t.colorSpace = THREE.NoColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const [geo, logo, pF, pB, ...fotos] = await Promise.all([
    cargarMalla(signal),
    textura("logo.png"),
    textura("panel-f.png"),
    textura("panel-b.png"),
    ...TONOS.flatMap((t) => [textura(`${t}-f.jpg`), textura(`${t}-b.jpg`)]),
  ]);
  const texturas = [logo, pF, pB, ...fotos];
  if (signal.aborted) {
    geo.dispose();
    texturas.forEach((t) => t.dispose());
    throw new DOMException("Cancelado", "AbortError");
  }

  const render = new THREE.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true });
  render.outputColorSpace = THREE.LinearSRGBColorSpace; // el shader ya entrega sRGB
  const camara = new THREE.PerspectiveCamera(26, 1, 0.5, 80);
  const escena = new THREE.Scene();
  const raiz = new THREE.Group();
  escena.add(raiz);

  let actual = op.colorInicial;
  let pedido = actual;
  const u = {
    deF: { value: fotos[actual * 2] },
    deB: { value: fotos[actual * 2 + 1] },
    aF: { value: fotos[actual * 2] },
    aB: { value: fotos[actual * 2 + 1] },
    tintaDe: { value: TINTAS[actual] },
    tintaA: { value: TINTAS[actual] },
    panelF: { value: pF },
    panelB: { value: pB },
    logo: { value: logo },
    logoCaja: { value: LOGO },
    mezcla: { value: 1 },
    torsion: { value: 0 },
    tiempo: { value: 0 },
    separa: { value: 0 },
  };
  const material = (capa: number) =>
    new THREE.ShaderMaterial({ uniforms: { ...u, capa: { value: capa } }, vertexShader: vertice, fragmentShader: fragmento, side: THREE.DoubleSide });
  const base = new THREE.Mesh(geo, material(0));
  const paneles = new THREE.Mesh(geo, material(1));
  base.frustumCulled = paneles.frustumCulled = false;
  const sombra = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 8),
    new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: sombraV, fragmentShader: sombraF }),
  );
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = -3.75;
  raiz.add(base, paneles, sombra);

  let ancho = 1, alto = 1;
  const medir = () => {
    ancho = marco.clientWidth || 1;
    alto = marco.clientHeight || 1;
    render.setPixelRatio(Math.min(devicePixelRatio, 2));
    render.setSize(ancho, alto, false);
    camara.aspect = ancho / alto;
    camara.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(medir);
  ro.observe(marco);
  medir();

  // Color: si piden otro a mitad del cambio, se encola el último.
  const cambiar = () => {
    if (pedido === actual || u.mezcla.value < 1) return;
    u.deF.value = u.aF.value;
    u.deB.value = u.aB.value;
    u.tintaDe.value = u.tintaA.value;
    actual = pedido;
    u.aF.value = fotos[actual * 2];
    u.aB.value = fotos[actual * 2 + 1];
    u.tintaA.value = TINTAS[actual];
    gsap.fromTo(u.mezcla, { value: 0 }, { value: 1, duration: quieto ? 0 : 0.95, ease: "power1.inOut", onComplete: cambiar });
  };

  // Arrastre con inercia.
  let desvio = 0, veloc = 0, meta: number | null = null;
  let puntero: { id: number; x: number } | null = null;
  let espalda = false;
  const avisarCara = () => {
    const e = Math.cos(meta ?? desvio) < 0;
    if (e !== espalda) op.alMostrarCara((espalda = e));
  };
  const abajo = (e: PointerEvent) => {
    if (puntero) return;
    puntero = { id: e.pointerId, x: e.clientX };
    meta = null;
    lienzo.setPointerCapture(e.pointerId);
  };
  const mueve = (e: PointerEvent) => {
    if (e.pointerId !== puntero?.id) return;
    const d = (e.clientX - puntero.x) * 0.0085;
    puntero.x = e.clientX;
    desvio += d;
    veloc = veloc * 0.6 + d * 24;
  };
  const arriba = (e: PointerEvent) => {
    if (e.pointerId === puntero?.id) puntero = null;
  };
  lienzo.addEventListener("pointerdown", abajo);
  lienzo.addEventListener("pointermove", mueve);
  lienzo.addEventListener("pointerup", arriba);
  lienzo.addEventListener("pointercancel", arriba);

  let giroAntes = estado.giro, torsV = 0;
  const cuadro = (t: number, deltaMs: number) => {
    const dt = Math.min(0.05, deltaMs / 1000) || 0.016;
    if (meta !== null) {
      const d = meta - desvio;
      desvio += d * (quieto ? 1 : 1 - Math.exp(-dt * 5));
      if (Math.abs(d) < 0.002) { desvio = meta; meta = null; }
    } else if (!puntero) {
      desvio += veloc * dt;
      veloc *= Math.exp(-dt * 2.6);
      if (estado.enRecorrido) desvio += (Math.round(desvio / VUELTA) * VUELTA - desvio) * (1 - Math.exp(-dt * 2.5));
    } else veloc *= Math.exp(-dt * 6);
    avisarCara();

    const s = quieto ? 0 : t;
    const vaiven = Math.sin(s * 0.55) * (estado.enRecorrido ? 0.05 : 0.2);
    const giro = estado.giro + desvio + vaiven - (1 - estado.entrada) * 2.6;
    const w = (giro - giroAntes) / dt;
    giroAntes = giro;
    const objetivo = quieto ? 0 : THREE.MathUtils.clamp(-w * 0.055, -0.5, 0.5);
    torsV += ((objetivo - u.torsion.value) * 70 - torsV * 7.5) * dt;
    u.torsion.value += torsV * dt;
    u.tiempo.value = s;
    u.separa.value = estado.separa;
    paneles.visible = estado.separa > 0.01;

    const movil = ancho <= 820, prop = ancho / alto;
    const tam = movil ? estado.tamMovil * Math.min(1, prop / 0.46) : estado.tam * Math.min(1, prop * 0.86);
    const vista = 2 * Math.tan((camara.fov * Math.PI) / 360);
    const dist = ALTO_PRENDA / (vista * tam);
    const altoVista = vista * dist;
    camara.position.z = dist;
    raiz.position.set(
      (movil ? 0 : estado.x) * altoVista * camara.aspect,
      (movil ? estado.yMovil : estado.y) * altoVista + Math.sin(s * 0.9) * 0.05 + (1 - estado.entrada) * altoVista * 0.95,
      0,
    );
    raiz.rotation.set(estado.cabeceo, giro, 0);
    render.render(escena, camara);
    op.alCuadro();
  };

  // Solo dibuja mientras la escena está a la vista.
  let corriendo = false;
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting === corriendo) return;
    corriendo = e.isIntersecting;
    if (corriendo) gsap.ticker.add(cuadro);
    else gsap.ticker.remove(cuadro);
  });
  io.observe(marco);

  const tmp = new THREE.Vector3();
  return {
    color(i) { pedido = i; cambiar(); },
    voltear() { meta = (Math.round((meta ?? desvio) / Math.PI) + 1) * Math.PI; veloc = 0; },
    girar(r) { meta = (meta ?? desvio) + r; veloc = 0; },
    desvio: () => desvio,
    proyectar(p) {
      raiz.updateMatrixWorld();
      tmp.set(p[0], p[1], p[2]).applyMatrix4(raiz.matrixWorld).project(camara);
      return { x: ((tmp.x + 1) / 2) * ancho, y: ((1 - tmp.y) / 2) * alto };
    },
    destruir() {
      gsap.ticker.remove(cuadro);
      gsap.killTweensOf(u.mezcla);
      io.disconnect();
      ro.disconnect();
      lienzo.removeEventListener("pointerdown", abajo);
      lienzo.removeEventListener("pointermove", mueve);
      lienzo.removeEventListener("pointerup", arriba);
      lienzo.removeEventListener("pointercancel", arriba);
      geo.dispose();
      sombra.geometry.dispose();
      [base, paneles, sombra].forEach((o) => (o.material as THREE.Material).dispose());
      texturas.forEach((t) => t.dispose());
      render.dispose();
    },
  };
}
