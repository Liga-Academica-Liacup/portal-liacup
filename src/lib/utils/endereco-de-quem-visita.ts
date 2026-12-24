/*
 * O ENDEREÇO DE QUEM VISITA, para o limite de tentativas (change entrar-no-painel, D5).
 *
 * Nunca é guardado: só o resumo dele, feito com o sal (resumo-de-origem.ts).
 *
 * DE ONDE VEM: do cabeçalho `x-vercel-forwarded-for`, que a hospedagem escreve por cima do que o
 * visitante mandar. O `x-forwarded-for` não serve: fora da Vercel, é o visitante quem o escreve.
 *
 * SEM O CABEÇALHO, OU COM ALGO QUE NÃO É UM ENDEREÇO SÓ, todos contam como um mesmo visitante, e o
 * limite fica mais apertado, nunca mais frouxo. É o caso da máquina de quem desenvolve e do CI: lá
 * o teste que precisa de vários visitantes manda o cabeçalho ele mesmo.
 */
import { isIP } from 'node:net'

const CABECALHO = 'x-vercel-forwarded-for'
const DESCONHECIDO = 'sem-endereco'

/** Os 8 grupos de um endereço IPv6, ou `null`. O navegador de endereços normaliza a escrita. */
function gruposDoIPv6(endereco: string): number[] | null {
  let escrito: string
  try {
    escrito = new URL(`http://[${endereco}]`).hostname.slice(1, -1)
  } catch {
    return null
  }
  const [comeco = '', fim] = escrito.split('::')
  const ler = (parte: string) => (parte ? parte.split(':').map((g) => parseInt(g, 16)) : [])
  const [antes, depois] = [ler(comeco), ler(fim ?? '')]
  return [...antes, ...Array<number>(8 - antes.length - depois.length).fill(0), ...depois]
}

/**
 * O endereço para contar: o IPv4 inteiro, ou os primeiros 64 bits do IPv6, que são os de uma mesma
 * casa. O IPv4 escrito como IPv6 (`::ffff:203.0.113.7`) conta como IPv4.
 */
export function enderecoDeQuemVisita(cabecalhos: Pick<Headers, 'get'>): string {
  const endereco = cabecalhos.get(CABECALHO)?.trim() ?? ''
  const versao = isIP(endereco)
  if (versao === 4) return endereco
  const grupos = versao === 6 ? gruposDoIPv6(endereco) : null
  if (!grupos) return DESCONHECIDO
  const [a, b, c, d, e, f, g = 0, h = 0] = grupos
  if (!a && !b && !c && !d && !e && f === 0xffff)
    return [g >> 8, g & 255, h >> 8, h & 255].join('.')
  return `${grupos
    .slice(0, 4)
    .map((grupo) => grupo.toString(16))
    .join(':')}::/64`
}
