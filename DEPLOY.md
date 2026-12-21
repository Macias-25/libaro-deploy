# Cómo publicar el sitio LÍBARO (sin perder los cambios del panel)

El sitio está publicado en: https://libaro-muebles-eca9.zai-ai.site

## Regla de oro

**NUNCA se publica con `zcode-site deploy` directo.** Siempre se usa:

```
cd /home/z/my-project/libaro
DATABASE_URL="file:/home/z/my-project/db/custom.db" npm run build
node scripts/publish.mjs
```

El script `publish.mjs` hace automáticamente:

1. **Exporta el estado actual del sitio publicado** (base de datos + imágenes
   subidas desde /admin) usando el endpoint `/api/admin/export`
   (protegido con la cabecera `x-export-key: ADMIN_SECRET`).
2. Sincroniza la BD local (`/home/z/my-project/db/custom.db`) con lo que hay en la nube.
3. Arma el stage incluyendo esa BD (`prisma/libaro.db`) y las imágenes
   (`media-payload/`, que `start.sh` restaura al arranque en `$DATA_DIR/uploads`).
4. Ejecuta `zcode-site check` + `zcode-site deploy`.

Así, cualquier texto, producto o imagen que el usuario haya cambiado en el panel
**sobrevive a cada publicación**.

## Si el deploy falla con UNAUTHENTICATED

Las credenciales de Sites no están disponibles en esa sesión: esperar unos
segundos y reintentar el comando deploy una vez:

```
node /home/z/my-project/skills/site-deploy/scripts/zcode-site.mjs deploy .zcode-site/stage
```

## Limitación de la plataforma

El almacenamiento en la nube (`/data`) es temporal: si la instancia se
reinicia sola (sin publicación de por medio), la nube vuelve al estado del
paquete. Por eso, después de que el usuario haga muchos cambios en el panel,
conviene ejecutar `node scripts/publish.mjs` (o al menos guardar un respaldo
con el endpoint de export) para "fijar" ese estado.

## Respaldo manual rápido (sin publicar)

```
curl -s -H "x-export-key: 1eee6e93fb264591e2c511cc198fd51a345d168d5c9010c3" \
  https://libaro-muebles-eca9.zai-ai.site/api/admin/export > /tmp/respaldo.json
```

Contiene `db` (base64) y `files` (imágenes en base64).
