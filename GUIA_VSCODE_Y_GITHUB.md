# Guía paso a paso: Ejecutar Petite Délice Full Stack en VS Code

## 1. Requisitos previos
Verifica que tienes Node.js **v18.19+** o **v20+**:
```bash
node -v
npm -v
```

## 2. Iniciar el Backend (API + Base de Datos SQLite)
En la primera terminal de VS Code:
```bash
cd backend
npm install
npm start
```
Verás el mensaje: `Petite Délice Backend escuchando en http://localhost:3000`.
La base de datos se crea automáticamente en `backend/data/petite_delice.sqlite` con las 10 categorías y 30 recetas iniciales.

## 3. Iniciar el Frontend (Angular 18)
En una segunda terminal de VS Code:
```bash
cd frontend
npm install
npx ng serve -o
```
La aplicación se abrirá en `http://localhost:4200`.

## 4. Acceso inicial
Puedes crear tu propia cuenta desde **"Regístrate aquí"** o iniciar sesión con las cuentas iniciales creadas en la base de datos:
- **Usuario:** `chef@petitedelice.com` / `Petite2026!`
- **Administrador:** `admin@petitedelice.com` / `Admin2026!`

## 5. Subir a GitHub
En la raíz `petite-delice-fullstack`:
```bash
git init
git add .
git commit -m "Petite Delice Full Stack con Angular 18 y Express SQLite"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/petite-delice.git
git push -u origin main
```
