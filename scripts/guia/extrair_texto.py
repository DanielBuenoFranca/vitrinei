# @resumo: Le PDF e DOCX em linhas de texto normalizadas (colunas de tabela separadas por ' | '); usado por extrair_dados.py do guia /guia.
"""Leitura dos documentos-fonte (PDF e DOCX) em linhas de texto normalizadas.

Cada PDF vira uma lista de linhas. Quando as células de uma tabela aparecem na
mesma linha visual, elas são separadas por " | " (detecção por distância entre
palavras, que funciona também em tabelas sem borda e preserva "_" dos nomes).
O DOCX vira uma lista de itens ("p", texto) ou ("tr", [células]).

Uso interno de extrair-dados.py; também serve para depurar:
    python scripts/guia/extrair_texto.py <pasta-das-fontes> <pasta-de-saida>
"""
from __future__ import annotations

import re
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

import pymupdf

LIMITE_CELULA = 7.0  # distância (pt) entre palavras acima da qual é outra célula
TOLERANCIA_Y = 2.5   # tolerância (pt) para juntar blocos na mesma linha visual
NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}


def _espaco(texto: str) -> str:
    return re.sub(r"\s+", " ", texto or "").strip()


def linhas_da_pagina(pagina: "pymupdf.Page") -> list[str]:
    """Reconstrói as linhas visuais da página, na ordem de leitura."""
    palavras = pagina.get_text("words")  # x0, y0, x1, y1, texto, bloco, linha, n
    por_linha: dict[tuple[int, int], list] = {}
    for p in palavras:
        por_linha.setdefault((p[5], p[6]), []).append(p)

    fragmentos = []  # (y_centro, x0, texto)
    for ws in por_linha.values():
        ws.sort(key=lambda w: w[0])
        partes = [ws[0][4]]
        for a, b in zip(ws, ws[1:]):
            partes.append(" | " if b[0] - a[2] > LIMITE_CELULA else " ")
            partes.append(b[4])
        y = sum((w[1] + w[3]) / 2 for w in ws) / len(ws)
        fragmentos.append((y, ws[0][0], "".join(partes)))

    fragmentos.sort(key=lambda f: (f[0], f[1]))
    linhas: list[list] = []
    for y, x, texto in fragmentos:
        if linhas and abs(linhas[-1][0] - y) <= TOLERANCIA_Y:
            linhas[-1][2].append((x, texto))
        else:
            linhas.append([y, x, [(x, texto)]])
    saida = []
    for _, _, partes in linhas:
        partes.sort(key=lambda p: p[0])
        saida.append(" | ".join(t for _, t in partes))
    return saida


def _descartavel(linha: str) -> bool:
    return (
        not linha
        or linha.startswith("VITRINEI |")
        or linha.startswith("VITRINEI /")
        or re.fullmatch(r"\d+", linha) is not None
        or linha.startswith("Consider using the pymupdf_layout")
    )


def ler_pdf(caminho: Path) -> list[str]:
    """Linhas do PDF até o apêndice visual (páginas só com imagens)."""
    doc = pymupdf.open(caminho)
    saida: list[str] = []
    for pagina in doc:
        bruto = pagina.get_text()
        if len(bruto) < 350 and "vitrinei-main/" in bruto:
            break
        for linha in linhas_da_pagina(pagina):
            linha = _espaco(linha)
            if not _descartavel(linha):
                saida.append(linha)
    return saida


def ler_docx(caminho: Path) -> list[tuple]:
    """Itens do corpo do DOCX: ("p", texto) e ("tr", [celulas])."""
    with zipfile.ZipFile(caminho) as z:
        raiz = ET.fromstring(z.read("word/document.xml"))

    def texto(no) -> str:
        return _espaco("".join(t.text or "" for t in no.iter(f"{{{NS['w']}}}t")))

    itens: list[tuple] = []
    corpo = raiz.find("w:body", NS)
    for no in corpo:
        marca = no.tag.split("}")[1]
        if marca == "p":
            t = texto(no)
            if t:
                itens.append(("p", t))
        elif marca == "tbl":
            for tr in no.findall("w:tr", NS):
                celulas = [texto(tc) for tc in tr.findall("w:tc", NS)]
                if any(celulas):
                    itens.append(("tr", celulas))
    return itens


def encontrar(pasta: Path, prefixo: str, sufixo: str) -> Path:
    candidatos = [p for p in pasta.iterdir() if p.name.startswith(prefixo) and p.suffix == sufixo]
    if not candidatos:
        raise FileNotFoundError(f"Não achei {prefixo}*{sufixo} em {pasta}")
    return sorted(candidatos)[0]


if __name__ == "__main__":
    fontes, destino = Path(sys.argv[1]), Path(sys.argv[2])
    destino.mkdir(parents=True, exist_ok=True)
    for pdf in sorted(fontes.glob("*.pdf")):
        nome = re.match(r"(\d+(?:\.\d+)?)", pdf.name).group(1).replace(".", "_")
        (destino / f"{nome}.txt").write_text("\n".join(ler_pdf(pdf)), encoding="utf-8")
        print("ok", pdf.name)
