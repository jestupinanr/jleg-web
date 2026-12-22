# JLEG web

Sitio del Drop 001 de JLEG: Next.js, TypeScript, GSAP y Three.js.

## Empezar

Necesitas Node 22 o superior.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abre http://localhost:3000.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compila para producción |
| `npm run lint` | Revisa el código |
| `npm run tipos` | Revisa los tipos |

## Subirlo a GitHub

```bash
git init -b main
git add .
git commit -m "Primera versión del sitio de JLEG"
gh repo create jleg-web --private --source . --push
```

## Cambios frecuentes

| Quiero cambiar | Dónde |
|---|---|
| Número de WhatsApp | `NEXT_PUBLIC_WHATSAPP` en `.env.local` |
| Logo de la camiseta 3D | `public/prenda/logo.png`: PNG de 1024 × 256, blanco sobre fondo transparente |
| Tamaño y posición del logo | `LOGO` en `src/lib/prenda/escena.ts` |
| Productos, colores, tallas y precios | `src/data/catalogo.ts` |
| Textos, cámara y fondos del recorrido 3D | `src/data/recorrido.ts` |
| Colores de la marca | `:root` en `src/app/globals.css` |

## Pendiente antes de lanzar

- [ ] Logo oficial. Las fotos de mujer y del jogger todavía tienen logos puestos por la IA.
- [ ] Número de WhatsApp.
- [ ] Confirmar "compresión opaca", "french terry", "raglán" y las tallas con el prototipo real.
- [ ] Cambiar las imágenes generadas con IA por fotos del prototipo y quitar el aviso del pie de página.
- [ ] Definir `NEXT_PUBLIC_SITIO` con el dominio final.
