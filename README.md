# LÍBARO – Muebles & Tapicería

Sitio web con catálogo, personalizador, proceso, contacto y páginas legales, más un **panel de administración** con base de datos (SQLite + Prisma) para editar imágenes, textos y contenido sin tocar código.

Este paquete está preparado para **alojarse en cualquier servidor propio** (Windows, Linux o VPS) fuera de Z.ai.

## Requisitos

- Node.js 20 o superior (https://nodejs.org — en Windows basta con el instalador LTS)
- npm (viene incluido con Node.js)

## Cómo arrancar

```bash
npm install
npm run build
npm start        # levanta http://localhost:3000
```

`npm start` ejecuta primero `prisma db push` (crea o actualiza la base de datos sin borrar datos) y después arranca el servidor. Para desarrollo usa `npm run dev`.

> El archivo **`.env` ya viene incluido** con valores que funcionan al descomprimir. Ajústalo si mueves la carpeta de sitio.

## Variables de entorno (archivo `.env`)

| Variable | Para qué sirve | Valor por defecto |
| --- | --- | --- |
| `DATABASE_URL` | Ruta del archivo SQLite. Relativa a `prisma/schema.prisma` (`file:../data/libaro.db` = `<proyecto>/data/libaro.db`) o absoluta (`file:C:/sitios/libaro/data/libaro.db`) | `file:../data/libaro.db` |
| `UPLOAD_DIR` | Carpeta donde se guardan las imágenes subidas desde el panel | `<proyecto>/data/uploads` |
| `ADMIN_PASSWORD` | Contraseña del panel `/admin` para `admin@libaro.co`. Si se define, funciona siempre aunque cambies la clave en el panel; si se deja vacía, se usa la clave guardada en la base de datos | *(vacía: usa la BD)* |
| `ADMIN_SECRET` | Firma de las sesiones del panel. Pon un texto largo y aleatorio | *(defínelo)* |
| `PORT` | Puerto del servidor (Next.js) | `3000` |

## Dónde quedan los datos

Todo lo que subes desde el panel vive en la carpeta `data/` del proyecto:

```
<proyecto>/
  data/
    libaro.db      <- Base de datos SQLite: productos, categorías,
                      colores, textos, FAQ y TAMBIÉN las imágenes
                      (tabla Media: copia durable de cada imagen)
    uploads/       <- Copia en disco de las imágenes subidas
                      (caché rápida; se regenera desde la BD si falta)
```

- Las imágenes se guardan **dos veces**: dentro de la base de datos (`Media`) y como archivo en `data/uploads/`. Si borras un archivo del disco, el sitio lo sigue sirviendo desde la BD.
- **Para respaldar o mudar el sitio basta copiar la carpeta `data/` completa.**
- Al arrancar, `npm start` ejecuta `prisma db push`, que sincroniza el esquema **sin borrar** productos ni imágenes.

## Acceso al panel de administración

- URL: `/admin`
- Usuario: `admin@libaro.co`
- Contraseña: la definida en `ADMIN_PASSWORD`, o la inicial `libaro2026` (cámbiala en la pestaña «Cambiar clave»)

## Qué se puede gestionar desde el panel

| Pestaña | Qué controla |
| --- | --- |
| Productos | Crear, editar, ocultar o eliminar muebles del catálogo; subir la foto de cada producto; modalidad (Renovación / Fabricado), servicios y categoría |
| Imágenes del sitio | Imagen de portada (hero) |
| Información del sitio | Textos de la portada, WhatsApp, correo, horario, encabezados de cada sección, nota de tapizado, pie de página y «Última actualización» |
| Colores de pintura | Las muestras del personalizador (nombre, color, familia, tonalidad) |
| Categorías | Categorías del catálogo y de la franja animada |
| Preguntas frecuentes | Las preguntas de la página FAQ |
| Páginas legales | Texto completo de privacidad, términos, cambios/devoluciones, garantías, pagos y entregas |
| Cambiar clave | Contraseña del administrador |

## Estructura

- `prisma/schema.prisma` – modelos: Admin, Product, Category, PaintColor, SiteSetting, Page, Faq, Media
- `prisma/seed.mjs` – contenido inicial de ejemplo (solo si empiezas con base de datos vacía)
- `src/app/page.tsx` – sitio público (portada, catálogo, personalizador, proceso, contacto)
- `src/app/legal/[slug]` – páginas informativas y legales
- `src/app/admin` – panel de administración
- `src/app/api/admin/*` – API protegida por sesión (cookie firmada HMAC)
- `src/app/api/media/[name]` – servicio de imágenes (disco primero, BD como respaldo)
- `data/` – base de datos e imágenes (ver arriba)

## Notas

- Las cotizaciones abren WhatsApp (`wa.me`) con el mensaje preparado; el cliente confirma el envío dentro de WhatsApp.
- El sitio respeta `prefers-reduced-motion` y pausa la animación de la portada cuando no está visible.
- Si cambias `ADMIN_PASSWORD`, reinicia el servidor para que tome el nuevo valor.
