import { Check, ChevronDown } from 'lucide-react';
import { Select } from 'radix-ui';
import { cn } from '@/lib/utils';

export interface OpcaoDaLista<T extends string> {
  valor: T;
  rotulo: string;
  /** Segunda linha, mais fraca: o que a escolha significa. */
  detalhe?: string;
}

interface Props<T extends string> {
  rotulo: string;
  name: string;
  valor: T;
  opcoes: readonly OpcaoDaLista<T>[];
  aoEscolher: (valor: T) => void;
  className?: string;
}

/**
 * Lista curta com a janela desenhada pelo kit, não pelo sistema: mesma
 * superfície, borda e sombra dos cartões. Por baixo é o Select do Radix, então
 * teclado (setas, Enter, Esc, digitar a inicial) e leitor de tela continuam
 * funcionando. Para listas longas, a Selecao nativa segue melhor no celular.
 */
export function ListaSuspensa<T extends string>({ rotulo, name, valor, opcoes, aoEscolher, className }: Props<T>) {
  const escolhida = opcoes.find((opcao) => opcao.valor === valor);

  return (
    <div className={cn('grid gap-1.5', className)}>
      <Select.Root name={name} value={valor} onValueChange={(novo) => aoEscolher(novo as T)}>
        <span className="text-apoio font-medium text-texto" id={`${name}-rotulo`}>
          {rotulo}
        </span>
        <Select.Trigger
          aria-labelledby={`${name}-rotulo`}
          data-lista-suspensa={name}
          className={cn(
            'group flex h-11 w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded border border-borda bg-superficie pr-2.5 pl-3 text-left text-base text-texto',
            'transition-[border-color,box-shadow] duration-(--duracao-rapida) ease-(--entrada)',
            'hover:border-texto-fraco focus-visible:border-acento focus-visible:shadow-(--anel-foco) focus-visible:outline-none',
            'data-[state=open]:border-acento',
          )}
        >
          <span className="truncate">
            <Select.Value>{escolhida?.rotulo}</Select.Value>
          </span>
          <Select.Icon asChild>
            <ChevronDown
              aria-hidden="true"
              focusable="false"
              className="size-4 flex-none text-texto-fraco transition-transform duration-(--duracao-rapida) ease-(--saida) group-data-[state=open]:rotate-180"
            />
          </Select.Icon>
        </Select.Trigger>

        <Select.Portal>
          <Select.Content
            position="popper"
            sideOffset={6}
            collisionPadding={16}
            className="animacao-lista z-30 min-w-(--radix-select-trigger-width) overflow-hidden rounded-grande border border-borda bg-superficie p-1 shadow-media"
          >
            <Select.Viewport className="grid gap-0.5">
              {opcoes.map((opcao) => (
                <Select.Item
                  key={opcao.valor}
                  value={opcao.valor}
                  data-opcao={opcao.valor}
                  className={cn(
                    'relative grid cursor-pointer gap-0.5 rounded py-2 pr-9 pl-3 text-texto outline-none select-none',
                    'transition-colors duration-(--duracao-rapida) ease-(--entrada)',
                    // Na lista, quem marca o foco é o fundo da opção em destaque, como na lista nativa; o anel global sairia cortado.
                    'focus-visible:shadow-none data-highlighted:bg-superficie-alta data-[state=checked]:font-semibold',
                  )}
                >
                  <Select.ItemText>{opcao.rotulo}</Select.ItemText>
                  {opcao.detalhe && <span className="text-rotulo font-normal text-texto-fraco">{opcao.detalhe}</span>}
                  <Select.ItemIndicator className="absolute top-1/2 right-2.5 -translate-y-1/2 text-acento">
                    <Check aria-hidden="true" focusable="false" className="size-4" />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </div>
  );
}
