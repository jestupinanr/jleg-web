"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import { FONDO_POR_COLOR, PASOS, POSE_INICIO } from "@/data/recorrido";
import type { ColorId } from "@/data/catalogo";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";
import type { Escena, Estado } from "@/lib/prenda/escena";
import { prepararLetras } from "@/lib/soltar";
import { Muestras } from "./Muestras";
import css from "./Recorrido.module.css";

const TONOS: ColorId[] = ["gris", "negro", "vino"];

/** Inicio y recorrido: una sola línea de tiempo de GSAP mueve cámara, paneles y textos. */
export function Recorrido() {
  const seccion = useRef<HTMLElement>(null);
  const marco = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const guia = useRef<SVGSVGElement>(null);
  const escena = useRef<Escena | null>(null);
  const pasoRef = useRef(0);
  const colorRef = useRef(0);
  const [color, setColor] = useState(0);
  const [paso, setPaso] = useState(0);
  const [espalda, setEspalda] = useState(false);
  const [sin3d, setSin3d] = useState(false);

  const elegir = (c: ColorId) => {
    const i = TONOS.indexOf(c);
    colorRef.current = i;
    setColor(i);
    escena.current?.color(i);
  };

  useGSAP(
    (_, contextSafe) => {
      const quieto = matchMedia(MQ.quieto).matches;
      const q = gsap.utils.selector(seccion);
      const estado: Estado = { ...POSE_INICIO, entrada: quieto ? 1 : 0, enRecorrido: false };
      const textos = q<HTMLElement>("[data-paso]");
      const cancelar = new AbortController();
      const splits: { revert(): void }[] = [];

      const irAPaso = (n: number) => {
        if (n === pasoRef.current) return;
        pasoRef.current = n;
        estado.enRecorrido = n > 0;
        setPaso(n);
        escena.current?.color(n > 0 ? PASOS[n - 1].color : colorRef.current);
      };

      // ---- 1. Recorrido ligado al scroll, con parada en cada paso ----
      const armarRecorrido = () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: seccion.current,
            start: "top top",
            end: "bottom bottom",
            scrub: quieto ? true : 0.8,
            snap: quieto ? undefined : { snapTo: "labelsDirectional", inertia: false, duration: { min: 0.25, max: 0.8 }, delay: 0.12, ease: "power2.inOut" },
          },
          onUpdate: () => irAPaso(Math.min(PASOS.length, Math.floor((tl.time() + 0.72) / 1.3))),
        });
        tl.addLabel("inicio", 0);
        tl.to(q("[data-marca]"), { scaleX: 0.38, yPercent: -18, duration: 0.75, ease: "power1.inOut" }, 0.05);
        tl.to(q("[data-marca]"), { autoAlpha: 0, duration: 0.3 }, 0.45);
        tl.to(q("[data-inicio]"), { autoAlpha: 0, duration: 0.22 }, 0.08);
        PASOS.forEach((p, i) => {
          const t = i * 1.3;
          const texto = textos[i];
          const { split, letras, desde } = prepararLetras(texto.querySelector("h2")!);
          splits.push(split);
          tl.to(estado, { ...p.pose, duration: 1, ease: "power2.inOut" }, t + 0.1);
          tl.fromTo(texto, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.22 }, t + 0.72);
          if (!quieto) tl.from(letras, { ...desde, duration: 0.34, ease: "power3.out", stagger: 0.006 }, t + 0.72);
          tl.addLabel(`paso-${i + 1}`, t + 1.25);
          if (i < PASOS.length - 1) tl.to(texto, { autoAlpha: 0, duration: 0.18 }, t + 1.4);
        });
        // Las etiquetas no alargan la línea de tiempo: sin esto, la última parada quedaría fuera del recorrido.
        tl.to({}, { duration: 0.01 }, tl.labels[`paso-${PASOS.length}`] - 0.01);
        return tl;
      };

      // ---- 2. Entrada: la marca se estira mientras la prenda cae en su sitio ----
      const entrar = () => {
        if (quieto || scrollY > innerHeight * 0.5) {
          estado.entrada = 1;
          return;
        }
        gsap.timeline()
          .fromTo(q("[data-marca] span"), { scaleX: 0.3 }, { scaleX: 1, duration: 1.7, ease: "elastic.out(1, .62)" }, 0)
          .to(estado, { entrada: 1, duration: 1.6, ease: "expo.out" }, 0.12);
      };

      // ---- Línea guía: une el texto con un punto real de la prenda ----
      const trazar = () => {
        const svg = guia.current, api = escena.current, n = pasoRef.current;
        if (!svg || !api) return;
        const texto = textos[n - 1];
        const ver = n > 0 && innerWidth > 820 && Math.abs(api.desvio()) < 0.15 ? Number(gsap.getProperty(texto, "opacity")) : 0;
        svg.style.opacity = String(ver);
        if (!ver) return;
        const a = api.proyectar(PASOS[n - 1].punto);
        const m = marco.current!.getBoundingClientRect(), r = texto.getBoundingClientRect();
        const x0 = r.right - m.left + 6, y0 = r.top - m.top + 22;
        svg.querySelector("path")!.setAttribute("d", `M${x0} ${y0}H${Math.max(x0, Math.min(a.x - 30, x0 + 40))}L${a.x} ${a.y}`);
        const c = svg.querySelector("circle")!;
        c.setAttribute("cx", String(a.x));
        c.setAttribute("cy", String(a.y));
      };

      const montar = contextSafe!(() => {
        armarRecorrido();
        ScrollTrigger.refresh();
      });
      const animarEntrada = contextSafe!(entrar);

      document.fonts.ready.then(() => { if (!cancelar.signal.aborted) montar(); });
      import("@/lib/prenda/escena")
        .then(({ crearEscena }) =>
          crearEscena(
            { lienzo: lienzo.current!, marco: marco.current!, estado, colorInicial: colorRef.current, quieto, alMostrarCara: setEspalda, alCuadro: trazar },
            cancelar.signal,
          ),
        )
        .then((api) => {
          if (cancelar.signal.aborted) return api.destruir();
          escena.current = api;
          const n = pasoRef.current;
          api.color(n > 0 ? PASOS[n - 1].color : colorRef.current);
          animarEntrada();
        })
        .catch((e: unknown) => {
          if (cancelar.signal.aborted) return;
          console.error("No se pudo iniciar la vista 3D", e);
          setSin3d(true);
        });

      return () => {
        cancelar.abort();
        escena.current?.destruir();
        escena.current = null;
        splits.forEach((s) => s.revert());
      };
    },
    { scope: seccion },
  );

  const teclas = (e: KeyboardEvent) => {
    const d = { ArrowLeft: -0.4, ArrowRight: 0.4 }[e.key];
    if (!d) return;
    e.preventDefault();
    escena.current?.girar(d);
  };

  return (
    <section ref={seccion} className={css.seccion} aria-label="Camiseta de compresión en 3D">
      <div ref={marco} className={css.escena} data-fondo={paso > 0 ? PASOS[paso - 1].fondo : FONDO_POR_COLOR[color]}>
        <nav className={css.nav} aria-label="Secciones" data-inicio>
          <a href="#hombre">Hombre</a>
          <a href="#mujer">Mujer</a>
          <a href="#jogger">Jogger</a>
          <a href="#apartar">Apartar</a>
        </nav>
        <div className={css.marca} aria-hidden="true" data-marca><span>JLEG</span></div>
        {sin3d ? (
          <Image className={css.respaldo} src="/prenda/respaldo.webp" width={758} height={960} alt="Camiseta de compresión JLEG gris, vista de frente" />
        ) : (
          <canvas ref={lienzo} className={css.lienzo} tabIndex={0} role="img" onKeyDown={teclas} aria-label="Camiseta de compresión en 3D. Arrástrala o usa las flechas para girarla." />
        )}
        <svg ref={guia} className={css.guia} aria-hidden="true"><path /><circle r="5" /></svg>

        <div className={css.intro} data-inicio>
          <h1>Compresión opaca, cosida en Bogotá</h1>
          <p>Drop 001 de JLEG: ropa de gimnasio para hombre y mujer.</p>
          <a className="boton" href="#apartar">Apartar la mía</a>
        </div>
        {!sin3d && (
          <div className={css.mando} data-inicio>
            <p>Arrástrala para girarla</p>
            <Muestras colores={TONOS} valor={TONOS[color]} alCambiar={elegir} etiqueta="Color de la camiseta" />
            <button type="button" className="contorno" onClick={() => escena.current?.voltear()}>{espalda ? "Ver frente" : "Ver espalda"}</button>
          </div>
        )}
        {PASOS.map((p) => (
          <div key={p.titulo} className={css.paso} data-paso>
            <h2>{p.titulo}</h2>
            <p>{p.texto}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
