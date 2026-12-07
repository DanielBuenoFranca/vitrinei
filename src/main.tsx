// @resumo: Ponto de entrada do Vite: monta o componente App na div root com createRoot e carrega o CSS global (index.css).
import { createRoot } from "react-dom/client";
// Primeiro import, de propósito: guarda o hash do link de recuperação antes de o client Supabase apagá-lo.
// eslint-disable-next-line no-restricted-imports
import "@/features/auth/lib/recovery";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
