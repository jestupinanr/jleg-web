import type { Pose } from "@/lib/prenda/escena";

type Paso = {
  titulo: string;
  texto: string;
  /** 0 gris, 1 negro, 2 vinotinto */
  color: number;
  fondo: Fondo;
  /** punto de la prenda que señala la línea guía */
  punto: readonly [number, number, number];
  pose: Pose;
};
export type Fondo = "vino" | "gris" | "rosa";

export const FONDO_POR_COLOR: Fondo[] = ["vino", "gris", "rosa"];

export const POSE_INICIO: Pose = { giro: -0.42, cabeceo: 0.04, x: 0, y: -0.17, tam: 0.9, separa: 0, tamMovil: 0.55, yMovil: 0.035 };

export const PASOS: Paso[] = [
  {
    titulo: "La manga nace en el cuello",
    texto: "El corte raglán lleva la costura en diagonal, del cuello a la axila, y deja el hombro libre para empujar y halar.",
    color: 1, fondo: "gris", punto: [-0.98, 2.2, 0.75],
    pose: { giro: 0.62, cabeceo: 0.16, x: 0.2, y: -0.34, tam: 1.5, separa: 0, tamMovil: 0.68, yMovil: 0.115 },
  },
  {
    titulo: "Dos paneles cubren la espalda",
    texto: "Entre ellos queda una franja lisa que baja del cuello a la cintura y marca la línea de la columna.",
    color: 0, fondo: "vino", punto: [0.78, 1.0, -0.95],
    pose: { giro: Math.PI + 0.3, cabeceo: 0.03, x: 0.2, y: -0.02, tam: 0.98, separa: 0, tamMovil: 0.55, yMovil: 0.12 },
  },
  {
    titulo: "El color sigue el corte",
    texto: "Pecho, hombros y espalda van en vinotinto; la base se queda en negro. Mira cómo se separan los bloques.",
    color: 2, fondo: "rosa", punto: [-0.6, 1.2, 1.75],
    pose: { giro: Math.PI * 2 - 0.62, cabeceo: 0.08, x: 0.2, y: -0.03, tam: 0.8, separa: 1, tamMovil: 0.5, yMovil: 0.12 },
  },
  {
    titulo: "El borde baja en curva",
    texto: "El ruedo es más largo al centro que en los costados, para que ayude a cubrirte cuando levantas los brazos.",
    color: 0, fondo: "vino", punto: [-1.15, -2.78, 0.6],
    pose: { giro: Math.PI * 2 + 0.34, cabeceo: -0.42, x: 0.18, y: 0.17, tam: 1.08, separa: 0, tamMovil: 0.6, yMovil: 0.13 },
  },
];
