import { COLORES, type ColorId, type Producto, type Talla } from "@/data/catalogo";

const numero = (process.env.NEXT_PUBLIC_WHATSAPP ?? "").replace(/\D/g, "");

export const hayWhatsApp = numero.length > 0;

export function mensajePedido(producto: Producto, color: ColorId, talla: Talla) {
  return `Hola, JLEG. Quiero apartar: ${producto.nombre.toLowerCase()} en ${COLORES[color].nombre.toLowerCase()}, talla ${talla}.`;
}

export const enlaceWhatsApp = (texto: string) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
