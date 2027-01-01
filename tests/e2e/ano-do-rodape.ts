/*
 * O ANO DO RODAPÉ NO RETRATO DA R1 (change estado-das-inscricoes, Q7 (a)). Não é spec: usa-o o
 * regra-a-r1-identica.spec.ts, e quem o prova, sem navegador, é tests/barreiras/ano-do-rodape.test.ts.
 *
 * O retrato guardou "© 2026", e o rodapé escreve o ano corrente: sem isto, a regra A falharia em todo
 * janeiro. A troca é só no retrato LIDO, só nos quatro algarismos depois do "©" do rodapé. A página
 * continua comparada inteira, e precisa trazer exatamente o ano esperado.
 */
export type ArvoreEsperada = { arvore: string } | { problema: string }

const RODAPE = '- contentinfo:'
const ANO_DEPOIS_DO_SINAL = /(?<=© )\d{4}(?= )/

/** A árvore do retrato com o ano dado na linha "©". Sem exatamente uma linha dessas, no rodapé, é falha. */
export function comOAnoDoRodape(arvore: string, ano: number): ArvoreEsperada {
  const linhas = arvore.split('\n')
  const comSinal = linhas.flatMap((linha, indice) => (linha.includes('©') ? [indice] : []))
  const [onde] = comSinal
  if (onde === undefined || comSinal.length > 1)
    return { problema: `o retrato tem ${comSinal.length} linhas "©", e precisa ter 1` }
  const regiao = linhas.slice(0, onde).findLast((linha) => linha.startsWith('- '))
  if (regiao !== RODAPE) return { problema: 'a linha "©" do retrato não está no rodapé' }
  const linha = linhas[onde] ?? ''
  if (!ANO_DEPOIS_DO_SINAL.test(linha))
    return { problema: `a linha "©" do retrato não tem o ano: ${linha.trim()}` }
  return {
    arvore: linhas.with(onde, linha.replace(ANO_DEPOIS_DO_SINAL, String(ano))).join('\n'),
  }
}
