/*
 * A RESPOSTA GUARDADA de cada lista (change banco-sempre-acordado, D2). É o único arquivo que
 * usa o cache do Next: se ele retirar o `unstable_cache`, a troca é aqui.
 *
 * Não é o cache do `fetch` porque, ao atualizar por trás, o Next descarta o cancelamento
 * daquele pedido, e com o banco mudo ele ficaria aberto sem limite.
 *
 * O que o `unstable_cache` faz, e que decide a forma deste arquivo:
 *   - guarda tudo o que a função devolve, e nada quando ela lança. Por isso a falha não é
 *     guardada, e a última resposta boa continua valendo enquanto a atualização falhar;
 *   - usa como chave o nome da lista e o TEXTO da função. Por isso ela não tem valor nenhum
 *     escrito dentro, e nada de quem visita entra na chave;
 *   - quando a atualização por trás falha, escreve a chave e o erro no registro. Por isso o
 *     erro não leva linha nem mensagem do banco (AS-06).
 *
 * QUANDO A DIRETORIA MUDA ALGO (change publicar-noticias, D5), o site não espera os 5 minutos. São duas
 * funções, no fim do arquivo: uma para a mudança que o banco confirmou, e outra para a que pode ter
 * acontecido. Cada uma vale para todas as listas de um domínio, `noticias`, `eventos`, `edital` ou `inscricoes`, e só para elas.
 *
 * CADA RESPOSTA GUARDADA LEVA DUAS ETIQUETAS, uma de cada função: `noticias` e `noticias:sem-confirmacao`.
 * Não junte as duas. O Next guarda uma data de expiração por etiqueta, e o `'max'` escreve a dele, daqui
 * a um ano, por cima da anterior: com uma etiqueta só, uma notícia já tirada do ar voltava a aparecer numa
 * visita (`file-system-cache.js`, no Next 16.5.3).
 */
import { revalidateTag, unstable_cache, updateTag } from 'next/cache'
import { after } from 'next/server'
import { MILISSEGUNDOS_DE_TEMPO_LIMITE, type RespostaBoa } from './pedido-ao-banco'

/**
 * SEGUNDOS até a resposta guardada ser buscada de novo. Cinco minutos: num site
 * institucional, conteúdo de alguns minutos atrás é indistinguível de estar em dia.
 */
export const SEGUNDOS_DE_REVALIDACAO = 300

/**
 * Quanto se espera para avisar o Next pela segunda vez: o máximo que uma leitura dura, e mais um segundo.
 * Uma leitura começada antes da mudança já terminou, e o que ela guardou, com a versão antiga, sai junto.
 */
export const MILISSEGUNDOS_ATE_REPETIR = MILISSEGUNDOS_DE_TEMPO_LIMITE + 1_000

/** A etiqueta que só a mudança sem confirmação marca. */
const etiquetaSemConfirmacao = (dominio: string) => `${dominio}:sem-confirmacao`

/** Só o sucesso completo é guardado. O `unstable_cache` não confere: quem confere é daqui. */
const SUCESSO_COMPLETO = 200

/** O erro neutro que impede de guardar uma resposta com itens e outro código de sucesso. */
class RespostaQueNaoSeGuarda extends Error {
  constructor() {
    super('resposta servida, e não guardada')
  }
}

/**
 * As linhas guardadas da lista ou, sem elas, as que `pedir` trouxer. Vencida a validade, as
 * guardadas saem na hora e `pedir` roda por trás. Rejeita com a falha de `pedir`. Do `dominio` saem
 * as duas etiquetas com que se guarda.
 */
export async function lerComRespostaGuardada<Linha>(
  { dominio, lista }: { dominio: string; lista: string },
  pedir: () => Promise<RespostaBoa<Linha>>
): Promise<readonly Linha[]> {
  /* As linhas que não se guardam chegam a quem chamou por aqui, e nunca pelo erro. É um por
     chamada: quem se junta a um pedido em curso também as recebe. */
  const porFora: { linhas?: readonly Linha[] } = {}
  try {
    return await unstable_cache(
      async () => {
        const { linhas, status } = await pedir()
        if (status === SUCESSO_COMPLETO) return linhas
        porFora.linhas = linhas
        throw new RespostaQueNaoSeGuarda()
      },
      [lista],
      { revalidate: SEGUNDOS_DE_REVALIDACAO, tags: [dominio, etiquetaSemConfirmacao(dominio)] }
    )()
  } catch (falha) {
    if (porFora.linhas) return porFora.linhas
    throw falha
  }
}

/**
 * O banco CONFIRMOU uma mudança num item que já existia: a visita seguinte espera a versão nova. Chame
 * numa ação, antes do `redirect`, que interrompe o que vier depois.
 *
 * Expira de novo depois de alguns segundos, sem segurar quem fez a mudança: uma leitura que já estava em
 * curso pode ter lido a versão antiga e guardado depois. Até lá, uma visita ainda pode vê-la.
 *
 * CONSEQUÊNCIA: se o banco cair antes da visita seguinte, a leitura diz `indisponivel`, porque a última
 * resposta boa já não vale.
 */
export function expirarRespostas(dominio: string): void {
  semInterromper(dominio, () => {
    updateTag(dominio)
    repetirDepois(dominio, () => revalidateTag(dominio, { expire: 0 }))
  })
}

/**
 * O banco NÃO CONFIRMOU a mudança, e ela pode ter acontecido. A visita seguinte ainda recebe a resposta
 * guardada, e a atualização corre por trás: a outra já vê a nova. Com o banco fora, a guardada continua,
 * e é por isso que aqui não se expira na hora.
 *
 * Repete depois de alguns segundos, pelo mesmo motivo da outra, e porque o banco pode ter gravado só depois
 * de o portal desistir de esperar.
 */
export function renovarRespostasPorTras(dominio: string): void {
  semInterromper(dominio, () => {
    const renovar = () => revalidateTag(etiquetaSemConfirmacao(dominio), 'max')
    renovar()
    repetirDepois(dominio, renovar)
  })
}

/**
 * O site não espera os 5 minutos da resposta guardada depois de uma gravação no painel. Vale para todo item que já existia,
 * esteja ele no site ou não. Criar não entra: o item nasce rascunho. `dominio` é `noticias`, `eventos`, `edital` ou `inscricoes`.
 */
export function avisarOSite(
  dominio: string,
  resultado: { readonly ok: true } | { readonly ok: false; readonly motivo: string }
): void {
  if (resultado.ok) return expirarRespostas(dominio)
  /* Sem resposta, a mudança pode ter acontecido. Nos outros motivos, nada mudou. */
  if (resultado.motivo === 'indisponivel') renovarRespostasPorTras(dominio)
}

/** Roda depois da resposta, sem segurar quem fez a mudança. A falha daqui tem a linha dela no registro. */
function repetirDepois(dominio: string, avisar: () => void): void {
  after(async () => {
    await new Promise((seguir) => setTimeout(seguir, MILISSEGUNDOS_ATE_REPETIR))
    semInterromper(dominio, avisar, ': segunda vez')
  })
}

/* A mudança já está no banco: um defeito do cache não pode dizer à pessoa que ela não aconteceu. Sobra o
   prazo dos 5 minutos, e uma linha fixa no registro.
   LIMITE: `updateTag` e `revalidateTag` só anotam o pedido, e o Next o entrega ao lugar onde guarda depois que
   a função acaba. A falha dessa entrega não passa por aqui: quem a recebe é o próprio Next. */
function semInterromper(
  dominio: string,
  expirar: () => void,
  tipo: '' | ': segunda vez' = ''
): void {
  try {
    expirar()
  } catch {
    console.error(`[${dominio}] resposta guardada nao expirada${tipo}`)
  }
}
