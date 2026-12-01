# Portfolio — Romina Gregori

Sitio personal para presentar perfil, tecnologías, proyectos y contacto.

## Desarrollo local

```bash
npm install
npm run dev
```

## Publicar en GitHub Pages (gratis)

1. Creá un repositorio llamado `Portfolio` en GitHub (el nombre debe coincidir con `repoName` en `vite.config.js`).
2. Subí el código a la rama `main`.
3. En el repositorio: **Settings → Pages → Source: GitHub Actions**.
4. El workflow `.github/workflows/deploy.yml` publica el build automáticamente.

Si el repositorio tiene otro nombre, cambiá `repoName` en `vite.config.js`.

## Contenido

El texto sale de `src/data/site.js`. Las imágenes y el video viven en `public/projects/`. El CV está en `public/cv/`.
