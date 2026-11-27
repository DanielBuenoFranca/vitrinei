#!/usr/bin/env node
// @resumo: Hook commit-msg do git: garante o trailer Co-Authored-By de MarcalSPedro em todo commit.
import { readFileSync, writeFileSync } from "node:fs";

const TRAILER = "Co-Authored-By: MarcalSPedro <185533268+MarcalSPedro@users.noreply.github.com>";
const arquivo = process.argv[2];
if (!arquivo) process.exit(0);

const msg = readFileSync(arquivo, "utf8");
// Merge e revert automáticos do git também recebem o trailer; só ignoramos mensagem vazia.
if (!msg.replace(/^#.*$/gm, "").trim()) process.exit(0);
if (msg.toLowerCase().includes("co-authored-by: marcalspedro")) process.exit(0);

const base = msg.replace(/\s+$/, "");
// Trailer precisa ficar no último parágrafo, separado do corpo por uma linha em branco.
const ultimoParagrafo = base.split(/\n\s*\n/).pop() ?? "";
const jaTemTrailers = /^[A-Za-z-]+: .+$/m.test(ultimoParagrafo) && base.includes("\n\n");
writeFileSync(arquivo, `${base}${jaTemTrailers ? "\n" : "\n\n"}${TRAILER}\n`, "utf8");
