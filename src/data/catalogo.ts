export type ColorId = "vino" | "negro" | "gris" | "azul";

export const COLORES: Record<ColorId, { nombre: string; css: string }> = {
  vino: { nombre: "Vinotinto", css: "var(--sw-vino)" },
  negro: { nombre: "Negro", css: "var(--sw-negro)" },
  gris: { nombre: "Gris claro", css: "var(--sw-gris)" },
  azul: { nombre: "Azul oscuro", css: "var(--sw-azul)" },
};

export type Producto = {
  slug: string;
  nombre: string;
  lineas: ("hombre" | "mujer")[];
  colores: ColorId[];
  /** En pesos colombianos. null mientras no haya precio definido. */
  precio: number | null;
};

export const PRODUCTOS: Producto[] = [
  { slug: "camiseta-compresion", nombre: "Camiseta de compresión", lineas: ["hombre"], colores: ["vino", "negro", "gris"], precio: null },
  { slug: "camiseta-amplia", nombre: "Camiseta amplia", lineas: ["hombre"], colores: ["vino", "negro", "gris"], precio: null },
  { slug: "jogger-baggy", nombre: "Jogger baggy", lineas: ["hombre", "mujer"], colores: ["negro"], precio: null },
  { slug: "manga-larga-ajustada", nombre: "Manga larga ajustada", lineas: ["mujer"], colores: ["vino", "negro", "gris"], precio: null },
  { slug: "chaqueta", nombre: "Chaqueta", lineas: ["mujer"], colores: ["vino", "negro", "azul"], precio: null },
  { slug: "legging", nombre: "Legging", lineas: ["mujer"], colores: ["vino", "negro", "azul"], precio: null },
  { slug: "top", nombre: "Top", lineas: ["mujer"], colores: ["vino", "negro", "azul"], precio: null },
];

/** Provisionales: confirmar con la tabla de medidas del prototipo. */
export const TALLAS = ["XS", "S", "M", "L", "XL"] as const;
export type Talla = (typeof TALLAS)[number];

export type Look = { id: string; nombre: string; detalle: string; colores: ColorId[] };

/** Cada look usa /fotos/mujer/{id}-{color}-{f|b}.webp */
export const LOOKS: Look[] = [
  { id: "manga", nombre: "Manga larga y jogger", detalle: "Ceñida arriba, suelta abajo", colores: ["vino", "negro", "gris"] },
  { id: "chaqueta", nombre: "Chaqueta y legging", detalle: "Cremallera al frente, agujero para el pulgar", colores: ["vino", "negro", "azul"] },
  { id: "top", nombre: "Top y legging", detalle: "Pretina cruzada en V, bolsillo lateral", colores: ["azul", "negro", "vino"] },
];
