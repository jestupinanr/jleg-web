"use client";

import { useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { COLORES, PRODUCTOS, TALLAS, type ColorId, type Talla } from "@/data/catalogo";
import { enlaceWhatsApp, hayWhatsApp, mensajePedido } from "@/lib/pedido";
import css from "./Apartar.module.css";
import { Titulo } from "./Titulo";

const FASES = [
  ["Telas", "Se validan en persona con los proveedores."],
  ["Prototipo", "Se cose en Bogotá, línea de hombre y de mujer."],
  ["Inventario", "Se produce después de aprobar el prototipo."],
];

function Opciones<T extends string>({ titulo, nombre, valores, valor, alCambiar, pintar }: { titulo: string; nombre: string; valores: readonly T[]; valor: T; alCambiar: (v: T) => void; pintar: (v: T) => ReactNode }) {
  return (
    <fieldset>
      <legend>{titulo}</legend>
      <div className={css.opciones}>
        {valores.map((v) => (
          <label key={v}><input type="radio" name={nombre} value={v} checked={v === valor} onChange={() => alCambiar(v)} /><span>{pintar(v)}</span></label>
        ))}
      </div>
    </fieldset>
  );
}

export function Apartar() {
  const [slug, setSlug] = useState(PRODUCTOS[0].slug);
  const [colorPedido, setColor] = useState<ColorId>("vino");
  const [talla, setTalla] = useState<Talla>("M");
  const [copiado, setCopiado] = useState<{ texto: string; ok: boolean } | null>(null);

  const producto = PRODUCTOS.find((p) => p.slug === slug)!;
  const color = producto.colores.includes(colorPedido) ? colorPedido : producto.colores[0];
  const texto = mensajePedido(producto, color, talla);
  const estado = copiado?.texto === texto ? copiado : null;

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (hayWhatsApp) {
      window.open(enlaceWhatsApp(texto), "_blank", "noopener");
      return;
    }
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado({ texto, ok: true });
    } catch {
      setCopiado({ texto, ok: false });
    }
  };

  const nota = hayWhatsApp ? "Se abre el chat con el mensaje escrito." : estado?.ok === false ? "No se pudo copiar. Selecciona el texto y cópialo." : "Pégalo en el chat de JLEG para apartarla.";

  return (
    <section id="apartar" className={css.seccion}>
      <div className={`ancho ${css.rejilla}`}>
        <div className={css.info}>
          <Titulo>Cosemos el prototipo antes que el inventario</Titulo>
          <p>Este es un drop piloto. Dinos qué pieza quieres y nos ayudas a decidir qué producir primero.</p>
          <ol className={css.fases}>{FASES.map(([n, t]) => <li key={n}><b>{n}</b><span>{t}</span></li>)}</ol>
        </div>
        <form className={css.form} onSubmit={enviar}>
          <Opciones titulo="Pieza" nombre="pieza" valores={PRODUCTOS.map((p) => p.slug)} valor={slug} alCambiar={setSlug} pintar={(s) => PRODUCTOS.find((p) => p.slug === s)!.nombre} />
          <Opciones titulo="Color" nombre="color" valores={producto.colores} valor={color} alCambiar={setColor} pintar={(c) => <><i style={{ "--c": COLORES[c].css } as CSSProperties} />{COLORES[c].nombre}</>} />
          <Opciones titulo="Tu talla habitual" nombre="talla" valores={TALLAS} valor={talla} alCambiar={setTalla} pintar={(t) => t} />
          <div className={css.mensaje}>
            <output>{texto}</output>
            <button className="boton" type="submit">{hayWhatsApp ? "Enviar por WhatsApp" : estado?.ok ? "Mensaje copiado" : "Copiar mensaje"}</button>
            <small role="status">{nota}</small>
          </div>
        </form>
      </div>
    </section>
  );
}
