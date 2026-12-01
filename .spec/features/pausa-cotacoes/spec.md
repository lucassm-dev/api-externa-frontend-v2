# Spec: Pausar a barra de cotações

> feature: pausa-cotacoes
> status: implementada

## Contexto

A barra de cotações do painel rola sozinha e só parava com o ponteiro em cima ou com foco
dentro dela. Quem usa toque não tinha como pausar, e o WCAG 2.2.2 pede um jeito de pausar
movimento automático que dure mais de 5 segundos. Na triagem de suposições (#75), o Lucas
invalidou a ASM-056 e pediu um botão de pausar (30/11/2026). Issue #76.

## Histórias

### US-115 — Parar a barra para ler

Como investidor, quero pausar a barra de cotações com um botão, para ler uma cotação sem
ela fugir, inclusive no celular e pelo teclado.

#### AC-416 — O botão pausa e retoma a rolagem

- **Dado** a barra de cotações rolando
- **Quando** o investidor aciona o botão no fim da barra, por clique, toque ou teclado
- **Então** a rolagem para e continua parada até ele acionar o botão de novo, quando volta
  a rolar

#### AC-417 — O nome do botão diz o que ele vai fazer

- **Dado** o botão da barra de cotações
- **Quando** a barra está rolando ou pausada
- **Então** o nome acessível é "Pausar cotações" ou "Continuar cotações", com o ícone de
  pausa ou de reprodução; com movimento reduzido, a barra não rola e o botão não aparece

## Fora de escopo

- Lembrar a pausa entre visitas.

## Suposições

Nenhuma.

## Perguntas em aberto

Nenhuma.
