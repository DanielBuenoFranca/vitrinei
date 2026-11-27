import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import { readdirSync, existsSync } from "node:fs";

// Fronteiras entre funcionalidades (ver CLAUDE.md, "Estrutura por feature").
// Tudo começa como "warn" e vira "error" quando a pasta é migrada.
// Flat config: `no-restricted-imports` de um bloco posterior SUBSTITUI o anterior, por isso um bloco por escopo.
const SUPABASE = {
  name: "@/integrations/supabase/client",
  message: "Chame o Supabase só em src/features/<feature>/api.ts e consuma via hooks.ts.",
};
const outraFeature = (nome) => ({
  regex: nome ? `^@/features/(?!${nome}(/|$))[^/]+/.+` : "^@/features/[^/]+/.+",
  message: "Importe de '@/features/<feature>' (index.ts). Caminho interno de outra feature é acoplamento.",
});
const SEM_FEATURES = { regex: "^@/features(/|$)", message: "ui e lib são genéricos: não importam de features." };

function fronteiras() {
  const dir = new URL("./src/features", import.meta.url);
  const features = existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()) : [];
  const regra = (opts) => ({ "no-restricted-imports": ["warn", opts] });
  return [
    // Todo o src: não entrar em caminho interno de feature.
    { files: ["src/**/*.{ts,tsx}"], rules: regra({ patterns: [outraFeature()] }) },
    // Cada feature: caminhos internos próprios liberados; supabase só no api.ts.
    ...features.map((f) => ({
      files: [`src/features/${f.name}/**/*.{ts,tsx}`],
      ignores: [`src/features/${f.name}/api.ts`],
      rules: regra({ paths: [SUPABASE], patterns: [outraFeature(f.name)] }),
    })),
    { files: ["src/features/*/api.ts"], rules: { "no-restricted-imports": "off" } },
    // Genéricos não dependem de features.
    { files: ["src/components/ui/**/*.{ts,tsx}", "src/lib/**/*.{ts,tsx}"], rules: regra({ patterns: [SEM_FEATURES, outraFeature()] }) },
  ];
}

export default tseslint.config(
  { ignores: ["dist"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/no-unused-vars": "off",
    },
  },
  ...fronteiras(),
);
