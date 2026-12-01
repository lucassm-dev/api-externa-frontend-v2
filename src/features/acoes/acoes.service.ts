import { http } from '@/core/api/http';
import { Pagina } from '@/core/api/pagina';
import { Mercado } from '@/features/carteiras/carteiras.model';
import { ACOES_POR_PAGINA, Acao, normalizarTicker } from './acoes.model';

export const acoesService = {
  /**
   * Não existe cadastro de ação: o ADMIN pesquisando com o mercado inclui no
   * catálogo o que ainda não está lá (ADR-015 e AC-605 do backend). Sem o
   * mercado, ticker fora do catálogo volta ACA-001; com ele, para o investidor,
   * AUT-007. Ticker que não existe na fonte volta EXT-008.
   */
  pesquisar(ticker: string, mercado?: Mercado): Promise<Acao> {
    return http.get<Acao>(`/acoes/ticker/${normalizarTicker(ticker)}`, mercado ? { params: { mercado } } : {});
  },

  listar(pagina: number, tamanho = ACOES_POR_PAGINA): Promise<Pagina<Acao>> {
    return http.get<Pagina<Acao>>('/acoes', { params: { page: pagina, size: tamanho } });
  },

  /** Só o catálogo, sem incluir nada: não achar é resultado vazio, não falha (detalhe pela URL, AC-147). */
  async porTicker(ticker: string): Promise<Acao | null> {
    try {
      return await http.get<Acao>(`/acoes/ticker/${normalizarTicker(ticker)}`);
    } catch {
      return null;
    }
  },

  /**
   * Só sai quando o investidor pede (ADR-005). `forcar` ignora o cache e vai
   * direto à fonte, consumindo a cota compartilhada por todos — por isso é
   * parâmetro explícito e nunca o padrão.
   */
  atualizarCotacao(id: number, forcar = false): Promise<Acao> {
    return http.put<Acao>(`/acoes/${id}/atualizar-cotacao`, undefined, forcar ? { params: { forcar: 'true' } } : {});
  },
};
