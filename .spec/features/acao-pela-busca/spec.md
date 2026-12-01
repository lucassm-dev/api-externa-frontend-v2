# Spec: Ação nova entra pela busca

> feature: acao-pela-busca
> status: implementada

## Contexto

O backend tirou o cadastro de ação: `POST /acoes` saiu (commit 646d2e0, ADR-015, spec-21 do
backend). Uma ação fora do catálogo entra nele quando alguém a pesquisa com o mercado, em
`GET /acoes/ticker/{ticker}?mercado=BR|US`; sem o mercado, ticker fora do catálogo continua
404 `ACA-001`. O front já pesquisava em vez de cadastrar, mas mantinha a tela "Cadastrar
ação" (`/acoes/nova`) e os atalhos para ela. Pedido do Lucas em 30/11/2026: "a parte de
Cadastrar ação tem que sair". Issue #71. Depois, no mesmo dia: a janelinha que abre para
escolher o mercado "tem que ficar bem configurada" (AC-415).

Esta spec substitui: acoes AC-121 a AC-124 (com a US-036) e AC-133; identidade-papel AC-319
e AC-320. A busca da tela Ações passa a levar o mercado e a incluir a ação nova (Q-057).

## Histórias

### US-113 — Achar qualquer ação pela busca

Como investidor, quero buscar um ticker escolhendo o mercado e cair na ação, esteja ela no
catálogo ou não, para operar sem um passo de cadastro.

#### AC-409 — A tela Ações não oferece cadastrar

- **Dado** a tela Ações, com ou sem ações no catálogo
- **Quando** ela abre
- **Então** não há botão nem atalho "Cadastrar ação" nem link para `/acoes/nova`, e o estado
  vazio do catálogo conduz à busca

#### AC-410 — A busca sai com o mercado escolhido e abre a ação

- **Dado** a busca da tela Ações, com o mercado Brasil marcado por padrão
- **Quando** o investidor busca um ticker
- **Então** sai `GET /acoes/ticker/{TICKER}?mercado=` com o mercado escolhido, nenhum `POST`,
  e a ação devolvida abre no detalhe, esteja ela antes no catálogo ou não

#### AC-411 — Ticker que a fonte não conhece é dito no campo

- **Dado** uma busca recusada com `EXT-008`
- **Quando** a tela trata a recusa
- **Então** o campo do ticker diz "Não encontramos este ticker no mercado selecionado.
  Confira o código e o mercado.", o ticker e o mercado continuam como estavam e a tela não
  sai do catálogo

#### AC-412 — Uma busca por vez

- **Dado** uma busca enviada e ainda sem resposta
- **Quando** o investidor envia de novo
- **Então** nenhuma outra pesquisa sai até a resposta chegar

#### AC-415 — A lista do mercado é desenhada pelo produto

- **Dado** a busca da tela Ações
- **Quando** o investidor abre a escolha do mercado, pelo clique ou pelo teclado
- **Então** abre uma lista do próprio produto, não a do navegador, com Brasil e Estados
  Unidos, cada um dizendo a bolsa e a moeda da cotação, e a escolha atual marcada

## Fora de escopo

- Deduzir o mercado pelo formato do ticker: erra em BDR e ETF (Q-057).

## Suposições

| ID | Suposição | Status | Resolução |
|---|---|---|---|
| ASM-102 | Pesquisar com `mercado` um ticker que já está no catálogo devolve a ação existente sem consultar a fonte, qualquer que seja o mercado pedido | confirmada | `AcaoService.buscarPorTicker` do backend procura no catálogo antes de olhar o mercado, e o AC-603 da spec-21 prova (lido em 30/11/2026) |

## Perguntas em aberto

| ID | Pergunta | Status | Resposta |
|---|---|---|---|
| Q-057 | Sem a tela de cadastro, como a tela Ações inclui uma ação nova? | respondida | A busca ganha a escolha do mercado (Brasil marcado); pesquisar fora do catálogo já inclui e abre a ação; `EXT-008` aparece no campo (Lucas, 30/11/2026) |
