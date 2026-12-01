import { Search } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Botao } from '@/components/ui/botao';
import { Campo } from '@/components/ui/campo';
import { Esqueleto } from '@/components/ui/esqueleto';
import { ListaSuspensa } from '@/components/ui/lista-suspensa';
import { Paginador } from '@/components/ui/paginador';
import { Pagina } from '@/core/api/pagina';
import { ehErroTraduzido } from '@/core/erros/tradutor-erro';
import { sessao } from '@/core/sessao/sessao.service';
import { Mercado, rotuloDoMercado } from '@/features/carteiras/carteiras.model';
import { EstadoVazio } from '@/shared/estado-vazio';
import { Monograma } from '@/shared/monograma';
import { ValorComHorario } from '@/shared/valor-com-horario';
import { Acao, normalizarTicker } from './acoes.model';
import { acoesService } from './acoes.service';

/**
 * O catálogo compartilhado (ADR-002): existe uma só PETR4 no sistema inteiro, e
 * uma ação incluída serve a todos. Por isso o título é "Ações", nunca "Minhas
 * ações". Não há cadastro: o ADMIN buscando com o mercado inclui no catálogo o
 * ticker que ainda não está lá (ADR-015 do backend, AC-420); o investidor busca
 * só no catálogo, sem mercado (AC-418).
 *
 * Sem selo de posse, ao contrário das corretoras: marcar o que o investidor tem
 * exigiria varrer as posições de todas as carteiras dele — custo despropor-
 * cional e fora do v1 (PRD-006).
 *
 * A tela lê a cotação que o servidor já tinha e não pede atualização nenhuma:
 * a fonte gratuita é compartilhada e quem decide gastá-la é o investidor
 * (ADR-005).
 */
const OPCOES_DE_MERCADO = [
  { valor: 'BR', rotulo: 'Brasil', detalhe: 'B3, cotação em real' },
  { valor: 'US', rotulo: 'Estados Unidos', detalhe: 'Bolsas americanas, cotação em dólar' },
] as const satisfies ReadonlyArray<{ valor: Mercado; rotulo: string; detalhe: string }>;

export function ListaAcoes() {
  const navegar = useNavigate();
  const ehAdmin = sessao.papel() === 'ADMIN';
  const [pagina, setPagina] = useState<Pagina<Acao> | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [termo, setTermo] = useState('');
  const [mercado, setMercado] = useState<Mercado>('BR');
  const [buscando, setBuscando] = useState(false);
  const [recusa, setRecusa] = useState<string | null>(null);

  const irPara = useCallback(async (numero: number) => {
    setCarregando(true);
    try {
      setPagina(await acoesService.listar(numero));
    } catch {
      // A falha já virou mensagem na fundação; a lista fica como estava.
    }
    setCarregando(false);
  }, []);

  useEffect(() => {
    void irPara(0);
  }, [irPara]);

  /** EXT-008 e as outras recusas da fonte ficam no campo, com o que foi digitado (AC-411). */
  const buscar = async (evento: FormEvent) => {
    evento.preventDefault();
    const ticker = normalizarTicker(termo);
    if (!ticker || buscando) return;
    setBuscando(true);
    setRecusa(null);
    try {
      const acao = await acoesService.pesquisar(ticker, ehAdmin ? mercado : undefined);
      navegar(`/acoes/${acao.ticker}`);
    } catch (falha) {
      if (!ehErroTraduzido(falha)) throw falha;
      setRecusa(
        !ehAdmin && falha.codigo === 'ACA-001'
          ? 'Esta ação ainda não está no catálogo. Só o administrador inclui ações novas.'
          : falha.mensagem,
      );
    } finally {
      setBuscando(false);
    }
  };

  return (
    <section className="grid gap-5">
      <h1 className="m-0 text-titulo font-bold tracking-(--entrelinha-titulo)">Ações</h1>

      <p data-catalogo-compartilhado className="m-0 max-w-(--largura-leitura) text-texto-fraco">
        Este catálogo é compartilhado entre todos os investidores: cada ticker existe uma vez só no
        sistema.{' '}
        {ehAdmin
          ? 'Busque pelo ticker e pelo mercado: se a ação ainda não estiver aqui, ela entra na hora, com a cotação da fonte daquele mercado.'
          : 'Busque pelo ticker. Ações novas são incluídas pelo administrador.'}
      </p>

      <form onSubmit={buscar} className="flex max-w-2xl flex-wrap items-start gap-2">
        <Campo
          rotulo="Buscar por ticker"
          name="termo"
          autoComplete="off"
          autoCapitalize="characters"
          value={termo}
          onChange={(evento) => {
            setTermo(evento.target.value);
            setRecusa(null);
          }}
          erro={recusa}
          className="min-w-0 flex-[1_1_12rem]"
        />
        {ehAdmin && (
          <ListaSuspensa
            rotulo="Mercado"
            name="mercado"
            valor={mercado}
            opcoes={OPCOES_DE_MERCADO}
            aoEscolher={(novo) => {
              setMercado(novo);
              setRecusa(null);
            }}
            className="flex-[0_1_12rem]"
          />
        )}
        {/* Rótulo invisível: com a mensagem de erro no ticker, o botão continua na altura dos campos. */}
        <div className="grid gap-1.5">
          <span aria-hidden="true" className="invisible text-apoio font-medium">
            Buscar
          </span>
          <Botao intencao="secundaria" type="submit" ocupado={buscando}>
            <Search aria-hidden="true" focusable="false" />
            Buscar
          </Botao>
        </div>
      </form>

      {carregando ? (
        <Esqueleto formato="tabela" />
      ) : (
        pagina &&
        (pagina.content.length === 0 ? (
          <EstadoVazio
            titulo="Nenhuma ação no catálogo"
            descricao={
              ehAdmin
                ? 'O catálogo ainda não tem nenhum ticker. Busque uma ação pelo ticker e pelo mercado para incluir a primeira.'
                : 'O catálogo ainda não tem nenhum ticker. Ações novas são incluídas pelo administrador.'
            }
            rotuloAcao={ehAdmin ? 'Buscar uma ação' : undefined}
            aoAcionar={() =>
              document.querySelector<HTMLInputElement>('input[name="termo"]')?.focus()
            }
          />
        ) : (
          <>
            <ul className="m-0 grid list-none gap-2 p-0">
              {pagina.content.map((acao) => (
                <li
                  key={acao.id}
                  data-acao={acao.id}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-1 rounded-grande border border-borda bg-superficie px-4 py-3 transition-colors duration-(--duracao-rapida) hover:bg-[color-mix(in_srgb,var(--cor-acento)_6%,var(--cor-superficie))] md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)_minmax(0,0.8fr)_3.5rem_minmax(0,1.5fr)]"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Monograma ticker={acao.ticker} />
                    <Link
                      data-ticker
                      to={`/acoes/${acao.ticker}`}
                      className="font-semibold text-texto no-underline hover:underline"
                    >
                      {acao.ticker}
                    </Link>
                  </span>
                  <span
                    data-empresa
                    className="truncate text-apoio text-texto-fraco max-md:col-span-2 max-md:row-start-2"
                  >
                    {acao.nomeEmpresa}
                  </span>
                  <span data-mercado className="text-apoio text-texto-fraco max-md:hidden">
                    {rotuloDoMercado(acao.mercado)}
                  </span>
                  <span
                    data-moeda
                    className="font-numero text-rotulo text-texto-fraco max-md:hidden"
                  >
                    {acao.moeda}
                  </span>
                  <span className="justify-self-end text-right max-md:col-start-2 max-md:row-start-1 [&_[data-valor-com-horario]]:justify-end">
                    <ValorComHorario
                      valor={acao.cotacaoAtual}
                      moeda={acao.moeda}
                      obtidoEm={acao.dataHoraCotacao}
                    />
                  </span>
                </li>
              ))}
            </ul>

            {pagina.totalPages > 1 && (
              <Paginador
                pagina={pagina.number + 1}
                totalPaginas={pagina.totalPages}
                totalItens={pagina.totalElements}
                itensPorPagina={pagina.size}
                aoMudarPagina={(numero) => void irPara(numero - 1)}
              />
            )}
          </>
        ))
      )}
    </section>
  );
}
