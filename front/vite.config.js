import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// La configuracion es una funcion para poder mirar el comando: en desarrollo el sitio sigue
// colgando de la raiz (localhost:5173/) y al compilar cuelga del subdirectorio de GitHub Pages.
// Una base fija rompe las dos cosas: sin ella los assets publicados dan 404, y con ella puesta
// siempre, el servidor de desarrollo redirige la raiz al subdirectorio.
export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
  // GitHub Pages sirve en bellaflor-web.github.io/Final-Aplicaciones-Hibridas/, no en la raiz
  // de un dominio. El router lee esto mismo desde import.meta.env.BASE_URL.
  base: command === "build" ? "/Final-Aplicaciones-Hibridas/" : "/",
}));
