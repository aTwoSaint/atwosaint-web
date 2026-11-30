# atwosaint-web

Web de aTwoSaint para escuchar y licenciar instrumentales.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- PostgreSQL (Neon) y Vercel Blob para imágenes — Fase 4
- Despliegue en Vercel (plan Hobby mientras la web sea personal y no comercial)

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm test
npm run build      # en local, sin base de datos: USE_SAMPLE_DATA=1 npm run build
```

Requiere Node.js 22. Copia `.env.example` a `.env.local` cuando se necesiten variables.

## Estructura

```
src/app/            Rutas
src/components/     Componentes (ui/ genéricos, references/ específicos)
src/features/       Lógica por funcionalidad
src/lib/            Datos, base de datos, autenticación, imágenes y configuración
src/styles/         Tokens de diseño
tests/              Pruebas
docs/               Decisiones y notas
```

## Music (página de inicio)

`/` y `/music` muestran la colección de CDs. Cada instrumental tiene una ficha en `/music/<slug>` con vista previa de audio, información del beat y enlace de compra en Traktrain. La navegación principal enlaza con Music y About.

En `/admin/music` se gestionan proyectos, portadas y pistas. Para vender instrumentales, sube únicamente el fragmento de escucha al sitio y enlaza al beat correspondiente en Traktrain. Con `USE_SAMPLE_DATA=1` se muestran seis pistas de demostración.

## Estado

Fases 2 y 3 completadas. Fase 4 (base de datos, imágenes y panel `/admin`) implementada y pendiente de puesta en marcha: ver [docs/fase-4-puesta-en-marcha.md](docs/fase-4-puesta-en-marcha.md). Más detalles en [docs/decisiones.md](docs/decisiones.md) y [docs/direccion-visual.md](docs/direccion-visual.md).
