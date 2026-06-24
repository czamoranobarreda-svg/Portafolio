# Portafolio — Camilo Zamorano Barreda

Arquitecto Urbanista · planificación territorial, visualización arquitectónica y fotografía.

Sitio estático (HTML/CSS/JS, sin dependencias) listo para **GitHub Pages**.

## Publicar en GitHub Pages

1. Crea un repositorio nuevo en GitHub (por ejemplo `portafolio` o `camilo-zamorano.github.io`).
2. Sube todo el contenido de esta carpeta a la raíz del repo:
   ```bash
   cd portafolio-web
   git init && git add . && git commit -m "Portafolio"
   git branch -M main
   git remote add origin https://github.com/USUARIO/REPO.git
   git push -u origin main
   ```
3. En GitHub: **Settings → Pages → Source: Deploy from a branch → main / (root)**.
4. En unos minutos estará en `https://USUARIO.github.io/REPO/`.

El archivo `.nojekyll` evita que GitHub procese el sitio con Jekyll.

## Estructura

- `index.html` — página única
- `styles.css` — estilos
- `script.js` — galerías, filtros y lightbox
- `assets/manifest.js` — índice de imágenes generado
- `assets/img/` — imágenes optimizadas
- `assets/cv/` — CV en PDF
