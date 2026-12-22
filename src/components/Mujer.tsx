"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { LOOKS, type ColorId } from "@/data/catalogo";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { Muestras } from "./Muestras";
import css from "./Mujer.module.css";
import { Titulo } from "./Titulo";

const RADIO = 300;
const PASO = 360 / LOOKS.length;

/** Foto que cambia de color con un barrido de abajo hacia arriba. */
function Cara({ src, alt }: { src: string; alt: string }) {
  const [capas, setCapas] = useState([src]);
  const ref = useRef<HTMLDivElement>(null);
  const { contextSafe } = useGSAP({ scope: ref });
  if (capas[capas.length - 1] !== src) setCapas([...capas.filter((c) => c !== src), src]);

  const entrar = contextSafe((img: HTMLImageElement, capa: string) => {
    const fin = () => setCapas((c) => (c[c.length - 1] === capa ? [capa] : c));
    if (capas.length < 2 || matchMedia(MQ.quieto).matches) return fin();
    gsap.fromTo(img, { visibility: "visible", clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.75, ease: "power3.inOut", onComplete: fin });
  });

  return (
    <div ref={ref} className={css.cara}>
      {capas.map((c, i) => (
        <Image key={c} src={c} alt={i === capas.length - 1 ? alt : ""} fill sizes="(max-width: 820px) 70vw, 380px" draggable={false} style={i > 0 ? { visibility: "hidden" } : undefined} onLoad={(e) => entrar(e.currentTarget, c)} />
      ))}
    </div>
  );
}

/** Vestidor: los looks giran en una rueda 3D y cada figura muestra frente y espalda. */
export function Mujer() {
  const ref = useRef<HTMLElement>(null);
  const [look, setLook] = useState(0);
  const [colores, setColores] = useState<ColorId[]>(LOOKS.map((l) => l.colores[0]));
  const [espalda, setEspalda] = useState(false);
  const rueda = useRef({ a: 0 });
  const meta = useRef(0);
  const giros = useRef(LOOKS.map(() => 0));
  const arrastre = useRef<{ id: number; x: number; t: number; desde: number } | null>(null);

  const colocar = () => {
    // En ventanas medianas la rueda se encoge para no pisar los textos.
    const caja = ref.current?.querySelector<HTMLElement>("[data-ruedo]");
    if (!caja) return;
    const radio = innerWidth <= 820 ? RADIO : Math.min(RADIO, caja.clientWidth * 0.55);
    gsap.set(caja.firstElementChild, { z: -radio });
    ref.current?.querySelectorAll<HTMLElement>("[data-figura]").forEach((f, i) => {
      const r = ((rueda.current.a + i * PASO) * Math.PI) / 180;
      gsap.set(f, { x: Math.sin(r) * radio, z: Math.cos(r) * radio });
    });
  };
  useGSAP(
    () => {
      const r = rueda.current;
      colocar();
      addEventListener("resize", colocar);
      return () => {
        removeEventListener("resize", colocar);
        gsap.killTweensOf(r);
      };
    },
    { scope: ref },
  );

  const cuerpo = (i: number) => ref.current!.querySelectorAll<HTMLElement>("[data-cuerpo]")[i];
  const dur = (s: number) => (matchMedia(MQ.quieto).matches ? 0 : s);

  const girar = (i: number, grados: number) => {
    giros.current[i] = grados;
    setEspalda(Math.abs(Math.round(grados / 180)) % 2 === 1);
    gsap.to(cuerpo(i), { rotationY: grados, duration: dur(0.9), ease: "back.out(1.3)", overwrite: true });
  };

  const elegir = (n: number) => {
    if (n === look) return;
    girar(look, Math.round(giros.current[look] / 360) * 360);
    let d = (((look - n) * PASO) % 360 + 360) % 360;
    if (d > 180) d -= 360;
    meta.current += d;
    gsap.to(rueda.current, { a: meta.current, duration: dur(1.1), ease: "power3.inOut", onUpdate: colocar, overwrite: true });
    setLook(n);
    setEspalda(false);
  };

  const abajo = (e: PointerEvent) => {
    if (arrastre.current) return;
    arrastre.current = { id: e.pointerId, x: e.clientX, t: e.timeStamp, desde: giros.current[look] };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const mover = (e: PointerEvent) => {
    const p = arrastre.current;
    if (p?.id !== e.pointerId) return;
    giros.current[look] = p.desde + (e.clientX - p.x) * 0.6;
    gsap.set(cuerpo(look), { rotationY: giros.current[look], overwrite: true });
  };
  const soltar = (e: PointerEvent) => {
    const p = arrastre.current;
    if (p?.id !== e.pointerId) return;
    arrastre.current = null;
    const dx = e.clientX - p.x, v = dx / Math.max(1, e.timeStamp - p.t);
    const impulso = Math.abs(v) > 0.35 && Math.abs(dx) < 220;
    girar(look, (impulso ? Math.round(p.desde / 180) + Math.sign(dx) : Math.round(giros.current[look] / 180)) * 180);
  };

  return (
    <section id="mujer" ref={ref} className={css.seccion}>
      <div className={`ancho ${css.vestidor}`}>
        <div>
          <Titulo>Tres looks de mujer que dan la vuelta</Titulo>
          <ul className={css.looks}>
            {LOOKS.map((l, i) => (
              <li key={l.id}><button type="button" aria-pressed={i === look} onClick={() => elegir(i)}>{l.nombre}<span>{l.detalle}</span></button></li>
            ))}
          </ul>
        </div>
        <div className={css.ruedo} data-ruedo onPointerDown={abajo} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}>
          <div className={css.giro}>
            {LOOKS.map((l, i) => (
              <div key={l.id} className={css.figura} data-figura>
                <div className={css.cuerpo} data-cuerpo>
                  <Cara src={`/fotos/mujer/${l.id}-${colores[i]}-f.webp`} alt={`${l.nombre}, vista de frente`} />
                  <Cara src={`/fotos/mujer/${l.id}-${colores[i]}-b.webp`} alt={`${l.nombre}, vista de espalda`} />
                </div>
                <div className={css.sombra} />
              </div>
            ))}
          </div>
        </div>
        <div className={css.mando}>
          <Muestras colores={LOOKS[look].colores} valor={colores[look]} etiqueta="Color del look" alCambiar={(c) => setColores(colores.map((v, i) => (i === look ? c : v)))} />
          <button type="button" className="contorno" onClick={() => girar(look, (Math.round(giros.current[look] / 180) + 1) * 180)}>{espalda ? "Ver frente" : "Ver espalda"}</button>
        </div>
      </div>
    </section>
  );
}
