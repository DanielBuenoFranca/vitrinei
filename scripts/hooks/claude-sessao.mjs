#!/usr/bin/env node
// @resumo: Hook SessionStart do Claude Code: lembra as regras do time (ler INDICE.toon primeiro, atualizar o índice, trailer de co-autor) e avisa se o índice está velho.
import { spawnSync } from "node:child_process";

const check = spawnSync("node", ["scripts/gerar-indice.mjs", "--check"], { encoding: "utf8" });
const aviso = check.status === 0 ? "" : `\nATENÇÃO: ${check.stderr.trim()}\n`;

console.log(`Regras do time neste repositório (CLAUDE.md, "Regras do time"):
1. Antes de qualquer grep, glob ou leitura de código, leia INDICE.toon (na raiz). Ele diz onde cada coisa está, o que depende de quê e quais tabelas cada arquivo usa. Para produto, regras de negócio, decisões e planos, use o repo vitrinei-conhecimento (INDICE.toon dele em ../vitrinei-conhecimento, ou o MCP vitrinei-conhecimento).
2. Toda alteração (arquivo novo, movido, renomeado ou removido) deixa o índice em dia: rode \`node scripts/gerar-indice.mjs\` e inclua INDICE.toon no commit. Arquivo novo leva \`// @resumo: ...\` na primeira linha.
3. Todo commit termina com: Co-Authored-By: MarcalSPedro <185533268+MarcalSPedro@users.noreply.github.com>
4. Código novo vai em src/features/<feature>/ (api.ts é a única camada com Supabase). Uma feature só usa outra por '@/features/<x>'.${aviso}`);
