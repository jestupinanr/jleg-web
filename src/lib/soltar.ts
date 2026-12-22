import { gsap, SplitText } from "./gsap";

/**
 * El gesto de la marca: las letras llegan comprimidas contra el borde
 * izquierdo y se sueltan una por una, como tela elástica.
 */
export function prepararLetras(el: HTMLElement) {
  const split = SplitText.create(el, { type: "words,chars" });
  const x0 = el.getBoundingClientRect().left;
  const corrido = split.chars.map((c) => -(c.getBoundingClientRect().left - x0) * 0.45);
  const desde: gsap.TweenVars = { x: (i: number) => corrido[i], scaleX: 0.35, transformOrigin: "0% 50%" };
  return { split, letras: split.chars, desde };
}
