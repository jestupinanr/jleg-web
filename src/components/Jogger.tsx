"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import css from "./Jogger.module.css";
import { Titulo } from "./Titulo";

/** x, y: posición del detalle sobre la foto, en porcentaje. */
const DETALLES = [
  { img: "pretina", texto: "Pretina elástica con cordón interior", cara: "f", x: 44, y: 41.5 },
  { img: "bolsillo", texto: "Bolsillos laterales profundos", cara: "f", x: 67, y: 50 },
  { img: "trasero", texto: "Un bolsillo trasero", cara: "b", x: 68, y: 49 },
  { img: "tela", texto: "Tela french terry", cara: "b", x: 74, y: 70 },
] as const;

/** La sección se queda fija: cada detalle aparece unido a su lugar en la prenda, que gira para mostrar la espalda. */
export function Jogger() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      const mm = gsap.matchMedia();

      mm.add(`${MQ.ancho} and ${MQ.movimiento}`, () => {
        const items = q<HTMLElement>("[data-detalle]"), puntos = q<HTMLElement>("[data-punto]"), lineas = q<SVGPathElement>("[data-linea]");
        const trazar = () => {
          const m = ref.current!.getBoundingClientRect();
          lineas.forEach((l, i) => {
            const a = puntos[i].getBoundingClientRect(), b = items[i].getBoundingClientRect();
            const ax = a.left + a.width / 2 - m.left, ay = a.top + a.height / 2 - m.top;
            const bx = b.left - m.left - 10, by = b.top + b.height / 2 - m.top;
            l.setAttribute("d", `M${ax} ${ay}L${bx - 34} ${by}H${bx}`);
          });
        };
        gsap.set(lineas, { strokeDasharray: 1, strokeDashoffset: 1 });
        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          onUpdate: trazar,
          scrollTrigger: { trigger: ref.current, start: "top top", end: "+=220%", pin: true, scrub: 0.6, onRefresh: trazar },
        });
        const mostrar = (i: number, t: number) =>
          tl.fromTo(puntos[i], { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.25 }, t)
            .to(lineas[i], { strokeDashoffset: 0, duration: 0.5, ease: "none" }, t + 0.1)
            .fromTo(items[i], { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: 0.45 }, t + 0.35);
        mostrar(0, 0.1);
        mostrar(1, 0.9);
        tl.to([lineas[0], lineas[1], puntos[0], puntos[1]], { autoAlpha: 0, duration: 0.2 }, 1.8);
        tl.to(q("[data-figura]"), { rotationY: 180, duration: 0.9, ease: "power2.inOut" }, 1.85);
        mostrar(2, 2.75);
        mostrar(3, 3.5);
        tl.to({}, { duration: 0.4 });
      });

      mm.add(`(max-width: 820px) and ${MQ.movimiento}`, () => {
        gsap.from(q("[data-detalle]"), { y: 36, autoAlpha: 0, duration: 0.8, ease: "expo.out", stagger: 0.07, scrollTrigger: { trigger: q("[data-detalle]")[0], start: "top 88%", once: true } });
      });
    },
    { scope: ref },
  );

  const puntosDe = (cara: "f" | "b") =>
    DETALLES.filter((d) => d.cara === cara).map((d) => <span key={d.img} className={css.punto} data-punto style={{ left: `${d.x}%`, top: `${d.y}%` }} />);

  return (
    <section id="jogger" ref={ref} className={css.seccion}>
      <div className={`ancho ${css.rejilla}`}>
        <div className={css.texto}>
          <Titulo>El jogger baggy va con todo el drop</Titulo>
          <p>French terry negro con acabado lavado, pierna ancha y logo bordado tono sobre tono. Para hombre y mujer.</p>
        </div>
        <div className={css.ventana}>
          <div className={css.figura} data-figura>
            <div className={css.cara}><Image src="/fotos/mujer/manga-negro-f.webp" fill sizes="560px" alt="Jogger baggy negro lavado, visto de frente" />{puntosDe("f")}</div>
            <div className={`${css.cara} ${css.atras}`}><Image src="/fotos/mujer/manga-negro-b.webp" fill sizes="560px" alt="Jogger baggy negro lavado, visto de espalda" />{puntosDe("b")}</div>
          </div>
        </div>
        <ul className={css.detalles}>
          {DETALLES.map((d) => (
            <li key={d.img} data-detalle><Image src={`/fotos/jogger/${d.img}.jpg`} width={400} height={400} alt="" sizes="(max-width: 820px) 50vw, 132px" /><span>{d.texto}</span></li>
          ))}
        </ul>
      </div>
      <svg className={css.lineas} aria-hidden="true">{DETALLES.map((d) => <path key={d.img} data-linea pathLength={1} />)}</svg>
    </section>
  );
}
