#!/usr/bin/env node
// @resumo: Hook pre-commit do git: regenera o INDICE.toon, inclui no commit e exige @resumo nos arquivos novos.
import { execFileSync } from "node:child_process";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();

const novos = git("diff", "--cached", "--name-only", "--diff-filter=A")
  .split("\n")
  .filter((f) => /\.(ts|tsx|mjs|ya?ml|toml|conf)$/.test(f) || /(^|\/)Dockerfile/.test(f) || f.startsWith(".githooks/"));

try {
  execFileSync("node", ["scripts/gerar-indice.mjs", ...(novos.length ? ["--exigir", ...novos] : [])], { stdio: "inherit" });
} catch {
  console.error("\ncommit bloqueado: corrija o índice acima e tente de novo.");
  process.exit(1);
}
git("add", "INDICE.toon");
