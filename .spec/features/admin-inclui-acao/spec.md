# Spec: Só o ADMIN inclui ação nova pela busca

> feature: admin-inclui-acao
> status: implementada

## Contexto

O backend passou a reservar ao ADMIN a inclusão de ação nova no catálogo (PR #65 do backend,
AC-605 da spec-21): investidor que pesquisa ticker fora do catálogo informando o mercado
recebe 403 `AUT-007`; sem o mercado, ticker fora do catálogo continua 404 `ACA-001`. A tela
Ações (acao-pela-busca) oferecia a escolha do mercado a qualquer usuário. Decisão do Lucas em
30/11/2026, na triagem de suposições (#75). Issue #77.

Esta spec restringe ao ADMIN os critérios AC-410 e AC-415 de acao-pela-busca, sem reescrevê-los;
AC-409, AC-411 e AC-412 continuam valendo para os dois papéis.

## Histórias

### US-116 — Cada papel busca do jeito que pode

Como investidor, quero buscar uma ação do catálogo sem oferta de incluir o que eu não posso
incluir; como administrador, quero continuar incluindo ação nova pela busca.

#### AC-418 — O investidor busca só no catálogo

- **Dado** o investidor na tela Ações
- **Quando** ele busca um ticker
- **Então** não há escolha de mercado, a pesquisa sai sem o mercado (`GET /acoes/ticker/{TICKER}`)
  e a ação do catálogo abre no detalhe

#### AC-419 — Ticker fora do catálogo é explicado ao investidor

- **Dado** o investidor buscando um ticker que o catálogo não tem (404 `ACA-001`)
- **Quando** a tela trata a recusa
- **Então** o campo do ticker diz "Esta ação ainda não está no catálogo. Só o administrador
  inclui ações novas.", o ticker continua digitado e a tela não sai do catálogo

#### AC-420 — O ADMIN continua incluindo pela busca

- **Dado** o ADMIN na tela Ações
- **Quando** ele busca um ticker
- **Então** a escolha do mercado aparece, a pesquisa leva o mercado escolhido e a ação
  devolvida abre no detalhe, esteja ela antes no catálogo ou não

## Fora de escopo

- Pedido do investidor para o ADMIN incluir uma ação: não existe no backend.

## Suposições

| ID | Suposição | Status | Resolução |
|---|---|---|---|
| ASM-103 | O papel da sessão (`sessao.papel()`) basta para decidir a tela; o backend recusa o investidor de qualquer forma | confirmada | O backend checa o papel no token (AC-605 da spec-21, PR #65); a tela só evita oferecer o que seria recusado |

## Perguntas em aberto

Nenhuma.
