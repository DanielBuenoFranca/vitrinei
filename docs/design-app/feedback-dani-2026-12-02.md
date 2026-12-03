<!-- @resumo: Feedback do Dani de 02/12/2026 sobre o desenho do app (agenda do fornecedor, comunicacao so pelo app, busca conversada, dois inicios, visitante, pagamento, entregador, cadastro em niveis): o que mudou no prototipo, decisoes e backlog fora da rodada. -->
# Feedback do Dani sobre o desenho do app (02/12/2026)

Fonte: marcações na TL-014, 20 imagens de referência e respostas por escrito (WhatsApp, 01 e 02/12). Esta rodada mexeu só no protótipo (`docs/design-app/`). Rascunho: nada aqui foi validado com o time de produto.

## Aplicado no protótipo

| Pedido | Onde ficou |
|---|---|
| "Para quando?" deixa de ser texto livre; é escolha entre as opções do fornecedor (retirada) ou calendário de disponibilidade (entrega) | TL-014 |
| Vários itens e fornecedores: o sistema agrupa na melhor data (menos entregas) e o cliente confirma ou altera; item urgente sempre na primeira data possível; cada fornecedor recebe a sua solicitação | TL-013, TL-014 |
| Celular não pode ser entregue ao fornecedor; toda comunicação é pelo app, monitorada pelo Vini (mensagem não permitida, abusiva ou que peça ajuda humana vai para a Central de Atendimento) | TL-014, TL-014b, TL-006b (nova), TL-002 |
| "Falar com a loja" não cabe na solicitação; "Falar com o Vini" sim | TL-011 e catálogo de componentes |
| Pesquisa por conversa: "salgado" gera pergunta com opções clicáveis (festa, congelado, específico) e saídas livres; resultado mostra primeiro o que melhor se encaixa, depois o segmento | TL-006, TL-006a (nova), TL-007 |
| Dois públicos: início Escritório (jovem, botões flutuantes) e início Clássico (marketplace); o usuário escolhe, o Vini pode sugerir ou trocar na conversa | TL-005, TL-005b (nova), TL-006a, Perfil |
| Clássico sem a barra "O que você precisa hoje?" nem os chips de sugestão (riscados por ele): um único cartão do Vini com Falar e Buscar | TL-005b |
| Parte pública: o Vini vende; visitante entra, vê tudo, mas sem preços e sem executar; quer deixá-lo curioso | modo visitante em todas as telas de app; chave "Visitante" na bancada |

## Decisões tomadas nesta rodada

1. Escolha do início fica em Perfil (`vit-app-inicio`), separada do tema claro/escuro.
2. O visitante vê o app inteiro, com preços ocultos (`R$ ••,••`); favoritar, adicionar, continuar e solicitar abrem um painel do Vini pedindo a criação da conta. Substitui a decisão "login só para enviar a solicitação".
3. Cada fornecedor mantém uma agenda por item; o app só oferece o que a agenda permite.
4. A TL-005 (Escritório) passa a ser só a cena com botões flutuantes. "Perto de você" e "Serviços em destaque" migraram para o Clássico.

## Pendências para o Dani decidir

- **Texto de pagamento e entrega.** A TL-014 diz que a Vitrinei não cobra nada e que a forma de pagamento está pendente. O Dani quer pagamento definido pelo sistema (saldo, perfil, momento) e entrega por entregador da Vitrinei: isso contradiz "pagamento e entrega combinados direto com o fornecedor" da V1A.
- **Tipografia.** Ele pediu para explicar melhor (resposta em `componentes.html`, seção Tipografia). Falta dizer se prefere letra mais arredondada ou mais neutra.
- **Mascote.** O arquivo "…18 (3)" do pacote tem manchas vermelhas no peito; não usar como asset. O pacote traz versões do Vini com olhos amarelos e com olhos ciano: definir qual vale.
- **Arte vertical do escritório.** O ambiente espacial do Dani está na horizontal e ele parou na versão vertical (celular); o protótipo usa o `escritorio.jpg` recortado.

## Backlog fora desta rodada (não desenhado)

- **Pagamento (V1B):** usar o saldo da conta; o que faltar, Pix ou parcelado pelo sistema (crediário / cartão virtual Vini), conforme perfil, papel, saldo e plano. Depende da Fase 1 de segurança (`docs/planos/seguranca.md`).
- **Entregador Vitrinei**, nas mesmas regras de iFood, 99 e Uber: cadastro de entregador, radar de geolocalização online, entrega reunida (coleta em X, entrega em Y), confirmação por código.
- **Cadastro em níveis:** anônimo (sem cadastro); usuário do sistema (telefone validado, nome e e-mail); usuário com perfil definido (e-mail validado e registrado).
- **Após ativar a assinatura:** validação de geolocalização atual (permissão de acesso), ponto de coleta, região de atuação (cidade e endereço) e Pix para recebimento validado com envio e estorno de R$ 1, conforme o perfil e a assinatura.
- **Agenda de disponibilidade no cadastro do fornecedor:** datas e períodos por serviço ou, para produto, prazo de retirada (toda quinta, dia X/Y/Z, a partir das 0h). Fica no lado do fornecedor e exige modelo de dados (agenda por item).
- **Monitoramento das mensagens pelo Vini** (contato externo, abuso, pedido de ajuda humana) e fila da Central de Atendimento.
