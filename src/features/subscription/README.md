Assinaturas e planos (Bronze, Prata, Ouro) e, depois, checkout e pedidos. Fronteira reservada: `src/pages/SubscriptionPage.tsx` e `hooks/useSubscriptionPlans.ts` ainda não foram migrados para cá porque tocam em cobrança e só migram depois da Fase 1 de segurança (`docs/planos/seguranca.md`).

A única fonte dos planos é `site_settings.subscription_plans` (decisão A6 de `docs/plano-organizacao-codigo.md`).
