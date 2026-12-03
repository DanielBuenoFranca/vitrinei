# Protótipo Vitrinei

gerar um app demo da ferramenta para apresentação a investidores

1.Visão do MEI (Painel ERP): Focado na gestão financeira, estoque dropchip e acompanhamento de vendas vindas do ecossistema.2.Visão do Cliente Final (App de Benefícios): Focado na jornada de assinatura, escolha de planos, acionamento de serviços e compra de produtos com desconto.3.Visão Híbrida (Landing Page + Demo): Uma página que explica o negócio e permite navegar entre as funcionalidades principais dos dois lados.

Além disso, como você mencionou um "mini ERP", eu recomendo utilizarmos o scaffold web-db-user (Vite + React + Tailwind + Database). Isso nos permitirá simular o login, a troca de planos e a persistência de dados (como saldo e estoque) durante a apresentação.

1.Landing Page: Explicando o ecossistema e os planos.
2.Painel do MEI: Gestão de vendas, estoque dropchip e financeiro.
3.App do Cliente: Escolha de planos, catálogo de serviços/produtos e aplicação de descontos em tempo real.Ao final, fornecerei o link de acesso público para que você possa apresentar aos investidores.

Ao final gerar link Publico para acesso e apresentação aos investidores

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://vitrinei.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a61c9712-fc9e-429c-bec4-cecb81bc6392).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Repositórios do Vitrinei

Este repo é o web/PWA sincronizado com o Lovable, com o Supabase junto. A documentação, as regras de negócio e as decisões estão em `vitrinei-ai/vitrinei-conhecimento`; o app mobile e o desenho dele, em `vitrinei-ai/vitrinei-app`. Veja o quadro completo no README do `vitrinei-conhecimento` (D22).
