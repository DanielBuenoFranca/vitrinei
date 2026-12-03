<!-- @resumo: Design system do app mobile Vitrinei (consumidor, V1A): principios, tokens, tipografia, componentes, navegacao, acessibilidade, regras de implementacao em React Native e pendencias de asset. -->
# Design system do app Vitrinei (consumidor)

Versão 0.2, aguardando aprovação. Protótipo navegável: `index.html`. Catálogo: `componentes.html`. Feedback do Dani (02/12/2026): `feedback-dani-2026-12-02.md`.
Escopo: visão do consumidor, V1A do doc 07.1 (telas TL-001 a TL-015, mais 005b, 006a e 006b). Sem pagamento de pedido.

Mudanças da v0.2: agenda do fornecedor na solicitação (sem campo de data livre), celular fora da solicitação (conversa pelo app, acompanhada pelo Vini), busca conversada, dois inícios (Escritório e Clássico) e modo visitante com preço oculto.

## Princípios

1. **Leve e rápido.** Uma família de fonte (2 pesos), zero libs de UI, animações com `Animated` nativo, sem blur.
2. **Identidade do Vini.** O assistente é o centro do Início. Glow ciano/magenta no tema escuro; escritório como fundo do Início e da entrada.
3. **Uma mão, polegar.** Navegação por 4 abas no rodapé, ações principais na barra inferior, alvo de toque ≥ 48dp.
4. **Honesto sobre dinheiro.** Nada é cobrado no app (V1A). Toda tela de pedido diz que nada é cobrado. O texto sobre quem combina pagamento e entrega está pendente de decisão do Dani (pagamento pelo sistema e entregador Vitrinei são V1B).
5. **Sem tela morta.** Toda lista tem estado de carregando, vazio, erro e offline (`telas/16-estados.html`).

## Tokens

Fonte única: `mobile-tokens.json`. `tokens.css` (protótipo) é gerado por `node scripts/design/gerar-tokens.mjs`, que também confere o contraste. No app, `mobile/src/design/tokens.ts` sairá do mesmo JSON. **Nenhuma cor, espaço ou tamanho solto nos componentes.**

| Grupo | Valores |
|---|---|
| Espaço | 0, 4, 8, 12, 16, 20, 24, 32, 40, 48 (escala de 4) |
| Raio | 8, 12, 16, 24, pílula |
| Alvo de toque | mínimo 48dp, ícone 24dp |
| Movimento | 120 / 220 / 360 ms; respeitar "remover animações" do sistema |

### Temas

- **Espacial (padrão, escuro):** fundo `#080b11`, primária ciano `#1ae0ff`, destaque magenta `#ff4de1`.
- **Comercial (claro):** fundo `#f5f7fa`, primária `#0b7694`.
- Origem: HSL de `src/index.css`, convertido para hex. **Divergência registrada:** o comentário do CSS diz `#0B0E14`, mas o HSL `222 35% 5%` resulta em `#080b11`; vale o HSL, que é o que a web renderiza.
- **Ajustes de contraste no tema claro:** a primária da web (`#229bc3`) dá 3,2:1 com texto branco e reprova o AA. No app usa `#0b7694` (5,2:1). Sucesso, aviso e perigo também foram escurecidos. No tema escuro, texto sobre perigo é escuro (`#090d15`) porque branco dá só 3,8:1.
- Todos os pares de texto passam ≥ 4,5:1 e as bordas de campo ≥ 3:1 (verificado pelo script nos dois temas).
- O tema é escolhido em Perfil; a escolha fica no aparelho. Padrão segue o Espacial (A13 da web está em aberto).

### Tipografia

Plus Jakarta Sans, só 400 e 700, embarcada no APK. (A web mistura Inter, Plus Jakarta e Space Grotesk; o app usa uma.) Piso de 12sp, sem os `text-[8..11px]` da web.

| Papel | Tamanho/linha |
|---|---|
| display | 28/34 |
| título | 22/28 |
| subtítulo | 17/24 |
| corpo / corpo forte | 15/22 |
| legenda | 13/18 |
| micro | 12/16 |

### Elevação e vidro

Sem `backdrop-filter`. "Vidro" = superfície translúcida + borda tintada. Elevação = só `elevation` do Android (cartão 2, flutuante 6).

## Componentes

Catálogo com estados em `componentes.html`: Button (primário, secundário, contorno, fantasma, perigo; padrão, desabilitado, carregando), IconButton, Input (padrão, foco, erro), SearchBar, Chip, Badge, Avatar (inclui Vini com anel), Card de produto, ListItem, Tab bar, Header, EmptyState com o Vini, Skeleton, Toast, BottomSheet, balão de chat com indicador de digitando.

Regras:
- Todo componente aceita `accessibilityLabel` quando só tem ícone.
- Estados de foco usam `foco` com halo de 3px.
- Botão carregando mantém a largura e bloqueia toque duplo.
- Os componentes viram `mobile/src/design/` com os mesmos nomes (Button, Input, Chip, Badge, Card, ListItem, EmptyState, Skeleton, Toast, Sheet).

## Navegação

```
Raiz
├─ Entrada (sem sessão): 001 Boas-vindas → 003 Login ↔ 002 Cadastro, 004 Recuperar
└─ App (abas): Início (005 Escritório ou 005b Clássico → 006 → 006a) | Buscar (007 → 006/008) | Favoritos (012) | Perfil (015)
   Empilhadas: 009 Produto, 010 Serviço, 011 Vitrine, 013 Carrinho, 014 Solicitação → 014b Enviada → 006b Conversa com o fornecedor
```

- **Visitante** (sem conta) entra e navega tudo, mas sem preços (`R$ ••,••`); favoritar, adicionar, continuar e solicitar abrem um painel do Vini pedindo a conta. O Vini age como vendedor da assinatura. Quem tem conta vê preços e executa.
- **Dois inícios, uma escolha em Perfil:** Escritório (cena do Vini em tela cheia, botões flutuantes, microfone) e Clássico (marketplace: cartão do Vini com Falar e Buscar, categorias, mais procurados). A aba Início abre o escolhido; o Vini pode sugerir a troca na conversa.
- **Busca por conversa:** termo ambíguo ("salgado") vira pergunta do Vini com opções clicáveis e saídas livres; o resultado mostra o que mais se encaixa e depois o segmento.
- **Comunicação só pelo app:** o fornecedor não vê o celular. O Vini acompanha a conversa (006b) e chama o atendimento humano quando preciso.
- **Data:** só se escolhe entre as opções da agenda do fornecedor. O Vini sugere a data que junta mais itens; item urgente vai na primeira data possível.
- O carrinho de intenção aparece como ícone com contador no cabeçalho de Início, Resultados e Favoritos.
- Voltar do 014b leva ao Início, não à tela anterior.

## Acessibilidade

- Contraste AA (conferido por script), alvos ≥ 48dp, fonte mínima 12sp, suporte a fonte ampliada do sistema (layouts sem altura fixa em texto).
- `accessibilityRole`, `accessibilityState` (selecionado, desabilitado) e `accessibilityLiveRegion` no contador de quantidade e nos toasts.
- Nunca só cor para dar estado: erro leva ícone e texto; selecionado leva ícone de check no chip.
- Voz (MVP-007) é complemento, nunca o único caminho.

## Regras de implementação (React Native)

- Tokens por `useTheme()`; nenhum `#hex` nos componentes (lint).
- `StyleSheet.create` por componente, sem biblioteca de estilo.
- Ícones por `react-native-svg` com os mesmos traços do protótipo (stroke 2, arredondado).
- Listas com `FlatList`, imagens com tamanho fixo e `resizeMode="cover"`, esqueleto com `Animated`.
- Imagens de produto: carregar a miniatura (largura ≤ 400px) na lista e a grande só no detalhe.

## Pendências de asset e conteúdo

- **Vini:** o PNG da web (`src/assets/vini-avatar.png`, 1,4 MB) é pesado. O protótipo usa uma versão de 300 px (180 KB). Falta uma versão otimizada (WebP/PNG ≤ 60 KB) e uma de cabeça para o avatar.
- **Ícone do app e splash:** não existem; só há `favicon.ico`. Preciso do PNG-fonte (1024×1024) e confirmação do `appId`.
- **Fotos:** os cartões usam placeholder. O app carrega a imagem do catálogo; sem imagem mostra o placeholder do protótipo.
- **Dados do protótipo:** nomes, preços, avaliações e a pessoa do perfil são **fictícios**.
- **Textos legais:** termos e política de privacidade do 002 dependem do Jurídico; o desenho só reserva o link.
- **Excluir conta (015):** a política de exclusão precisa de decisão (a loja Google Play exige o fluxo).

## Fora desta rodada

Visões de fornecedor, misto e admin; pagamento (V1B); clube (V1C); login com Google; push; modo offline completo.
