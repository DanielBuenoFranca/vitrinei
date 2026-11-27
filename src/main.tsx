// @resumo: Ponto de entrada do Vite: monta o componente App na div root com createRoot e carrega o CSS global (index.css).
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
