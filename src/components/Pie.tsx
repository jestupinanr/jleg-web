"use client";

import { useRef } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import css from "./Pie.module.css";

export function Pie() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MQ.movimiento, () => {
        gsap.from("[data-marca]", { scaleX: 0.35, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom bottom", scrub: 0.5 } });
      });
    },
    { scope: ref },
  );
  return (
    <footer ref={ref} className={css.pie}>
      <div className={`ancho ${css.datos}`}>
        <p>Drop 001, hecho en Bogotá, Colombia.</p>
        <p>Imágenes de concepto generadas con IA. El logo de las prendas es provisional.</p>
      </div>
      <div className={css.marca} aria-hidden="true" data-marca>JLEG</div>
    </footer>
  );
}
