import type { CSSProperties } from "react";
import { COLORES, type ColorId } from "@/data/catalogo";

type Props = { colores: ColorId[]; valor: ColorId; alCambiar: (c: ColorId) => void; etiqueta: string };

export function Muestras({ colores, valor, alCambiar, etiqueta }: Props) {
  return (
    <div className="muestras" role="group" aria-label={etiqueta}>
      {colores.map((c) => (
        <button key={c} type="button" aria-pressed={c === valor} aria-label={COLORES[c].nombre} onClick={() => alCambiar(c)} style={{ "--c": COLORES[c].css } as CSSProperties}>
          <i />
          {COLORES[c].nombre}
        </button>
      ))}
    </div>
  );
}
