# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Regras do time (valem para todo mundo, inclusive o Claude)

1. **Leia o `INDICE.toon` primeiro.** Antes de qualquer grep, glob ou leitura de código, leia `INDICE.toon` na raiz: uma linha por arquivo ou pasta, com tipo, resumo, de quais features depende e quais tabelas, `rpc:` e `fn:` usa. Só procure por grep se o índice não resolveu, e diga qual termo faltou para o arquivo ganhar um `@resumo` melhor. Para produto, regras de negócio, decisões e planos, use o repo `vitrinei-conhecimento` (D22): o `INDICE.toon` dele, num clone ao lado (`../vitrinei-conhecimento`), ou o MCP `vitrinei-conhecimento` (`buscar`, `ler_documento`, `decisao`).
2. **Toda alteração atualiza o índice.** Arquivo novo, movido, renomeado ou removido: rode `node scripts/gerar-indice.mjs` (`npm run indice`) e inclua `INDICE.toon` no commit. Nunca edite o índice à mão. Arquivo novo leva `// @resumo: <o que faz, com os termos que alguém usaria para achá-lo>` na primeira linha (em `src/features/*` isso é obrigatório e o CI confere com `npm run indice:check`). O hook `pre-commit` regenera o índice e bloqueia arquivo novo sem `@resumo`; um hook do Claude também o regenera após cada Edit/Write.
3. **Todo commit termina com** `Co-Authored-By: MarcalSPedro <185533268+MarcalSPedro@users.noreply.github.com>`. O hook `commit-msg` acrescenta se faltar. Os hooks ficam em `.githooks/` e são ativados por `npm install` (`prepare` define `core.hooksPath`); se clonou e não rodou, `git config core.hooksPath .githooks`.
4. **Código novo vai em `src/features/<feature>/`** (estrutura abaixo). Não coloque lógica nova em `src/pages/`.
5. **Nada vai direto para a `main`: passa antes pela `hml`.** PRs de trabalho têm a `hml` como base, e só a `hml` vai para a `main`. A `hml` não tem CI por enquanto. Detalhes e pendências em `planos/fluxo-de-branches.md` do `vitrinei-conhecimento` (D18).

### Estrutura por feature

```
src/features/<nome>/
  index.ts        API pública: só o que outras features podem usar
  api.ts          ÚNICA camada que chama supabase.from / rpc / functions.invoke
  hooks.ts        useQuery / useMutation sobre o api.ts (QueryClient já existe em App.tsx)
  <Nome>Page.tsx  página fina (~300 linhas)
  components/ lib/  UI e lógica pura da feature (lib/ é a que se testa com Vitest)
  README.md       1 parágrafo; vira o resumo da pasta no índice
src/pages/<X>.tsx shim de 1 linha (`export { default } from "@/features/..."`): o Lovable ainda edita o repo e acha as rotas por aqui
```

- Uma feature só usa outra por `@/features/<x>` (o `index.ts`), nunca por caminho interno; `components/ui` e `lib` não importam de `features`. Comunicação sem import direto: contexto ou `CustomEvent` (como o `vini:open`). O ESLint avisa (`no-restricted-imports`, hoje `warn`; vira `error` por pasta migrada).
- Supabase fora de `api.ts` é legado a migrar. O que ainda não foi migrado (`pages/`, `components/`, `hooks/`) está em `plano-organizacao-codigo.md` do `vitrinei-conhecimento` (A3/A4).
- **Dinheiro não migra ainda:** `WalletPage`, `SubscriptionPage` e checkout só entram em `features/wallet` e `features/subscription` depois da Fase 1 de segurança (`planos/seguranca.md` do `vitrinei-conhecimento`). Não refatore essas telas, nem RLS, antes disso.
- Não edite `src/integrations/supabase/*` (gerado pelo Lovable).

## Visão geral

Vitrinei: plataforma que conecta consumidores a produtores/MEIs/comerciantes locais, com painel de gestão (MEI), app do cliente, painel admin e o assistente "Vini" (IA). Projeto gerado e sincronizado com o Lovable (Vite + React + TS + Tailwind + shadcn/ui, backend Supabase). O documento de alinhamento do produto (módulos, perfis, MVP, regras de indicações/comissões) e todo o resto da documentação estão no repo `vitrinei-conhecimento`.

**Repositórios da org `vitrinei-ai` (D22):** este repo é o web/PWA do Lovable, com o Supabase junto (o Lovable sincroniza um repo único). `vitrinei-conhecimento`: documentação, regras de negócio, decisões, planos e o gerador do guia. `vitrinei-app`: app mobile React Native e o desenho dele (`design/`). `vitrinei-backend` só depois da saída do Lovable. A cópia publicada do guia (`public/guia/`, rota `/guia`) é gerada no `vitrinei-conhecimento`: para atualizar, copie a pasta `guia/` de lá para cá.

## Comandos

- **Ambiente local em containers** (guia em `planos/local-e-app.md` do `vitrinei-conhecimento`): `npm run local:up` sobe o Supabase local (Docker, pelas migrations), faz o seed fictício e sobe o container `web` em http://localhost:8080; `local:down`, `local:reset`, `local:logs`, `local:status`, `local:functions`. Perfil nuvem só com `-- --perfil nuvem --sim-nuvem` (escreve em dados reais). Usuários de teste: `master@`, `admin@`, `produtor@`, `cliente@`, `misto@vitrinei.local`, senha `Vitrinei#local1`. Sem `LOVABLE_API_KEY` o Vini usa só o motor determinístico; login com Google não funciona no local. Nunca rode `supabase link`/`db push` daqui (o `project_id` do `config.toml` é `vitrinei-local` de propósito).
- `npm run dev` — Vite na porta 8080
- `npm run build` / `npm run build:dev` / `npm run preview`
- `npm run lint` — ESLint
- `npm test` — `vitest run` (jsdom, `src/**/*.{test,spec}.{ts,tsx}`, setup em `src/test/setup.ts`); `npm run test:watch` para modo watch
- Um teste só: `npx vitest run src/test/example.test.ts` ou `npx vitest run -t "nome do teste"`
- Playwright usa `lovable-agent-playwright-config` (`playwright.config.ts`)
- Há `package-lock.json`, `bun.lock` e `bun.lockb`; o README manda usar npm
- Alias `@` → `src/`. TS com `strict: true`, mas `noImplicitAny: false`

## Arquitetura

### Frontend (`src/`)

- `App.tsx` concentra os providers (Theme → Auth → Cart → Favorites → QueryClient → Router → Conversion → AiSession → BackgroundJobs) e todas as rotas. Só `ViniHome`, `AuthPage` e `NotFound` são eager; o resto é `lazy` via `LazyRoute` (ErrorBoundary + Suspense + skeleton). Rotas passam por `ForceResetGuard` (redireciona para `/reset-password` se `must_reset_password`); `/admin` passa por `AdminRoute` (role admin/master).
- **Auth** (`contexts/AuthContext.tsx`): hidrata `profiles` + `user_roles` fora do callback de `onAuthStateChange` (via `setTimeout`) para evitar deadlock do lock do Supabase. Nunca chame o supabase dentro desse callback. Contas `inactive`/`banned` são deslogadas.
- **Permissões**: `lib/permissions.ts` é a única fonte da matriz `PERMISSIONS` (chaves `area.feature`) e de `WRITE_PERMISSIONS` (bloqueadas em estado lead/paywall). Não duplique checagens em componentes; use `hooks/usePermissions.ts`, `PermissionGate` e `AccessGate`. Papéis: master, admin, moderator, user, client, provider, mixed.
- **Dados reais vs. mock** (regra em `.lovable/.memory/constraints/no-mocks-in-production.md`): páginas de produção (`/client`, `/mei`, `Landing`) nunca importam `@/data/mockData`; usam `useClientCatalog()` e `useMeiDashboard()`. Com o DB vazio, renderizam `<EmptyStateVini>` (dispara o `CustomEvent` `vini:open` no `window`). Só as páginas de demo (`ServiceManagementDemo`, `ClientJourneyDemo`, `MeiManagerDemo`, `DropshippingDemo`, `SupportCenterDemo`) podem usar mocks, e devem exibir o badge "Demo". Elas ficam em `src/demo/` (junto de `Demos` e `ProcessFlows`), não em `src/pages/`. Pendência: `ClientApp.tsx` e `hooks/useClientCatalog.ts` ainda importam `@/data/mockData`.
- `components/` é agrupado por domínio (`access`, `cart`, `favorites`, `referral`, `layout`, `vini`, `landing`, `admin`, `radar`, `storefront`, `flows`); `ui/` é só shadcn. Não deixe componentes soltos na raiz de `components/`.
- **Vini** (assistente de IA): UI em `components/vini/` (`ViniScene` usa imagens de fundo; three/react-three-fiber só entra na rota lazy `/radar-urgencia`), saudações e sugestões em `lib/viniBrain.ts` (o Vini nunca diz que é uma IA), estado em `contexts/AiSessionContext`. Backend nas edge functions `ai-router`, `vini-chat` e `vini-brain-learn`.
- `components/ui/` é shadcn/ui (`components.json`); telas admin ficam em `components/admin/`. Textos da UI são em português.

### Backend (`supabase/`)

- `src/integrations/supabase/client.ts` e `types.ts` são gerados; não edite à mão.
- `supabase/migrations/` (~100 SQLs com nomes gerados pelo Lovable) é a fonte do schema.
- `supabase/functions/*` são Edge Functions Deno (create/delete/activate-user, process-sale, ai-router, vini-chat, import/enrich, imagens etc.); código compartilhado em `_shared/` (`aiCredits`, `intentEngine`, `viniBrain`, `imageUnderstanding`).
- **Fluxo de IA**: `ai-router` roda primeiro o motor determinístico (`_shared/intentEngine`, que cruza a mensagem com o estoque real; confiança ≥ 0.6 responde sem gastar crédito) e só depois chama o LLM (`LOVABLE_API_KEY`), respeitando o toggle global de economia de créditos (`getAiMode`, modo `off`).
- `.env` guarda apenas URL e chaves públicas do Supabase (`VITE_SUPABASE_*`).
