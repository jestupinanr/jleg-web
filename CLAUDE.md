# JLEG web

Sitio de JLEG, marca de ropa de gimnasio en Bogotá. Hoy es una página del Drop 001; va a crecer a tienda.

## Stack

Next.js (App Router), React, TypeScript, CSS Modules, GSAP (ScrollTrigger, SplitText) y Three.js sin envoltorio de React.

## Mapa

- `src/data/`: contenido. `catalogo.ts` es la fuente única de productos, colores y tallas; `recorrido.ts` define cada parada de la escena 3D.
- `src/lib/gsap.ts`: registra los plugins. Importa GSAP siempre desde aquí.
- `src/lib/soltar.ts`: el gesto de las letras comprimidas que se sueltan.
- `src/lib/prenda/`: escena 3D. GSAP anima el objeto `Estado` y la escena lo lee en cada cuadro.
- `src/components/`: una sección por archivo, con su módulo CSS.
- `public/prenda/`: malla, texturas de frente (`-f`) y espalda (`-b`), máscaras de panel y logo.

La malla sale de las fotos: la silueta se infló a volumen y cada foto se proyecta por su lado. `malla.bin` trae dos uint32 (vértices, índices) y luego posición int16×3 (/8000), normal int16×3 (/32000), UV uint16×2 (/65535), lado uint16 e índices uint16. Las texturas de todos los colores comparten las mismas UV.

## Reglas de diseño

- La idea de la página es la compresión: lo que entra llega apretado y se suelta.
- Una sola familia tipográfica (Archivo) y colores solo desde las variables de `globals.css`.
- Sin etiquetas pequeñas sobre los títulos, sin mayúsculas espaciadas, sin tarjetas dentro de tarjetas, sin emojis como íconos.
- Textos en español de Colombia, de tú. No inventes cifras, reseñas, precios ni características de tela.

## Reglas de animación

- Usa `useGSAP` con `scope`. Todo lo que mueva algo va dentro de `gsap.matchMedia()` y respeta `prefers-reduced-motion`.
- El contenido se ve sin JavaScript siempre que se pueda: usa `gsap.from`, no estados ocultos en CSS.
- Anima `transform`, `opacity` y `clip-path`. No animes `width`, `height`, `top` ni `left`.
- No sumes otra librería de animación.
- Las etiquetas de una línea de tiempo no alargan su duración: tenlo en cuenta con `snap`.

## Antes de dar algo por terminado

`npm run lint`, `npm run tipos` y `npm run build` sin errores. Revisa a 390, 900 y 1280 px de ancho, y con movimiento reducido.

## Skills de diseño

```bash
npx skills add nutlope/hallmark --agent claude-code
npx impeccable install
npx skills add emilkowalski/skills --agent claude-code
```

## Etapas

1. **Hecha:** página del drop con 3D y GSAP.
2. **Siguiente:** catálogo en `/tienda` y producto en `/tienda/[slug]`, generados desde `catalogo.ts`, con pedido por WhatsApp.
3. **Cuando el prototipo esté aprobado:** carrito, pagos (Wompi es candidata) e inventario con base de datos. El precio y el total se calculan en el servidor, y el pago se confirma con el webhook firmado de la pasarela, no con la página de regreso.
