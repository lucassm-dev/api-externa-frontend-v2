import { Pause, Play } from 'lucide-react';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/*
 * Adaptado do Marquee do Magic UI (registro `marquee`, conferido em
 * 2026-11-22). Mudanças: a primeira cópia é a lista de verdade e as outras são
 * decorativas (aria-hidden); pausa também com foco dentro, não só com o
 * ponteiro; e com "reduzir movimento" vira rolagem manual de uma cópia só
 * (AC-234, AC-235, AC-302). Anima apenas transform (AC-233). O botão de pausar
 * cobre quem não tem ponteiro nem foco dentro da faixa, como no toque (WCAG
 * 2.2.2, AC-416, AC-417).
 */
interface Props {
  /** A lista real. `copia` recebe a mesma lista sem marcadores, para as repetições. */
  conteudo: ReactNode;
  copia: ReactNode;
  /** Segundos de uma volta: o produto mantém a velocidade constante por item (Q-029). */
  duracao: number;
  repeticoes?: number;
  /** O que rola, para o nome do botão: "Pausar cotações". */
  assunto: string;
  className?: string;
}

export function Marquee({ conteudo, copia, duracao, repeticoes = 4, assunto, className }: Props) {
  const [pausado, setPausado] = useState(false);
  const grupo =
    'flex shrink-0 gap-(--gap) pr-(--gap) animate-marquee group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] group-data-[pausado=true]:[animation-play-state:paused] motion-reduce:animate-none';

  const rotulo = `${pausado ? 'Continuar' : 'Pausar'} ${assunto}`;

  return (
    <div className={cn('flex min-w-0 items-center', className)}>
      <div
        data-marquee
        data-pausado={pausado}
        style={{ '--duracao-marquee': `${duracao}s`, '--gap': 'var(--espaco-6)' } as CSSProperties}
        className="group flex min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)] motion-reduce:overflow-x-auto"
      >
        <ul className={cn(grupo, 'm-0 list-none p-0')}>{conteudo}</ul>
        {Array.from({ length: repeticoes - 1 }, (_, indice) => (
          <ul key={indice} data-grupo-clone aria-hidden="true" className={cn(grupo, 'm-0 list-none p-0 motion-reduce:hidden')}>
            {copia}
          </ul>
        ))}
      </div>
      {/* Na cor da faixa, não da superfície; o ::before leva o alvo de toque a 44px sem engrossar a barra. */}
      <button
        type="button"
        data-pausar-marquee
        aria-label={rotulo}
        title={rotulo}
        onClick={() => setPausado((atual) => !atual)}
        className={cn(
          'relative mx-1 grid size-7 flex-none cursor-pointer place-items-center rounded border-0 bg-transparent p-0 text-current',
          "before:absolute before:-inset-2 before:content-['']",
          'transition-colors duration-(--duracao-rapida) ease-(--entrada) hover:bg-[color-mix(in_srgb,currentColor_14%,transparent)]',
          'motion-reduce:hidden',
        )}
      >
        {pausado ? <Play aria-hidden="true" focusable="false" className="size-3.5" /> : <Pause aria-hidden="true" focusable="false" className="size-3.5" />}
      </button>
    </div>
  );
}
