#!/usr/bin/env node
// @resumo: Gera o INDICE.toon da raiz (mapa do código: arquivo, tipo, resumo, dependências entre features e tabelas usadas).
//
// Uso:
//   node scripts/gerar-indice.mjs                      grava INDICE.toon
//   node scripts/gerar-indice.mjs --check              falha se o INDICE.toon está desatualizado ou se src/features ou a infra tem arquivo sem @resumo
//   node scripts/gerar-indice.mjs --exigir a.ts b.ts   grava e falha se algum desses arquivos (novos) não tem @resumo
//
// Como cada linha é montada:
//   resumo   = comentário `@resumo: ...` nas primeiras linhas do arquivo (README.md da feature, no caso da pasta)
//   depende  = outras features importadas (`@/features/<x>`)
//   tabelas  = `.from('x')`, `rpc:x` (`.rpc('x')`) e `fn:x` (`functions.invoke('x')`)

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, dirname, basename, extname } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const SAIDA = join(RAIZ, "INDICE.toon");
const EXT_CODIGO = new Set([".ts", ".tsx"]);

// Pastas inteiras que viram uma única linha (não vale listar arquivo a arquivo).
const GRUPOS = [
  { caminho: "src/components/ui/", tipo: "ui", resumo: "Componentes shadcn/ui (primitivos de interface). Não importam de features." },
  { caminho: "src/integrations/supabase/", tipo: "gerado", resumo: "Cliente e tipos do Supabase gerados pelo Lovable. Não editar à mão." },
  { caminho: "src/integrations/lovable/", tipo: "gerado", resumo: "Cliente de autenticação do Lovable Cloud." },
  { caminho: "supabase/migrations/", tipo: "migracao", resumo: "SQLs do schema (nomes gerados pelo Lovable): fonte da verdade do banco e das políticas RLS." },
];
const IGNORAR = [/\.test\.tsx?$/, /\.spec\.tsx?$/, /\.d\.ts$/, /^src\/test\//];

const aPosix = (p) => p.split("\\").join("/");

function listar(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const nome of readdirSync(dir)) {
    if (nome === "node_modules" || nome === "dist") continue;
    const abs = join(dir, nome);
    if (statSync(abs).isDirectory()) out.push(...listar(abs));
    else out.push(abs);
  }
  return out;
}

// Infra: arquivos na raiz (Dockerfile, compose, nginx, capacitor), scripts/, .githooks/, workflows e config do Supabase.
// Comentário `# @resumo:` ou `// @resumo:` na primeira linha. android/ e ios/ (gerados pelo Capacitor) ficam de fora.
const INFRA_RAIZ = /^(Dockerfile(\.\w+)?|docker-compose(\.\w+)?\.ya?ml|nginx\.conf|capacitor\.config\.ts)$/;
const INFRA_PASTAS = ["scripts", ".githooks", ".github/workflows"];
function ehInfra(rel) {
  return (
    ehInfraDaRaiz(rel) ||
    INFRA_PASTAS.some((p) => rel.startsWith(`${p}/`)) ||
    rel === "supabase/config.toml"
  );
}
function ehInfraDaRaiz(rel) {
  return !rel.includes("/") && INFRA_RAIZ.test(rel);
}
function arquivosDeInfra() {
  const raiz = readdirSync(RAIZ)
    .filter((n) => ehInfraDaRaiz(n))
    .map((n) => join(RAIZ, n));
  return [
    ...raiz,
    ...INFRA_PASTAS.flatMap((p) => listar(join(RAIZ, p))),
    join(RAIZ, "supabase", "config.toml"),
  ].filter((abs) => existsSync(abs));
}

function tipoDe(rel) {
  if (ehInfra(rel)) return "infra";
  if (rel.startsWith("supabase/functions/_shared/")) return "edge-compartilhado";
  if (rel.startsWith("supabase/functions/")) return "edge-function";
  if (rel.startsWith("src/pages/")) return "pagina";
  if (rel.startsWith("src/demo/")) return "demo";
  if (rel.startsWith("src/data/")) return "dados";
  if (rel.startsWith("src/lib/")) return "lib";
  if (rel.startsWith("src/hooks/")) return "hook";
  if (rel.startsWith("src/contexts/")) return "contexto";
  if (rel.startsWith("src/features/")) {
    const nome = basename(rel);
    if (nome === "api.ts") return "api";
    if (nome === "hooks.ts") return "hook";
    if (nome === "index.ts") return "publico";
    if (/Page\.tsx$/.test(nome)) return "pagina";
    if (rel.includes("/components/") || /\.tsx$/.test(nome)) return "componente";
    return "lib";
  }
  if (rel.startsWith("src/components/")) return "componente";
  return "outro";
}

function resumoDoArquivo(texto) {
  for (const linha of texto.split(/\r?\n/).slice(0, 25)) {
    const m = linha.match(/@resumo:\s*(.+?)\s*(?:\*\/)?\s*$/);
    if (m) return m[1];
  }
  return "";
}

function resumoDoReadme(abs) {
  if (!existsSync(abs)) return "";
  for (const linha of readFileSync(abs, "utf8").split(/\r?\n/)) {
    const t = linha.trim();
    if (t && !t.startsWith("#") && !t.startsWith(">") && !t.startsWith("```")) return t;
  }
  return "";
}

function analisar(texto, featureDona) {
  const deps = new Set();
  for (const m of texto.matchAll(/from\s+["']@\/features\/([\w-]+)/g)) if (m[1] !== featureDona) deps.add(m[1]);
  const tabelas = new Set();
  for (const m of texto.matchAll(/\.from\(\s*["'](\w+)["']/g)) tabelas.add(m[1]);
  for (const m of texto.matchAll(/\.rpc\(\s*["'](\w+)["']/g)) tabelas.add(`rpc:${m[1]}`);
  for (const m of texto.matchAll(/functions\.invoke\(\s*["']([\w-]+)["']/g)) tabelas.add(`fn:${m[1]}`);
  return { deps, tabelas };
}

const featureDe = (rel) => rel.match(/^src\/features\/([\w-]+)\//)?.[1] ?? "";
const esc = (s) => s.replace(/"/g, "'").replace(/\s+/g, " ").trim();
const lista = (set) => [...set].sort().join(";");

function montar() {
  const linhas = [];
  const faltando = []; // arquivos de código sem @resumo
  const naFeature = new Map(); // feature -> { deps, tabelas, arquivos }

  const fontes = [
    ...listar(join(RAIZ, "src")),
    ...listar(join(RAIZ, "supabase", "functions")),
    ...arquivosDeInfra(),
  ]
    .map((abs) => aPosix(relative(RAIZ, abs)))
    .filter((rel) => EXT_CODIGO.has(extname(rel)) || ehInfra(rel))
    .filter((rel) => !IGNORAR.some((re) => re.test(rel)))
    .filter((rel) => !GRUPOS.some((g) => rel.startsWith(g.caminho)))
    .sort();

  for (const rel of fontes) {
    const texto = readFileSync(join(RAIZ, rel), "utf8");
    const feat = featureDe(rel);
    const { deps, tabelas } = analisar(texto, feat);
    const resumo = resumoDoArquivo(texto);
    if (!resumo) faltando.push(rel);
    linhas.push({ caminho: rel, tipo: tipoDe(rel), resumo, depende: lista(deps), tabelas: lista(tabelas) });
    if (feat) {
      const acc = naFeature.get(feat) ?? { deps: new Set(), tabelas: new Set(), n: 0 };
      deps.forEach((d) => acc.deps.add(d));
      tabelas.forEach((t) => acc.tabelas.add(t));
      acc.n += 1;
      naFeature.set(feat, acc);
    }
  }

  // Uma linha por pasta de feature (resumo vem do README.md dela).
  const dirFeatures = join(RAIZ, "src", "features");
  const features = existsSync(dirFeatures)
    ? readdirSync(dirFeatures).filter((n) => statSync(join(dirFeatures, n)).isDirectory())
    : [];
  for (const nome of features) {
    const acc = naFeature.get(nome) ?? { deps: new Set(), tabelas: new Set(), n: 0 };
    linhas.push({
      caminho: `src/features/${nome}/`,
      tipo: "feature",
      resumo: resumoDoReadme(join(dirFeatures, nome, "README.md")),
      depende: lista(acc.deps),
      tabelas: lista(acc.tabelas),
    });
  }

  for (const g of GRUPOS) {
    const abs = join(RAIZ, g.caminho);
    if (!existsSync(abs)) continue;
    const n = listar(abs).length;
    linhas.push({ caminho: g.caminho, tipo: g.tipo, resumo: `${g.resumo} (${n} arquivos)`, depende: "", tabelas: "" });
  }

  linhas.push({
    caminho: "docs/INDICE.toon",
    tipo: "docs",
    resumo: "Índice dos documentos de produto, decisões e planos (mantido à mão, com sinônimos). Consulte depois deste índice quando a pergunta for de produto ou de plano.",
    depende: "",
    tabelas: "",
  });

  linhas.sort((a, b) => (a.caminho < b.caminho ? -1 : a.caminho > b.caminho ? 1 : 0));

  const corpo = linhas
    .map((l) => `  ${l.caminho},${l.tipo},"${esc(l.resumo)}",${l.depende},${l.tabelas}`)
    .join("\n");
  const toon = [
    "gerado_por: scripts/gerar-indice.mjs (não editar à mão; rode `node scripts/gerar-indice.mjs`)",
    'descricao: "Mapa do código do Vitrinei. Uma linha por arquivo ou pasta. Listas separadas por \\";\\". depende = outras features importadas. tabelas = tabelas do banco (.from), rpc:<função SQL> e fn:<edge function> usadas. Resumo vazio = arquivo ainda sem @resumo."',
    `total: ${linhas.length}`,
    `modulos[${linhas.length}]{caminho,tipo,resumo,depende,tabelas}:`,
    corpo,
    "",
  ].join("\n");

  return { toon, faltando, linhas };
}

const args = process.argv.slice(2);
const { toon, faltando } = montar();
const norm = (s) => s.replace(/\r\n/g, "\n");

if (args[0] === "--check") {
  const atual = existsSync(SAIDA) ? norm(readFileSync(SAIDA, "utf8")) : "";
  let erro = false;
  if (atual !== toon) {
    console.error("INDICE.toon está desatualizado. Rode: node scripts/gerar-indice.mjs");
    erro = true;
  }
  const obrigatorios = faltando.filter((f) => f.startsWith("src/features/") || ehInfra(f));
  if (obrigatorios.length) {
    console.error("Arquivos de src/features e de infra sem `@resumo: ...` na primeira linha:\n  " + obrigatorios.join("\n  "));
    erro = true;
  }
  process.exit(erro ? 1 : 0);
}

writeFileSync(SAIDA, toon, "utf8");
const total = toon.split("\n").filter((l) => l.startsWith("  ")).length;
console.log(`INDICE.toon gravado: ${total} linhas, ${faltando.length} arquivos de código ainda sem @resumo.`);

if (args[0] === "--exigir") {
  const alvo = new Set(args.slice(1).map(aPosix));
  const sem = faltando.filter((f) => alvo.has(f));
  if (sem.length) {
    console.error("Arquivo novo sem `// @resumo: ...` nas primeiras linhas (o índice precisa dele):\n  " + sem.join("\n  "));
    process.exit(1);
  }
}
