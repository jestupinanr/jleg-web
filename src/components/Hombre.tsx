"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MQ, type ScrollTrigger, useGSAP } from "@/lib/gsap";
import css from "./Hombre.module.css";
import { Titulo } from "./Titulo";

const FOTOS = [
  { src: "/fotos/hombre/compresion.jpg", w: 863, h: 1135, nombre: "Camiseta de compresión", alt: "Tres hombres con la camiseta de compresión en vinotinto, negro y gris, con jogger negro lavado" },
  { src: "/fotos/hombre/amplia.jpg", w: 1344, h: 756, nombre: "Camiseta amplia", alt: "Tres hombres con la camiseta amplia en vinotinto, negro y gris, con jogger negro lavado" },
];

/** Las fotos se abren desde el centro mientras la pista avanza en horizontal. */
export function Hombre() {
  const ref = useRef<HTMLElement>(null);
  const pista = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const abrir = { clipPath: "inset(0% 50% 0% 50%)" };
      const abierta = { clipPath: "inset(0% 0% 0% 0%)" };

      mm.add(`${MQ.ancho} and ${MQ.movimiento}`, () => {
        const largo = () => pista.current!.scrollWidth - innerWidth;
        const avance = gsap.to(pista.current, {
          x: () => -largo(),
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top top", end: () => `+=${largo() + innerHeight * 0.4}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, refreshPriority: 1 },
        });
        gsap.utils.toArray<HTMLElement>("[data-foto]").forEach((f, i) => {
          const st: ScrollTrigger.Vars = i === 0
            ? { trigger: ref.current, start: "top 70%", end: "top top", scrub: 0.6 }
            : { trigger: f, containerAnimation: avance, start: "left 96%", end: "left 42%", scrub: true };
          gsap.fromTo(f, abrir, { ...abierta, ease: "power2.out", scrollTrigger: st });
          gsap.fromTo(f.querySelector("img"), { scale: 1.22 }, { scale: 1, ease: "power2.out", scrollTrigger: { ...st } });
        });
      });

      mm.add(`(max-width: 820px) and ${MQ.movimiento}`, () => {
        gsap.utils.toArray<HTMLElement>("[data-foto]").forEach((f) => {
          // El disparador es la figura: el recorte de la foto no altera su medida.
          gsap.fromTo(f, abrir, { ...abierta, duration: 1.1, ease: "expo.inOut", scrollTrigger: { trigger: f.parentElement, start: "top 78%", once: true } });
        });
      });
    },
    { scope: ref },
  );

  return (
    <section id="hombre" ref={ref} className={css.seccion}>
      <div ref={pista} className={css.pista}>
        <div className={css.texto}>
          <Titulo>Ceñida para levantar, amplia para salir</Titulo>
          <p>Dos siluetas arriba y un solo jogger abajo. La camiseta de compresión y la camiseta amplia comparten los mismos bloques de color.</p>
        </div>
        {FOTOS.map((f) => (
          <figure key={f.src} className={css.foto}>
            <div data-foto><Image src={f.src} width={f.w} height={f.h} alt={f.alt} sizes="(max-width: 820px) 100vw, 1344px" /></div>
            <figcaption><b>{f.nombre}</b><span>Vinotinto, negro y gris claro</span></figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
