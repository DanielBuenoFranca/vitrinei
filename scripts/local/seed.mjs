#!/usr/bin/env node
// @resumo: Seed do Supabase local com dados FICTÍCIOS: usuários de teste por papel (master, admin, produtor, cliente, misto), 1 produtor, produtos e serviços. Idempotente.
//
// Só roda contra o Supabase local (recusa qualquer URL que não seja 127.0.0.1/localhost).
// Pega as chaves de `supabase status -o env`; a service key nunca vai para .env.local nem para o browser.

import { spawnSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";

const RAIZ = new URL("../..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const SENHA = "Vitrinei#local1"; // só existe no banco local descartável

const st = spawnSync("npx", ["supabase", "status", "-o", "env"], {
  cwd: RAIZ,
  encoding: "utf8",
  shell: process.platform === "win32",
});
if (st.status !== 0) {
  console.error("Supabase local não está rodando. Rode: npm run local:up");
  process.exit(1);
}
const env = Object.fromEntries(
  st.stdout
    .split(/\r?\n/)
    .map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"]*)"?\s*$/))
    .filter(Boolean)
    .map((m) => [m[1], m[2]]),
);
const url = env.API_URL;
const chave = env.SERVICE_ROLE_KEY;
if (!url || !chave) {
  console.error("Sem API_URL/SERVICE_ROLE_KEY em `supabase status -o env`.");
  process.exit(1);
}
if (!/^https?:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/.test(url)) {
  console.error(`Recusado: ${url} não é um Supabase local.`);
  process.exit(1);
}

const sb = createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } });
const ok = (r, ctx) => {
  if (r.error) throw new Error(`${ctx}: ${r.error.message}`);
  return r.data;
};

const USUARIOS = [
  { email: "master@vitrinei.local", nome: "Master Teste", papel: "master" },
  { email: "admin@vitrinei.local", nome: "Admin Teste", papel: "admin" },
  { email: "produtor@vitrinei.local", nome: "Produtor Teste", papel: "provider", produtor: true },
  { email: "cliente@vitrinei.local", nome: "Cliente Teste", papel: "client", cliente: true },
  { email: "misto@vitrinei.local", nome: "Misto Teste", papel: "mixed", produtor: true, cliente: true },
];

async function garantirUsuario(u) {
  const { data } = await sb.auth.admin.listUsers({ page: 1, perPage: 200 });
  let user = data?.users?.find((x) => x.email === u.email);
  if (!user) {
    const r = await sb.auth.admin.createUser({
      email: u.email,
      password: SENHA,
      email_confirm: true,
      user_metadata: { full_name: u.nome },
    });
    if (r.error) throw new Error(`createUser ${u.email}: ${r.error.message}`);
    user = r.data.user;
  }
  // O trigger on_auth_user_created cria profile e wallet; aqui só ativamos e damos o papel.
  ok(await sb.from("user_roles").upsert({ user_id: user.id, role: u.papel }, { onConflict: "user_id,role" }), `role ${u.email}`);
  ok(
    await sb
      .from("profiles")
      .update({
        display_name: u.nome,
        status: "active",
        is_activated: true,
        is_provider: !!u.produtor,
        is_customer: !!u.cliente,
        city: "Franca",
        state: "SP",
      })
      .eq("user_id", user.id),
    `profile ${u.email}`,
  );
  return user;
}

const ids = {};
for (const u of USUARIOS) {
  ids[u.email] = (await garantirUsuario(u)).id;
  console.log(`  usuário ${u.email} (${u.papel})`);
}

// Produtor fictício, dono da vitrine do usuário "produtor".
const donoId = ids["produtor@vitrinei.local"];
let produtor = ok(await sb.from("providers").select("id").eq("user_id", donoId).maybeSingle(), "buscar produtor");
if (!produtor) {
  produtor = ok(
    await sb
      .from("providers")
      .insert({
        name: "Padaria Exemplo (fictícia)",
        type: "mei",
        segment: ["casa"],
        city: "Franca",
        address: "Rua Fictícia, 100",
        user_id: donoId,
        active: true,
      })
      .select("id")
      .single(),
    "criar produtor",
  );
}
console.log(`  produtor #${produtor.id}`);

const jaTem = ok(await sb.from("dynamic_products").select("id").eq("provider_id", produtor.id).limit(1), "buscar produtos");
if (jaTem.length === 0) {
  const nomeProd = "Padaria Exemplo (fictícia)";
  ok(
    await sb.from("dynamic_products").insert([
      { product_id: 9001, name: "Pão francês (kg)", price: 18.9, provider: nomeProd, provider_id: produtor.id, stock_type: "fisico", quantity: 50, tags: ["pao", "padaria"] },
      { product_id: 9002, name: "Bolo de fubá", price: 24, provider: nomeProd, provider_id: produtor.id, stock_type: "fisico", quantity: 12, tags: ["bolo", "doce"] },
      { product_id: 9003, name: "Café coado (garrafa 1L)", price: 15, provider: nomeProd, provider_id: produtor.id, stock_type: "fisico", quantity: 20, tags: ["cafe", "bebida"] },
    ]),
    "criar produtos",
  );
  ok(
    await sb.from("dynamic_services").insert([
      { service_id: 9101, name: "Encomenda de salgados para festa", segment: "eventos", provider: nomeProd, provider_id: produtor.id, price: 120, quantity: 5 },
    ]),
    "criar serviços",
  );
  console.log("  3 produtos e 1 serviço");
} else {
  console.log("  produtos já existiam");
}

console.log(`\nSeed ok. Senha dos usuários de teste: ${SENHA}`);
