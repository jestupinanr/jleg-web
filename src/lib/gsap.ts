import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

// Único lugar donde se registran los plugins: importa GSAP siempre desde aquí.
gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export const MQ = {
  movimiento: "(prefers-reduced-motion: no-preference)",
  quieto: "(prefers-reduced-motion: reduce)",
  ancho: "(min-width: 821px)",
};

export { gsap, ScrollTrigger, SplitText, useGSAP };
