# @resumo: Gera public/guia/js/data/*.js a partir dos 8 documentos do Daniel (PDF e DOCX) e confere cada catalogo com a contagem declarada no proprio documento (guia /guia).
#!/usr/bin/env python3
"""Gera js/data/*.js a partir dos documentos do Daniel (PDF e DOCX).

    python scripts/guia/extrair_dados.py            # lê docs/planos/gestao-29-11 e grava em public/guia/js/data
    python scripts/guia/extrair_dados.py <fontes>   # outra pasta com os arquivos

Requer PyMuPDF (`pip install pymupdf`). Cada catálogo é conferido contra a
contagem que o próprio documento declara (268 RF, 308 RN, 70 RV...). Se algum
número não bater, o script termina com erro e não grava nada: sinal de que o
Daniel mudou o formato ou o conteúdo e o guia precisa de revisão.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.dont_write_bytecode = True  # não deixa __pycache__ no repositório
sys.path.insert(0, str(AQUI))  # permite rodar com `python -I` (que não inclui a pasta do script)

from extrair_texto import encontrar, ler_docx, ler_pdf  # noqa: E402

RAIZ = AQUI.parent.parent                   # raiz do repositório
GUIA = RAIZ / "public" / "guia"             # o site estático servido em /guia
FONTES_PADRAO = RAIZ / "docs" / "planos" / "gestao-29-11"
SAIDA = GUIA / "js" / "data"

SEP = " | "
ERROS: list[str] = []


def conferir(nome: str, obtido: int, esperado: int) -> None:
    marca = "ok " if obtido == esperado else "ERRO"
    print(f"  [{marca}] {nome}: {obtido} (esperado {esperado})")
    if obtido != esperado:
        ERROS.append(f"{nome}: {obtido} != {esperado}")


# ---------------------------------------------------------------- utilidades

def celulas(linha: str) -> list[str]:
    return [c.strip() for c in linha.split(SEP)]


def _eh_id(linha: str) -> bool:
    return re.match(r"^[A-Z][A-Za-z]*(?:-[A-Z][A-Za-z]*)*-\d{1,3}\b", linha) is not None


def _continuacao(linha: str) -> bool:
    """Linha que continua a célula anterior (quebra de linha dentro da tabela)."""
    return (
        SEP not in linha
        and not _eh_id(linha)
        and len(linha) < 70
        and re.match(r"^[a-zà-ú]", linha) is not None
    )


def registros(linhas: list[str], prefixo: str, inicio: int = 0, fim: int | None = None) -> dict[str, list[str]]:
    """Linhas que começam com `PREFIXO-nnn`, divididas em células. Mantém a 1ª ocorrência."""
    padrao = re.compile(rf"^{re.escape(prefixo)}-(\d{{1,3}})\b")
    achados: dict[str, list[str]] = {}
    fim = len(linhas) if fim is None else fim
    i = inicio
    while i < fim:
        linha = linhas[i]
        m = padrao.match(linha)
        if m:
            chave = f"{prefixo}-{m.group(1).zfill(3)}"
            if SEP in linha:
                cels = celulas(linha)
            else:
                resto = linha[m.end():].strip()
                cels = [chave, resto]
            cels[0] = chave
            while i + 1 < fim and _continuacao(linhas[i + 1]):
                i += 1
                alvo = max(range(1, len(cels)), key=lambda k: len(cels[k])) if len(cels) > 1 else 0
                cels[alvo] = f"{cels[alvo]} {linhas[i].strip()}"
            if chave not in achados:
                achados[chave] = cels
        i += 1
    return achados


def indice_de(linhas: list[str], regex: str, a_partir: int = 0) -> int:
    padrao = re.compile(regex)
    for i in range(a_partir, len(linhas)):
        if padrao.search(linhas[i]):
            return i
    raise ValueError(f"não achei /{regex}/")


def nova_lista(regs: dict[str, list[str]], campos: list[str]) -> list[dict]:
    saida = []
    for chave, cels in regs.items():
        item = {"id": chave}
        for k, nome in enumerate(campos, start=1):
            item[nome] = cels[k] if k < len(cels) else ""
        saida.append(item)
    return saida


def intervalo(texto: str) -> list[int]:
    """'001–015' -> [1, 15]; '029' -> [29, 29]."""
    nums = [int(n) for n in re.findall(r"\d+", texto)]
    return [nums[0], nums[-1]] if nums else []


# ------------------------------------------------------------------ módulos

# Fontes: doc 03 §4 (domínio, RF, dependências), doc 07 §16-17 (versões), doc 07.1 §29 (entregas).
MODULOS = [
    ("M01", "Cadastro e acesso", "Identidade", "Banco e autenticação"),
    ("M02", "Vini IA", "Inteligência artificial", "APIs autorizadas"),
    ("M03", "Marketplace", "Catálogo e localização", "M04, M05, M12"),
    ("M04", "Vitrine comercial", "Fornecedores", "M01, M05, M06"),
    ("M05", "Produtos e serviços", "Catálogo", "M01, M04"),
    ("M06", "Carrinho, pedidos e vendas", "Pedidos e pagamentos", "M01, M05, M08, M09"),
    ("M07", "Gestão MEI", "Gestão", "M06, M08, M09"),
    ("M08", "Estoque e kits", "Estoque e kits", "M05, M06"),
    ("M09", "Carteira e financeiro", "Financeiro", "M06, M10, M11"),
    ("M10", "Assinaturas", "Benefícios", "M01, M09"),
    ("M11", "Indicações e representantes", "Comissões", "M01, M06, M09"),
    ("M12", "Radar e logística", "Geolocalização", "M03, M04, M06"),
    ("M13", "Administração", "Governança", "Todos"),
    ("M14", "Atendimento", "Comunicação", "M01, M06, M13"),
    ("M15", "Importação", "Importação", "M04, M05"),
    ("M16", "Demonstrações e processos", "Cenários", "Módulos representados"),
    ("M17", "Interface e experiência", "Preferências", "Todos"),
]


# --------------------------------------------------------------------- doc 01

def extrair_doc01(itens: list[tuple]) -> dict:
    secao = 0
    sub = ""
    rotas, tabelas, funcoes, stack, ctx, comps = [], [], [], [], [], []
    dominios: dict[str, list[str]] = {}
    riscos: list[str] = []
    for tipo, valor in itens:
        if tipo == "p":
            m = re.match(r"^(\d+)\. [A-ZÀ-Ú]", valor)
            if m:
                secao = int(m.group(1))
                sub = ""
                continue
            m = re.match(r"^5\.(\d+) (.+)$", valor)
            if m and secao == 5:
                sub = m.group(2)
                dominios[sub] = []
                continue
            if secao == 5 and sub:
                dominios[sub].append(valor)
            elif secao == 11 and ":" in valor:
                riscos.append(valor)
        else:
            c = valor
            if secao == 3 and len(c) == 3 and c[0] not in ("Camada",):
                stack.append({"camada": c[0], "tecnologias": c[1], "leitura": c[2]})
            elif secao == 4 and len(c) == 3 and c[0].startswith("/"):
                rotas.append({"rota": c[0], "pagina": c[1], "finalidade": c[2]})
            elif secao == 6 and len(c) == 3 and c[0] in ("Contexts", "Hooks"):
                ctx.append({"tipo": c[0], "nomes": [x.strip() for x in c[1].split(";")], "papel": c[2]})
            elif secao == 7 and len(c) == 2 and c[0] != "Grupo":
                comps.append({"grupo": c[0], "componentes": [x.strip().rstrip(".") for x in c[1].split(";")]})
            elif secao == 8 and len(c) == 2 and c[0].isdigit():
                tabelas.append(c[1])
            elif secao == 9 and len(c) == 3 and c[0].isdigit():
                funcoes.append({"nome": c[1], "area": c[2]})
    return {
        "stack": stack, "rotas": rotas, "contextosHooks": ctx, "componentes": comps,
        "tabelasPiloto": tabelas, "funcoesPiloto": funcoes,
        "dominiosPiloto": [{"dominio": k, "itens": v} for k, v in dominios.items()],
        "riscosPiloto": riscos,
    }


# --------------------------------------------------------------------- doc 02

STATUS = {
    "Implementado": "implementado",
    "Evidência em código": "evidencia",
    "Parcial": "parcial",
    "Demonstrativo": "demo",
    "A validar": "validar",
    "Não implementado": "nao",
}


def extrair_doc02(itens: list[tuple]) -> dict:
    rf: list[dict] = []
    notas: dict[str, dict] = {}
    modulo = None
    secao = 0
    rotas, riscos, fases, permissoes, funcoes02 = [], [], [], [], []
    for tipo, valor in itens:
        if tipo == "p":
            m = re.match(r"^4\.(\d+)\. Módulo (\d+) — (.+)$", valor)
            if m:
                modulo = f"M{int(m.group(2)):02d}"
                notas[modulo] = {"titulo": m.group(3)}
                continue
            m = re.match(r"^(\d+)\. [A-ZÀ-Ú]", valor)
            if m:
                secao = int(m.group(1))
                if secao != 4:
                    modulo = None
                continue
            if modulo:
                for chave, campo in (
                    ("Evidências:", "evidencias"), ("Banco:", "banco"), ("Backend:", "backend"),
                    ("Homologação:", "homologacao"), ("Fluxo proposto:", "fluxo"), ("Painel conceitual:", "painel"),
                ):
                    if valor.startswith(chave):
                        notas[modulo][campo] = valor[len(chave):].strip()
        else:
            c = [x for x in valor]
            if c and re.fullmatch(r"RF-\d{3}", c[0]):
                rf.append({"id": c[0], "mod": modulo, "nome": c[1], "status": STATUS[c[2]]})
            elif secao == 8 and len(c) >= 3 and c[0].startswith("/"):
                rotas.append({"rota": c[0], "ambiente": c[1], "perfil": c[2]})
            elif secao == 9 and len(c) == 6 and c[0] not in ("Recurso",):
                permissoes.append({"recurso": c[0], "cliente": c[1], "fornecedor": c[2],
                                   "representante": c[3], "gestor": c[4], "admin": c[5]})
            elif secao == 10 and len(c) == 2 and c[0] != "Risco":
                riscos.append({"risco": c[0], "gravidade": c[1]})
            elif secao == 11 and len(c) == 2 and c[0] != "Fase":
                fases.append({"fase": c[0], "escopo": c[1]})
            elif secao == 6 and len(c) == 2 and c[0] != "Função":
                funcoes02.append({"nome": c[0], "responsabilidade": c[1]})
    return {"rf": rf, "rfNotas": notas, "rotasPerfil": rotas, "riscos02": riscos, "fases02": fases,
            "permissoesProposta": permissoes, "funcoes02": funcoes02}


# --------------------------------------------------------------------- doc 03

def extrair_doc03(L: list[str]) -> dict:
    rnf = nova_lista(registros(L, "RNF"), ["nome"])
    adr = nova_lista(registros(L, "ADR"), ["decisao", "situacao"])
    ea = nova_lista(registros(L, "EA"), ["entregavel"])
    conferir("RNF", len(rnf), 30)
    conferir("ADR", len(adr), 17)
    conferir("EA", len(ea), 15)
    return {"rnf": rnf, "adr": adr, "ea": ea}


# --------------------------------------------------------------------- doc 04

def extrair_doc04(L: list[str]) -> dict:
    # inventário do piloto (TD-001..030): nome original e finalidade
    inicio_inv = indice_de(L, r"^TD-001 \|")
    inventario = registros(L, "TD", inicio_inv, inicio_inv + 40)
    piloto = {k: {"nomePiloto": v[1], "finalidade": v[2] if len(v) > 2 else ""} for k, v in inventario.items() if int(k[3:]) <= 30}
    conferir("TD inventário piloto", len(piloto), 30)

    # dicionário (seção 6): entidades com campos
    i0 = indice_de(L, r"^6\. Dicionário de dados oficial")
    i1 = indice_de(L, r"^7\. Consolidação", i0)
    entidades: list[dict] = []
    dominio = mod = ""
    atual = None
    campo_re = re.compile(r"^([a-z][a-z0-9_]*) \| (.+)$")
    for linha in L[i0:i1]:
        m = re.match(r"^6\.(\d+) — (.+?) — (M[\d/M]+)$", linha)
        if m:
            dominio, mod = m.group(2), m.group(3)
            continue
        m = re.match(r"^(TD-\d{3}) — (\S+)", linha)
        if m:
            atual = {"id": m.group(1), "nome": m.group(2), "dominio": dominio, "mod": mod, "campos": [], "resumo": ""}
            entidades.append(atual)
            continue
        if atual is None:
            continue
        if linha.startswith("Campos principais:"):
            atual["resumo"] = linha.split(":", 1)[1].strip().rstrip(".")
            continue
        m = campo_re.match(linha)
        if m and linha != "Campo | Tipo / restrição":
            atual["campos"].append({"n": m.group(1), "t": m.group(2)})
    for e in entidades:
        base = piloto.get(e["id"])
        e["origem"] = "piloto" if base else "nova"
        e["nomePiloto"] = base["nomePiloto"] if base else ""
        e["finalidade"] = base["finalidade"] if base else ""
        if not e["campos"] and e["resumo"]:
            e["campos"] = [{"n": c.strip(), "t": ""} for c in e["resumo"].split(",")]
        e.pop("resumo", None)
    conferir("TD dicionário (04)", len(entidades), 126)

    ri = nova_lista(registros(L, "RI"), ["regra"])
    vw = nova_lista(registros(L, "VW"), ["nome", "finalidade"])
    fn = nova_lista(registros(L, "FN"), ["nome", "responsabilidade"])
    ed = nova_lista(registros(L, "ED"), ["entregavel"])
    conferir("RI", len(ri), 20)
    conferir("VW", len(vw), 15)
    conferir("FN", len(fn), 15)
    conferir("ED (04)", len(ed), 18)
    chk = checklist(L)
    conferir("CHK (04)", len(chk), 20)
    return {"entidades": entidades, "ri": ri, "views": vw, "funcoesSql": fn, "entregaveisDados": ed, "checklistDados": chk}


def checklist(L: list[str]) -> list[dict]:
    """Itens '[ ] | texto' (tabelas de homologação sem ID próprio)."""
    itens = []
    for linha in L:
        m = re.match(r"^\[ \] \| (.+)$", linha)
        if m:
            itens.append({"id": f"CHK-{len(itens) + 1:03d}", "texto": m.group(1)})
    return itens


# --------------------------------------------------------------------- doc 05

def extrair_doc05(L: list[str]) -> dict:
    rn: list[dict] = []
    modulo = "GERAL"
    padrao = re.compile(r"^(RN-\d{3}) \| (.+?)(?: \| (.+))?$")
    i = 0
    while i < len(L):
        linha = L[i]
        m = re.match(r"^4\.(\d+)\. (M\d\d) — ", linha)
        if m:
            modulo = m.group(2)
        elif linha.startswith("3. Princípios gerais"):
            modulo = "GERAL"
        elif linha.startswith("5. Consolidação"):
            break
        m = padrao.match(linha)
        if m and m.group(1) != "RN-000":
            texto, rf = m.group(2), (m.group(3) or "")
            while i + 1 < len(L) and _continuacao(L[i + 1]):
                i += 1
                texto += " " + L[i].strip()
            rn.append({"id": m.group(1), "mod": modulo, "texto": texto, "rf": rf})
        i += 1
    conferir("RN", len(rn), 308)
    pn = nova_lista(registros(L, "PN"), ["parametro", "situacao"])
    ex = nova_lista(registros(L, "EX"), ["ocorrencia", "comportamento"])
    ct = nova_lista(registros(L, "CT"), ["cenario", "resultado", "rn"])
    en = nova_lista(registros(L, "EN"), ["entregavel"])
    conferir("PN", len(pn), 35)
    conferir("EX", len(ex), 20)
    conferir("CT", len(ct), 35)
    conferir("EN", len(en), 15)
    chk = checklist(L)
    conferir("CHK (05)", len(chk), 23)
    return {"rn": rn, "pn": pn, "ex": ex, "ct": ct, "en": en, "checklistRegras": chk}


# --------------------------------------------------------------------- doc 06

def extrair_doc06(L: list[str]) -> dict:
    def sep_traco(lista: list[dict], campo: str, a: str, b: str) -> None:
        for item in lista:
            partes = re.split(r"\s[—-]\s", item[campo], maxsplit=1)
            item[a] = partes[0]
            item[b] = partes[1] if len(partes) > 1 else ""
            del item[campo]

    cv = nova_lista(registros(L, "CV"), ["texto"]); sep_traco(cv, "texto", "nome", "funcao")
    mv = nova_lista(registros(L, "MV"), ["texto"]); sep_traco(mv, "texto", "nome", "descricao")
    iv = nova_lista(registros(L, "IV"), ["texto"]); sep_traco(iv, "texto", "nome", "exemplo")
    av = nova_lista(registros(L, "AV"), ["texto"]); sep_traco(av, "texto", "nome", "gatilho")
    gv = nova_lista(registros(L, "GV"), ["nome"])
    tv = nova_lista(registros(L, "TV"), ["nome", "nivel"])
    gap = nova_lista(registros(L, "GAP-IA"), ["texto"])
    for g in gap:  # "Tema: ação recomendada"
        tema, _, acao = g.pop("texto").partition(": ")
        g["ponto"], g["acao"] = tema, acao
    kpi = nova_lista(registros(L, "KPI-IA"), ["nome"])
    cvt = nova_lista(registros(L, "CVT"), ["texto"]); sep_traco(cvt, "texto", "cenario", "esperado")
    api = nova_lista(registros(L, "API"), ["texto"])
    pi = nova_lista(registros(L, "PI"), ["texto"]); sep_traco(pi, "texto", "parametro", "situacao")
    fc = nova_lista(registros(L, "FC"), ["fonte"])
    ev = nova_lista(registros(L, "EV"), ["entregavel"])
    for lista, nome, n in ((cv, "CV", 20), (mv, "MV", 8), (iv, "IV", 35), (av, "AV", 15), (gv, "GV", 15),
                           (tv, "TV (06)", 45), (gap, "GAP-IA", 10), (kpi, "KPI-IA", 20), (cvt, "CVT", 40),
                           (api, "API (06)", 18), (pi, "PI", 25), (fc, "FC", 12), (ev, "EV", 25)):
        conferir(nome, len(lista), n)

    # RV por grupo (23.1 ... 23.7)
    rv: list[dict] = []
    grupo = ""
    for linha in L[indice_de(L, r"^23\. Regras de negócio específicas"):]:
        m = re.match(r"^23\.\d\. (.+)$", linha)
        if m:
            grupo = m.group(1)
        m = re.match(r"^(RV-\d{3}) \| (.+)$", linha)
        if m:
            rv.append({"id": m.group(1), "grupo": grupo, "texto": m.group(2)})
        if linha.startswith("24. Segurança"):
            break
    conferir("RV", len(rv), 70)

    # entidades novas (TD-127..138)
    td_novas = []
    for chave, cels in registros(L, "TD").items():
        if int(chave[3:]) >= 127:
            texto = cels[1]
            partes = re.split(r"\s[—-]\s", texto, maxsplit=1)
            td_novas.append({"id": chave, "nome": partes[0], "campos": partes[1] if len(partes) > 1 else ""})
    conferir("TD novas (06)", len(td_novas), 12)

    chk = []
    for chave, cels in registros(L, "CHK").items():
        chk.append({"id": chave, "texto": re.sub(r"^\[ \]\s*", "", cels[1])})
    conferir("CHK (06)", len(chk), 25)
    return {"componentesVini": cv, "modosVini": mv, "intencoesVini": iv, "automacoesVini": av,
            "governancaVini": gv, "ferramentasVini": tv, "gapsVini": gap, "kpisVini": kpi, "testesVini": cvt,
            "apisVini": api, "parametrosVini": pi, "fontesVini": fc, "entregaveisVini": ev, "rv": rv,
            "entidadesVini": td_novas, "checklistVini": chk}


# --------------------------------------------------------------------- doc 07

def extrair_doc07(L: list[str]) -> dict:
    mvp = nova_lista(registros(L, "MVP"), ["nome", "prioridade"])
    conferir("MVP (07)", len(mvp), 85)
    versoes = {}
    for prefixo, n in (("V2", 22), ("V3", 22), ("V4", 20), ("V5", 20), ("V6", 20)):
        itens = nova_lista(registros(L, prefixo), ["descricao"])
        conferir(prefixo, len(itens), n)
        versoes[prefixo] = itens
    hu = nova_lista(registros(L, "HU"), ["historia", "aceitacao"])
    rmvp = nova_lista(registros(L, "RMVP"), ["regra"])
    chk = nova_lista(registros(L, "CHK"), ["texto"])
    conferir("HU", len(hu), 15)
    conferir("RMVP", len(rmvp), 15)
    conferir("CHK (07)", len(chk), 20)

    # matriz módulo x versão (V1..V6) e primeira versão por módulo
    matriz: dict[str, list[str]] = {}
    for linha in L:
        m = re.match(r"^(M\d\d) — .+? \| (.) \| (.) \| (.) \| (.) \| (.) \| (.)$", linha)
        if m:
            matriz[m.group(1)] = list(m.groups()[1:])
    primeira = {}
    for linha in L:
        m = re.match(r"^(M\d\d) \| RF-\d{3} a RF-\d{3} \| (.+)$", linha)
        if m:
            primeira[m.group(1)] = m.group(2)
    conferir("matriz módulo x versão (07)", len(matriz), 17)
    conferir("primeira versão por módulo (07)", len(primeira), 17)
    return {"mvp07": mvp, "roadmap": versoes, "historias": hu, "regrasMvp": rmvp, "checklistMvp": chk,
            "_matriz": matriz, "_primeira": primeira}


# ------------------------------------------------------------------- doc 07.1

def extrair_doc071(L: list[str]) -> dict:
    # backlog por épico
    epico = ""
    nomes_epico: dict[str, str] = {}
    backlog: list[dict] = []
    visto = set()
    for linha in L:
        m = re.match(r"^(?:\d+\.\d+\.) (EP-\d+) (.+)$", linha)
        if m:
            epico = m.group(1)
            nomes_epico[epico] = m.group(2)
            continue
        m = re.match(r"^((?:MVP|V1B|V1C)-\d{3}) \| (.+?) \| (.+?)(?: \| (.+))?$", linha)
        if m and m.group(1) not in visto:
            visto.add(m.group(1))
            prefixo = m.group(1).split("-")[0]
            entrega = {"MVP": "V1A", "V1B": "V1B", "V1C": "V1C"}[prefixo]
            backlog.append({"id": m.group(1), "entrega": entrega, "epico": epico, "nome": m.group(2),
                            "prioridade": m.group(3) if re.fullmatch(r"P[01]", m.group(3)) else "",
                            "aceitacao": m.group(4) or (m.group(3) if not re.fullmatch(r"P[01]", m.group(3)) else "")})
    # os 7 condicionais V1C-026..032 não têm prioridade: marcar
    for b in backlog:
        if b["entrega"] == "V1C" and int(b["id"][-3:]) >= 26:
            b["condicional"] = True
    conferir("MVP V1A", sum(b["entrega"] == "V1A" for b in backlog), 85)
    conferir("V1B", sum(b["entrega"] == "V1B" for b in backlog), 35)
    conferir("V1C (25 núcleo + 7 condicionais)", sum(b["entrega"] == "V1C" for b in backlog), 32)

    # TD por entrega
    entrega_td = {}
    atual = ""
    for linha in L:
        m = re.match(r"^17\.\d (V1[ABC])$", linha)
        if m:
            atual = m.group(1)
        m = re.match(r"^(TD-\d{3}) \| (\S+) \| (.+)$", linha)
        if m and atual and m.group(1) not in entrega_td:
            entrega_td[m.group(1)] = atual
    # APIs
    apis = []
    for linha in L:
        m = re.match(r"^(API-\d{3}) \| (GET|POST|PATCH|PUT|DELETE) \| (\S+) \| (V1[ABC])$", linha)
        if m and m.group(1) not in {a["id"] for a in apis}:
            apis.append({"id": m.group(1), "metodo": m.group(2), "endpoint": m.group(3), "entrega": m.group(4)})
    conferir("API (07.1)", len(apis), 46)
    tv = nova_lista(registros(L, "TV"), ["nome", "entrega"])
    telas = nova_lista(registros(L, "TL"), ["nome", "entrega"])
    pc = nova_lista(registros(L, "PC"), ["texto"])
    rnfc = nova_lista(registros(L, "RNFC"), ["texto"])
    rnc = nova_lista(registros(L, "RNC"), ["texto"])
    th = nova_lista(registros(L, "TH"), ["cenario", "esperado"])
    et = nova_lista(registros(L, "ET"), ["entregavel"])
    ed = nova_lista(registros(L, "ED"), ["texto"])
    chk = nova_lista(registros(L, "CHK"), ["texto"])
    for lista, nome, n in ((tv, "TV (07.1)", 20), (telas, "TL", 50), (pc, "PC", 20), (rnfc, "RNFC", 20),
                           (rnc, "RNC", 20), (th, "TH", 50), (et, "ET", 30), (ed, "ED (07.1)", 10), (chk, "CHK (07.1)", 30)):
        conferir(nome, len(lista), n)
    matriz = {}
    for linha in L:
        m = re.match(r"^(M\d\d) .+? \| \d{3}–\d{3} \| (\S+) \| (\S+) \| (\S+)$", linha)
        if m:
            matriz[m.group(1)] = list(m.groups()[1:])
    conferir("matriz módulo x entrega (07.1)", len(matriz), 17)
    return {"_matriz071": matriz, "backlog071": backlog, "epicos": nomes_epico, "tdEntrega": entrega_td, "apis071": apis,
            "ferramentas071": tv, "telas": telas, "parametrosComerciais": pc, "rnfc": rnfc, "rnc": rnc,
            "testesHom": th, "entregaveisContratacao": et, "extensoesDados": ed, "checklistContratacao": chk}


# ------------------------------------------------------------------- escrita

def escrever(nome: str, dados: dict) -> None:
    SAIDA.mkdir(parents=True, exist_ok=True)
    corpo = []
    for chave, valor in dados.items():
        if isinstance(valor, list) and valor and isinstance(valor[0], dict):
            linhas = ",\n".join("  " + json.dumps(v, ensure_ascii=False, separators=(",", ":")) for v in valor)
            corpo.append(f'V.{chave} = [\n{linhas}\n];')
        else:
            corpo.append(f"V.{chave} = " + json.dumps(valor, ensure_ascii=False, separators=(",", ":")) + ";")
    texto = (
        "// GERADO por scripts/guia/extrair_dados.py. Não edite à mão: rode o script de novo.\n"
        "(function () {\n  var V = (window.VITRINEI = window.VITRINEI || {});\n"
        + "\n".join(corpo) + "\n})();\n"
    )
    (SAIDA / f"{nome}.js").write_text(texto, encoding="utf-8")


def main() -> int:
    fontes = Path(sys.argv[1]) if len(sys.argv) > 1 else FONTES_PADRAO
    print(f"Fontes: {fontes}")
    d01 = ler_docx(encontrar(fontes, "01_", ".docx"))
    d02 = ler_docx(encontrar(fontes, "02_", ".docx"))
    p03 = ler_pdf(encontrar(fontes, "03_", ".pdf"))
    p04 = ler_pdf(encontrar(fontes, "04_", ".pdf"))
    p05 = ler_pdf(encontrar(fontes, "05_", ".pdf"))
    p06 = ler_pdf(encontrar(fontes, "06_", ".pdf"))
    p07 = ler_pdf(encontrar(fontes, "07_VITRINEI", ".pdf"))
    p071 = ler_pdf(encontrar(fontes, "07.1_", ".pdf"))

    print("Doc 01"); r01 = extrair_doc01(d01)
    conferir("rotas", len(r01["rotas"]), 20)
    conferir("tabelas do piloto", len(r01["tabelasPiloto"]), 30)
    conferir("funções do piloto", len(r01["funcoesPiloto"]), 25)
    conferir("domínios do piloto (5.x)", len(r01["dominiosPiloto"]), 17)
    print("Doc 02"); r02 = extrair_doc02(d02)
    conferir("RF", len(r02["rf"]), 268)
    conferir("módulos com notas", len(r02["rfNotas"]), 17)
    print("Doc 03"); r03 = extrair_doc03(p03)
    print("Doc 04"); r04 = extrair_doc04(p04)
    print("Doc 05"); r05 = extrair_doc05(p05)
    print("Doc 06"); r06 = extrair_doc06(p06)
    print("Doc 07"); r07 = extrair_doc07(p07)
    print("Doc 07.1"); r071 = extrair_doc071(p071)

    if ERROS:
        print("\nFALHOU. Nada foi gravado:")
        for e in ERROS:
            print("  -", e)
        return 1

    # módulos: junta metadados fixos, RF/RN por módulo e notas do doc 02
    mods = []
    for mid, nome, dominio, deps in MODULOS:
        rfs = [x for x in r02["rf"] if x["mod"] == mid]
        mods.append({
            "id": mid, "nome": nome, "dominio": dominio, "dependencias": deps,
            "primeiraVersao": r07["_primeira"][mid],
            "versoes": r07["_matriz"][mid],          # V1..V6: B básico, E evolução, C consolidação, - ausente
            "entregas071": r071["_matriz071"][mid],  # V1A, V1B, V1C no doc 07.1
            "rf": [intervalo(rfs[0]["id"])[0], intervalo(rfs[-1]["id"])[0]] if rfs else [],
            "totalRf": len(rfs), "totalRn": sum(1 for x in r05["rn"] if x["mod"] == mid),
            "tituloDoc02": r02["rfNotas"].get(mid, {}).get("titulo", ""),
        })
    escrever("piloto", {**r01, **{k: r02[k] for k in ("rf", "rfNotas", "rotasPerfil", "riscos02", "fases02", "permissoesProposta", "funcoes02")}})
    escrever("modulos", {"modulos": mods})
    escrever("arquitetura", r03)
    escrever("dados", r04)
    escrever("regras", r05)
    escrever("vini", r06)
    escrever("mvp", {k: v for k, v in {**r07, **r071}.items() if not k.startswith("_")})
    print(f"\nGravado em {SAIDA}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
