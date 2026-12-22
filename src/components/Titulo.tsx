"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { prepararLetras } from "@/lib/soltar";

/** Título de sección que se suelta al entrar en pantalla. Sin JS o con movimiento reducido, queda quieto y visible. */
export function Titulo({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.movimiento, () => {
      let vivo = true;
      let limpiar = () => {};
      document.fonts.ready.then(() => {
        if (!vivo || !ref.current) return;
        const { split, letras, desde } = prepararLetras(ref.current);
        const t = gsap.from(letras, {
          ...desde,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.018,
          scrollTrigger: { trigger: ref.current, start: "top 86%", once: true },
          onComplete: () => split.revert(),
        });
        limpiar = () => { t.scrollTrigger?.kill(); t.kill(); split.revert(); };
      });
      return () => { vivo = false; limpiar(); };
    });
  });

  return <h2 ref={ref}>{children}</h2>;
}
