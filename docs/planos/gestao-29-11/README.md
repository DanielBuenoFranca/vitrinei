# Documentos de gestão do Daniel (25 a 28/11/2026) e o guia `/guia`

Esta pasta guarda as 8 fontes recebidas do Daniel (`01` e `02` em DOCX; `03` a `07.1` em PDF) e o app expõe a compilação delas como o **guia do projeto**, em `/guia` (rota pública): módulos M01–M17, 268 requisitos, 308 regras de negócio e 70 do Vini, 138 entidades de dados, backlog das versões V1 a V6, pendências e divergências entre os documentos, com busca por ID (`Ctrl K`) e links como `/guia#RN-115`.

Os documentos 03 a 07.1 são propostas “a aprovar”; os 01 e 02 são levantamento estático do piloto. O guia não valida o conteúdo e aponta as divergências na seção 12.

## Onde fica cada coisa

- `public/guia/`: o site estático (HTML, CSS e JS puros, sem build), servido pelo Vite. Também abre com duplo clique em `public/guia/index.html`. Design system do Vitrinei (temas Espacial e Comercial; `css/tokens.css` espelha `src/index.css`).
- `src/features/guia/`: a rota `/guia`, que só redireciona para `/guia/index.html` (o guia é isolado do React e das barras globais do app).
- `scripts/guia/`: o extrator que gera os dados do guia a partir das fontes desta pasta.

## Como atualizar

Os dados em `public/guia/js/data/*.js` são **gerados**; não edite à mão. Quando o Daniel mandar uma nova versão, substitua os arquivos desta pasta e rode, na raiz do repositório:

```
pip install pymupdf        # uma vez
python scripts/guia/extrair_dados.py
```

O script confere cada catálogo contra a contagem que o próprio documento declara (268 RF, 308 RN, 70 RV, 126 TD, 85/35/25 itens do backlog…) e **não grava nada** se algum número não bater: nesse caso o formato mudou e o extrator precisa de ajuste.

## Estrutura do guia

- `index.html`: casca e texto narrativo de cada seção; os blocos com `data-render="x"` são montados por `js/sections/*.js`.
- `js/core/`: DOM seguro (`h()`, sem `innerHTML`), tema, e o registro único dos itens com ID (`catalogo.js`) que alimenta busca e links.
- `js/ui/`: painel de detalhe, busca, tabela filtrável e abas.

## Acesso

Ambiente publicado: `https://vitrinei.lovable.app/` (o guia fica em `https://vitrinei.lovable.app/guia`). O push na `hml`/`main` só sincroniza o Lovable; o `/guia` só aparece no domínio depois de **publicar** no Lovable (Publish/Update). A rota é pública (sem login), por decisão do Pedro. O guia traz preços, modelos de receita e valores de contratação propostos; `noindex` e `Disallow: /guia/` no `robots.txt` só evitam buscadores. Os arquivos docx/pdf (~75 MB) não estão versionados.
