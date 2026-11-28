# Plano e guia: ambiente local em containers e app nativo (Capacitor)

Parte 1 (containers) e Parte 2 (app Android) do plano de 27/11/2026. Decisões D15 a D17 em `docs/decisoes.md`. Este arquivo é o guia de uso; o que ainda não existe está marcado como **pendente**.

## Parte 1: rodar tudo local (feito)

Requisitos: Docker Desktop rodando e Node. Nada mais (a CLI do Supabase vem como devDependency, versão 2.x).

```
npm install
npm run local:up        # Supabase local + seed + app em http://localhost:8080
```

O que o `local:up` faz: sobe o Supabase em Docker (Postgres, Auth, Storage, Edge Functions), aplica as migrations de `supabase/migrations/`, grava `.env.local` com as chaves públicas locais, cria os dados fictícios (`scripts/local/seed.mjs`) e sobe o container `web` (Vite com hot reload).

| Serviço | Endereço |
|---|---|
| App (hot reload) | http://localhost:8080 |
| App, build estático (`-- --preview`) | http://localhost:8081 |
| Supabase Studio | http://127.0.0.1:54323 |
| Caixa de e-mail de teste | http://127.0.0.1:54324 |
| API Supabase | http://127.0.0.1:54321 |

Usuários de teste (fictícios, só existem no banco local; senha `Vitrinei#local1`): `master@`, `admin@`, `produtor@`, `cliente@` e `misto@vitrinei.local`. O produtor "Padaria Exemplo (fictícia)" tem 3 produtos e 1 serviço.

Outros comandos: `npm run local:down`, `local:reset` (recria o banco pelas migrations e refaz o seed), `local:logs`, `local:status`, `local:functions` (serve as edge functions com `supabase/functions/.env.local`).

### Perfil nuvem (opcional, cuidado)

Aponta o container `web` para o projeto real: copie `.env.example` para `.env.nuvem`, preencha e rode `npm run local:up -- --perfil nuvem --sim-nuvem`. Sem `--sim-nuvem` o comando recusa. **Qualquer teste escreve nos dados reais**, e as correções de segurança (`docs/planos/seguranca.md`) ainda não foram feitas.

### Limites do perfil local

- Login com Google (Lovable Cloud Auth) não funciona; entre por e-mail e senha.
- Sem `LOVABLE_API_KEY` (em `supabase/functions/.env.local`, não versionado) o Vini usa só o motor determinístico e as funções de IA e de imagem retornam erro.
- E-mails de ativação e de reset chegam à caixa de teste (porta 54324), não ao Resend.
- A migration `20260530150408_dae6b8de-...sql` (papel master para um usuário real da nuvem) foi protegida com `WHERE EXISTS (SELECT 1 FROM auth.users ...)`; sem isso o `supabase start` falha no banco local. Na nuvem ela já estava aplicada, então nada muda lá. Migrations novas não devem referenciar usuários por id fixo.
- A imagem Docker instala dependências com `npm ci --ignore-scripts` (o `prepare` roda `git config`, e a imagem não tem git).
- Validado em 28/11/2026: `local:up`, `local:up -- --preview` (8081 com fallback SPA), logins dos 5 papéis, seed idempotente, hot reload, `local:reset` e `local:down`.
- O `project_id` do `supabase/config.toml` é `vitrinei-local`, de propósito diferente do projeto real: nunca rode `supabase link` ou `db push` a partir deste repositório sem saber o que está fazendo.

## Parte 2: app Android com Capacitor (pendente)

Branch própria, depois da Parte 1. Escopo: Android primeiro; iOS exige Mac e Xcode. Resumo do desenho: `capacitor.config.ts` por ambiente, `server.hostname` igual ao domínio público para que `window.location.origin` já gere os links certos sem editar `WalletPage`, build do APK debug em container (`Dockerfile.android`) e plugins só onde o código já usa recurso nativo (voz e geolocalização). Pontos em aberto: `appId` definitivo (`br.com.vitrinei.app` é suposição), domínio público e PNG-fonte do ícone.
