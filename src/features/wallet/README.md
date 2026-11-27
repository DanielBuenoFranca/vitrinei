Carteira do usuário (saldo, movimentações, saques e cashback). Fronteira reservada: `src/pages/WalletPage.tsx` ainda não foi migrada para cá porque mexe em dinheiro e só migra depois da Fase 1 de segurança (`docs/planos/seguranca.md`).

Quando migrar: `api.ts` chama só RPCs do servidor (nada de cálculo de saldo no cliente), `hooks.ts` usa `useQuery`/`useMutation`, `WalletPage.tsx` vira página fina e `src/pages/WalletPage.tsx` vira um shim de reexport.
