import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "@/app/App";
import { initPwa } from "@/lib/pwa";
import { requestPersistentStorage } from "@/lib/offline-vault";
import "@/styles/index.css";

initPwa();
// Pide al navegador no borrar la bóveda offline cuando falte espacio.
void requestPersistentStorage();

const root = document.getElementById("root");
if (!root) throw new Error("No se encontró el elemento #root en index.html");

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
