# Documentação do Vitrinei

O Vitrinei é uma plataforma que conecta consumidores a produtores, microempreendedores e comerciantes locais, com um assistente de IA (o Vini), gestão financeira simples para quem vende e um programa de indicações. A v1 é o piloto em Franca-SP, só com produtos.

Estes documentos mapeiam a ideia, registram o que foi decidido e organizam os planos de ação. Nada aqui foi executado no código. Para achar um documento por tema ou sinônimo, use o `INDICE.toon`.

## Ordem de leitura

1. `mapa-da-ideia.md`: produto, perfis, módulos, jornadas, escopo v1 e depois.
2. `decisoes.md`: o que foi definido na conversa e o que está em aberto.
3. `roadmap.md`: as frentes de trabalho, a ordem e as dependências.
4. `planos/`: um plano por frente (segurança, comercial, IA, afiliados) e o `planos/fluxo-de-branches.md` (todo código passa pela `hml` antes da `main`).
5. `diagnostico-v1.md` e `comparativo-gateways.md`: base de apoio.
6. `resumo-para-daniel.md`: texto pensado para o Daniel (dono do projeto).
7. `plano-organizacao-codigo.md`: organização do código e design system (a parte do Impeccable está adiada).

8. `planos/gestao-29-11/README.md`: os 8 documentos do Daniel (25 a 28/11/2026) e o guia que os compila, aberto no app em `/guia` (pública).

Ambiente publicado: `https://vitrinei.lovable.app/` (guia em `https://vitrinei.lovable.app/guia`). O deploy de produção é feito pelo botão Publish do Lovable.

## Fontes brutas

`conversas-e-ideias` (requisito e recorte da v1) e `contexto.md` (tabela-resumo da avaliação do código) vieram do dev responsável e **não devem ser editados**. O `contexto.md` cita "ver abaixo" para a segurança, mas termina sem essa seção; o conteúdo está em `planos/seguranca.md` e em `resumo-para-daniel.md`.

## Convenções

- `> [!DECISAO]`: ponto definido na conversa com o dev, a confirmar com o Daniel.
- `> [!CONFIRMAR]`: dúvida em aberto; toda dúvida aparece em `decisoes.md`.
- Status no índice: `origem` (fonte bruta, não editar) ou `rascunho` (não validado). Tipo: `indice`, `ideia`, `decisoes`, `plano` ou `diagnostico`.
- "Usuário" é quem usa o app; "dev" é o dev responsável pela análise.
- Nada jurídico ou tributário aqui é validado: depende de contador e jurídico.
- Sem segredos, valores do `.env` nem dados pessoais nestes arquivos.

## Manutenção do índice

Há dois índices. O `docs/INDICE.toon` (este diretório) é mantido à mão (`gerado_por: manual`): ao criar ou renomear um documento, atualize a linha dele e o campo `total`. O `INDICE.toon` da **raiz do repositório** indexa o código, é gerado por `node scripts/gerar-indice.mjs` e nunca se edita à mão; os hooks de git e do Claude o mantêm em dia. Para achar código, comece por ele; para achar documento, por este.
