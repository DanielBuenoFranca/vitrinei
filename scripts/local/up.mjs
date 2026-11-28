#!/usr/bin/env node
// @resumo: CLI do ambiente local (npm run local:*): sobe/derruba o Supabase local (Docker, pela CLI) e o container web; perfis local e nuvem; reset e seed fictício.
//
// Uso (pelos npm scripts):
//   npm run local:up                         Supabase local + seed + web em http://localhost:8080
//   npm run local:up -- --preview            sobe também o build estático (nginx) em http://localhost:8081
//   npm run local:up -- --perfil nuvem --sim-nuvem   só o web, apontando para o projeto REAL (.env.nuvem)
//   npm run local:down | local:reset | local:logs | local:functions | local:status

import { spawnSync } from "node:child_process";
import { existsSync, writeFileSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const ENV_LOCAL = join(RAIZ, ".env.local");
const ENV_NUVEM = join(RAIZ, ".env.nuvem");
const FN_ENV = join(RAIZ, "supabase", "functions", ".env.local");
const FN_ENV_EXEMPLO = join(RAIZ, "supabase", "functions", ".env.local.example");

const args = process.argv.slice(2);
const comando = args[0] ?? "up";
const flag = (nome) => args.includes(`--${nome}`);
const valor = (nome, padrao) => {
  const i = args.indexOf(`--${nome}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : padrao;
};
const perfil = valor("perfil", "local");
const win = process.platform === "win32";

function rodar(cmd, cmdArgs, opcoes = {}) {
  const r = spawnSync(cmd, cmdArgs, { cwd: RAIZ, stdio: "inherit", shell: win && cmd === "npx", ...opcoes });
  if (r.status !== 0 && !opcoes.tolerar) {
    console.error(`\nFalhou: ${cmd} ${cmdArgs.join(" ")}`);
    process.exit(r.status ?? 1);
  }
  return r;
}

function capturar(cmd, cmdArgs) {
  const r = spawnSync(cmd, cmdArgs, { cwd: RAIZ, encoding: "utf8", shell: win && cmd === "npx" });
  if (r.status !== 0) {
    console.error(r.stderr || r.stdout);
    process.exit(r.status ?? 1);
  }
  return r.stdout;
}

function exigirDocker() {
  const r = spawnSync("docker", ["info"], { stdio: "ignore" });
  if (r.status !== 0) {
    console.error("O Docker não está rodando. Abra o Docker Desktop e tente de novo.");
    process.exit(1);
  }
}

// O compose interpola ${VITE_*}; em down/logs usamos valores de enfeite para não exigir o arquivo.
function compose(envFile, ...resto) {
  const env = { ...process.env };
  const argsEnv = [];
  if (envFile && existsSync(envFile)) argsEnv.push("--env-file", envFile);
  else Object.assign(env, { VITE_SUPABASE_URL: "x", VITE_SUPABASE_PUBLISHABLE_KEY: "x" });
  return rodar("docker", ["compose", ...argsEnv, ...resto], { env });
}

function sobreEnvDoPerfil() {
  return existsSync(ENV_LOCAL) ? ENV_LOCAL : existsSync(ENV_NUVEM) ? ENV_NUVEM : null;
}

switch (comando) {
  case "up": {
    exigirDocker();
    if (perfil === "nuvem") {
      if (!existsSync(ENV_NUVEM)) {
        console.error("Falta o .env.nuvem (VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY do projeto real). Veja .env.example.");
        process.exit(1);
      }
      if (!flag("sim-nuvem")) {
        console.error(
          "ATENÇÃO: o perfil nuvem aponta para os dados REAIS (usuários, carteira, comissões).\n" +
            "Qualquer teste escreve neles. Se é isso mesmo que você quer, rode de novo com --sim-nuvem.",
        );
        process.exit(1);
      }
      console.warn("⚠ Perfil NUVEM: o app vai escrever nos dados reais.");
      compose(ENV_NUVEM, "up", "-d", "--build", "web", ...(flag("preview") ? ["web-prod"] : []));
      console.log("\nApp (nuvem): http://localhost:8080");
      break;
    }

    console.log("1/4 Subindo o Supabase local (Postgres, Auth, Storage, Edge Functions)...");
    rodar("npx", ["supabase", "start"]);

    console.log("\n2/4 Gravando .env.local com as chaves do Supabase local...");
    const st = lerEnvTexto(capturar("npx", ["supabase", "status", "-o", "env"]));
    if (!st.API_URL || !st.ANON_KEY) {
      console.error("Não consegui ler API_URL/ANON_KEY de `supabase status -o env`.");
      process.exit(1);
    }
    writeFileSync(
      ENV_LOCAL,
      `# Gerado por npm run local:up. Não versionar.\nVITE_SUPABASE_URL=${st.API_URL}\nVITE_SUPABASE_PUBLISHABLE_KEY=${st.ANON_KEY}\nVITE_SUPABASE_PROJECT_ID=local\n`,
    );
    if (!existsSync(FN_ENV)) copyFileSync(FN_ENV_EXEMPLO, FN_ENV);

    console.log("\n3/4 Criando usuários e dados fictícios (seed)...");
    rodar("node", ["scripts/local/seed.mjs"]);

    console.log("\n4/4 Subindo o container web...");
    compose(ENV_LOCAL, "up", "-d", "--build", "web", ...(flag("preview") ? ["web-prod"] : []));

    console.log(`
Pronto.
  App:            http://localhost:8080${flag("preview") ? "   (build estático: http://localhost:8081)" : ""}
  Studio:         http://127.0.0.1:54323
  E-mails teste:  http://127.0.0.1:54324
  Usuários:       master@vitrinei.local, admin@vitrinei.local, produtor@vitrinei.local,
                  cliente@vitrinei.local, misto@vitrinei.local  (senha: Vitrinei#local1)
Sem LOVABLE_API_KEY o Vini só usa o motor determinístico; login com Google não funciona no local.`);
    break;
  }

  case "down": {
    exigirDocker();
    compose(sobreEnvDoPerfil(), "--profile", "preview", "down");
    rodar("npx", ["supabase", "stop"], { tolerar: true });
    break;
  }

  case "reset": {
    exigirDocker();
    rodar("npx", ["supabase", "db", "reset"]);
    rodar("node", ["scripts/local/seed.mjs"]);
    break;
  }

  case "logs": {
    compose(sobreEnvDoPerfil(), "logs", "-f", "web");
    break;
  }

  case "functions": {
    if (!existsSync(FN_ENV)) copyFileSync(FN_ENV_EXEMPLO, FN_ENV);
    rodar("npx", ["supabase", "functions", "serve", "--env-file", FN_ENV]);
    break;
  }

  case "status": {
    rodar("npx", ["supabase", "status"], { tolerar: true });
    compose(sobreEnvDoPerfil(), "ps");
    break;
  }

  default:
    console.error(`Comando desconhecido: ${comando}. Use up, down, reset, logs, functions ou status.`);
    process.exit(1);
}

function lerEnvTexto(texto) {
  return Object.fromEntries(
    texto
      .split(/\r?\n/)
      .map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"]*)"?\s*$/))
      .filter(Boolean)
      .map((m) => [m[1], m[2]]),
  );
}
