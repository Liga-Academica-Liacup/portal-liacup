/*
 * A LEITURA PÚBLICA, comum a todas as coleções (change leitura-de-noticias-e-eventos, D1).
 *
 * Mora em `lib/supabase/` porque vale para notícias e eventos, e uma feature nunca importa
 * de outra. Quem chama continua sendo `features/<dominio>/dados.ts`, o único lugar que
 * fala com o banco: daqui sai só a forma do resultado, o limite e a espera de quem chama. O
 * pedido, com o tempo limite e a pausa, é de `pedido-ao-banco.ts`; o que se guarda, de
 * `resposta-guardada.ts` (change banco-sempre-acordado, D1 e D2).
 *
 * TRÊS GARANTIAS, cada uma marcada no ponto em que é cumprida:
 *   1. a leitura nunca lança: todo caminho de falha vira `indisponivel`;
 *   2. `indisponivel` é diferente de "nenhum item": a página decide o que mostrar;
 *   3. nem o resultado nem o registro do servidor levam a mensagem do banco, o conteúdo
 *      da resposta ou valor de variável (AS-06). Vale também para o que termina depois da
 *      resposta da página.
 */
import { after } from 'next/server'
import { FalhaDeLeitura, pedirAoBanco, registrar, type Pedido } from './pedido-ao-banco'
import { lerComRespostaGuardada } from './resposta-guardada'

/**
 * O resultado de uma leitura pública. `disponivel` com `itens: []` é "nenhum item";
 * `indisponivel` é "o banco não respondeu como devia, e não há resposta guardada". O aviso
 * na tela é da página que usar a leitura.
 */
export type ResultadoDeLeitura<T> =
  { situacao: 'disponivel'; itens: T[] } | { situacao: 'indisponivel' }

/**
 * Quanto a página inicial espera os blocos dela, em milissegundos (change
 * inicio-com-agenda-e-noticias, Q1 (c)). As páginas das coleções não pedem espera.
 */
export const ESPERA_MAXIMA_DA_INICIAL = 1_500

/**
 * O máximo de itens que uma lista mostra, peça quem pedir. Consequência: com mais de 50 itens
 * publicados numa lista, os que passam disso não aparecem no site.
 */
export const TETO_DE_ITENS = 50

/**
 * Quantos itens da lista quem chamou recebe: o pedido, até o teto. Menor que 1 ou não inteiro é
 * erro de programação, e lança antes de qualquer pedido; a página passa uma constante, e o
 * teste dela pega.
 */
export function limiteDaLeitura(limite: number): number {
  if (!Number.isInteger(limite) || limite < 1) {
    throw new RangeError(`O limite da leitura precisa ser um inteiro de 1 a ${TETO_DE_ITENS}.`)
  }
  return Math.min(limite, TETO_DE_ITENS)
}

type Leitura<Cliente, Linha, Item> = Pedido<Cliente, Linha> & {
  montar: (linha: Linha) => Item
}

/**
 * Faz uma leitura e devolve o resultado comum. `lista` é o nome fixo dela: quem lê a mesma
 * lista divide o pedido em curso, a pausa e a resposta guardada. `criarCliente` roda dentro do
 * pedido, para a falta do endereço ou da chave virar `indisponivel`; `consultar` recebe o sinal
 * que cancela o pedido quando o tempo limite acaba; `montar` roda a cada leitura, fora do que se
 * guarda, e copia campo a campo só o que é público, então coluna a mais que o banco mande não
 * sai.
 *
 * Com `esperaMaxima` (milissegundos, contados desta chamada), quem chamou recebe `indisponivel`
 * ao fim dela, mesmo esperando um pedido que outra visita começou. O pedido continua até
 * responder ou até o tempo limite, para a resposta boa ficar guardada para a visita seguinte.
 * Sem ela, a espera é a do pedido.
 */
export async function lerDoBanco<Cliente, Linha, Item>({
  esperaMaxima,
  ...leitura
}: Leitura<Cliente, Linha, Item> & { esperaMaxima?: number }): Promise<ResultadoDeLeitura<Item>> {
  const inteira = lerAteOFim(leitura)
  if (esperaMaxima === undefined) return inteira

  let relogio: ReturnType<typeof setTimeout> | undefined
  const espera = new Promise<'passou'>((passar) => {
    relogio = setTimeout(() => passar('passou'), esperaMaxima)
  })
  const primeiro = await Promise.race([inteira, espera])
  clearTimeout(relogio)
  if (primeiro !== 'passou') return primeiro

  terminarDepoisDaResposta(inteira)
  return { situacao: 'indisponivel' }
}

/*
 * Entrega o resto da leitura ao `after`, que segura o servidor até ela acabar. Chamado só no
 * fim da espera, e não antes: a página ainda espera esta leitura, então o pedido da página está
 * aberto, e o contexto dele atravessa o relógio. Vai como FUNÇÃO, e não como promessa: só assim
 * o Next espera também a gravação da resposta, que ele faz à parte do resultado lido aqui.
 *
 * `inteira` nunca rejeita (garantia 1). Fora de um pedido o `after` lança; a leitura segue
 * sozinha até o tempo limite, e quem chamou não vê erro.
 */
function terminarDepoisDaResposta(inteira: Promise<unknown>): void {
  try {
    after(async () => {
      await inteira
    })
  } catch {
    /* Sem o `after`, perde-se só a garantia de que o servidor espera o fim. */
  }
}

async function lerAteOFim<Cliente, Linha, Item>({
  montar,
  ...pedido
}: Leitura<Cliente, Linha, Item>): Promise<ResultadoDeLeitura<Item>> {
  /* GARANTIA 1: tudo abaixo está dentro do try. */
  try {
    const linhas = await lerComRespostaGuardada(pedido.lista, () => pedirAoBanco(pedido))
    /* GARANTIA 2: a resposta boa, mesmo sem linha, é `disponivel`. */
    return { situacao: 'disponivel', itens: linhas.map((linha) => montar(linha)) }
  } catch (falha) {
    /* GARANTIA 3: a falha do pedido já saiu no registro, uma vez por pedido, e a pausa não
       escreve nada. Aqui sai só o que não é dele, um defeito do cache ou da montagem, que sem
       esta linha passaria calado. */
    if (!(falha instanceof FalhaDeLeitura)) {
      registrar(pedido.dominio, new FalhaDeLeitura('resposta guardada'))
    }
    return { situacao: 'indisponivel' }
  }
}
