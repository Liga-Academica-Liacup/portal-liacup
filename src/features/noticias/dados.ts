/*
 * Único lugar desta feature que fala com o banco (Princípio IX, zona Z1 do lint).
 * Nenhum componente chama o banco direto.
 *
 * A leitura pública das notícias (change leitura-de-noticias-e-eventos, D2 e D3). A forma
 * do resultado, o limite e o tempo limite são comuns às coleções, em
 * `lib/supabase/leitura.ts`.
 *
 * A leitura das arquivadas saiu nesta change: é leitura do painel (F16, R3), e sem sessão
 * devolvia sempre vazio. A R3 escreve a dela, com o cliente da sessão.
 */
import { lerDoBanco, limiteDaLeitura, type ResultadoDeLeitura } from '@/lib/supabase/leitura'
import { criarClienteDeLeituraPublica } from '@/lib/supabase/servidor'
import { enderecoSeguro } from '@/lib/utils/endereco-seguro'
import { ehCategoriaDaNoticia } from './regras'
import type { CategoriaDaNoticia, NoticiaPublica } from './tipos'

/*
 * Só as colunas do cartão (Seção 4 dos padrões). Não vão `corpo`, que nenhuma página
 * mostra ainda, nem `autor_id`, que o público nem pode ler (migração 0016). A categoria e a
 * fonte entraram na change pagina-noticias (migração 0017, D4).
 */
const COLUNAS = 'id, titulo, resumo, imagem_url, link_externo, data_noticia, categoria, fonte'

/**
 * As notícias que quem visita pode ver, da mais recente para a mais antiga e, na mesma
 * data, pela ordem da diretoria (1 primeiro). No máximo `limite`, até o teto.
 *
 * Com `categoria`, só as notícias dela: o filtro vai na consulta ao banco, e o limite
 * vale dentro da categoria (D4). Sem ela, as das duas.
 *
 * Nunca lança por causa do banco: falha vira `{ situacao: 'indisponivel' }`, diferente de
 * "nenhuma notícia". Lança só com limite inválido, antes de qualquer pedido.
 */
export function listarNoticiasPublicadas({
  limite,
  categoria,
  esperaMaxima,
}: {
  limite: number
  categoria?: CategoriaDaNoticia
  /** Milissegundos até desistir de esperar, sem cancelar o pedido. Padrão: o tempo limite. */
  esperaMaxima?: number
}): Promise<ResultadoDeLeitura<NoticiaPublica>> {
  const quantas = limiteDaLeitura(limite)

  return lerDoBanco({
    dominio: 'noticias',
    esperaMaxima,
    /* Chave publicável, com o cache de dados de 5 minutos (Q1 (a)). Só a resposta do banco
       fica no cache; o resultado é montado a cada chamada. */
    criarCliente: criarClienteDeLeituraPublica,
    consultar: (supabase, sinal) => {
      const publicadas = supabase
        .from('noticias')
        .select(COLUNAS)
        /* O filtro documenta a intenção; quem protege é a política (0009). */
        .eq('publicado', true)
        .eq('arquivado', false)
      /* Cada filtro é uma consulta, com a resposta guardada no cache dela (D4). */
      return (
        (categoria ? publicadas.eq('categoria', categoria) : publicadas)
          .order('data_noticia', { ascending: false })
          .order('ordem', { ascending: true })
          /* Só para a ordem ser sempre a mesma em empate total. */
          .order('id', { ascending: true })
          .limit(quantas)
          .abortSignal(sinal)
      )
    },
    /* Campo a campo: coluna a mais que o banco mande não sai. */
    montar: (linha) => ({
      id: linha.id,
      titulo: linha.titulo,
      resumo: linha.resumo,
      imagemUrl: enderecoSeguro(linha.imagem_url),
      linkExterno: enderecoSeguro(linha.link_externo),
      dataNoticia: linha.data_noticia,
      /* Código que esta versão do site não conhece sai nulo, sem etiqueta, e a notícia fica. */
      categoria: ehCategoriaDaNoticia(linha.categoria) ? linha.categoria : null,
      fonte: linha.fonte,
    }),
  })
}
