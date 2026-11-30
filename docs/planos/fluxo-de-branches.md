# Fluxo de branches e homologação (`hml`)

Decisão D18 (`../decisoes.md`), conversa de 29/11/2026. Status: rascunho.

## Objetivo

A especificação do projeto vai divergir da `main`. Para que a `main` só receba código já validado, todo código passa antes por uma branch de homologação, a `hml`.

## Fluxo

```
feat/* , fix/* , chore/* , docs/*  ──PR──▶  hml  ──PR──▶  main
        (trabalho)                    (homologação)   (só código homologado)
```

## Regras

- Todo PR de trabalho tem como base a `hml`, nunca a `main`.
- A `main` só recebe PR vindo da `hml`.
- Sem push direto em `main` nem em `hml`.
- Nome de branch, chave do Jira e commits seguem o padrão do time (`padroes/git.md` da base de conhecimento). Todo commit termina com `Co-Authored-By: MarcalSPedro <185533268+MarcalSPedro@users.noreply.github.com>`.
- A `hml` **não tem CI por enquanto**. A CI da `main` continua como está (`.github/workflows/ci.yml`).

## Estado atual (29/11/2026)

- A `hml` foi criada em 29/11/2026 a partir do commit mais recente (eed17df, `feat/docker-local`), então já nasce com o índice do projeto, os hooks e o ambiente local em containers. A `main` ainda está em fdd9dd6.
- O `ci.yml` roda só em PR para a `main` e em push na `main`. PR para a `hml` não roda CI; o PR de `hml` para `main` roda, e é o portão.
- Nenhuma das duas branches tem proteção no GitHub: as regras acima valem por combinado do time (D19).

## Pendências

> [!CONFIRMAR] Proteção de branch no GitHub para `main` e `hml` (PR obrigatório, sem push direto). Por ora não se protege. Vira especificação do primeiro protótipo e o dev confirma depois de finalizados todos os planejamentos. Depende de acesso de administrador ao repositório (ver A11).

> [!CONFIRMAR] Quando e com que checagens a CI entra na `hml`?
