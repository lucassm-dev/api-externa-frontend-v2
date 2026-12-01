# Spec: Legenda da composição que ocupa o cartão

> feature: composicao-legenda
> status: implementada

## Contexto

Em Desempenho, a composição da carteira ocupa a largura inteira, mas a rosca ficava
pequena à esquerda e a legenda espalhava ticker, participação e valor por colunas largas,
deixando a direita vazia ("gostei do gráfico, mas está muito vazio na parte da direita",
Lucas, 30/11/2026). Issue #73. A rosca, as cores e o destaque conjunto (AC-259 a AC-261)
continuam; muda a legenda.

## Histórias

### US-114 — Ler a composição sem atravessar espaço vazio

Como investidor, quero que a legenda da composição mostre o peso de cada ativo também como
comprimento, perto do nome, para que eu compare as fatias sem caçar números do outro lado
do cartão.

#### AC-413 — Cada linha traz o nome da empresa e uma trilha do peso

- **Dado** a composição com posições abertas
- **Quando** a legenda é exibida
- **Então** cada linha mostra o ticker e o nome da empresa, e uma trilha preenchida na
  proporção da participação (de 0 a 100%), na cor da fatia

#### AC-414 — A legenda fecha com o total alinhado às colunas

- **Dado** a composição com posições abertas
- **Quando** a legenda é exibida
- **Então** a última linha é o total, com a soma das fatias na coluna dos valores

## Fora de escopo

- Trocar a rosca por outro tipo de gráfico.

## Suposições

Nenhuma.

## Perguntas em aberto

Nenhuma.
