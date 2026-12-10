# Petite Délice — Plataforma Gastronómica Full Stack

Aplicación web profesional de recetas saladas y repostería con **Angular 18** en el frontend y **Node.js + Express + SQLite** en el backend.

## Contenido del proyecto
- **`backend/`**: API REST con Node.js, Express, SQLite (`sql.js`), `bcryptjs`, `jsonwebtoken` (JWT) y subida de imágenes con `multer`. Incluye **30 recetas iniciales** (3 por cada una de las 10 categorías) con fotografías reales.
- **`frontend/`**: Aplicación Angular 18 con componentes standalone, Angular Signals, formularios reactivos, diseño *Soft Pastel Modern* 100% en español y sin avisos de demostración.

## Cómo ejecutar en Visual Studio Code
Abre la carpeta `petite-delice-fullstack` en VS Code y abre **dos terminales**:

### Terminal 1 — Backend (puerto 3000)
```bash
cd backend
npm install
npm start
```

### Terminal 2 — Frontend Angular (puerto 4200)
```bash
cd frontend
npm install
npx ng serve -o
```

Consulta `GUIA_VSCODE_Y_GITHUB.md` para ver los detalles paso a paso.
