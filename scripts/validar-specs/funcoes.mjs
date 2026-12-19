/*
 * AS FUNÇÕES DA VALIDAÇÃO DAS SPECS (change limpeza-do-ci-e-processo-2, D6, C-R1-11).
 *
 * Só funções, sem efeito ao ser importado e sem ler disco nem rodar a ferramenta: quem lê
 * e roda é o scripts/validar-specs.mjs, e o teste chama estas funções com textos próprios.
 */

// A linha de totais do OpenSpec: `Totals: N passed, M failed (N items)`.
const TOTAIS = /Totals: (\d+) passed, (\d+) failed \((\d+) items?\)/

/*
 * A versão de um pacote escrita no package.json do projeto, dado como texto. Devolve null
 * quando o pacote não está nas dependências.
 */
export function versaoPresa(textoDoPackageJson, pacote) {
  const { dependencies, devDependencies } = JSON.parse(textoDoPackageJson)
  return devDependencies?.[pacote] ?? dependencies?.[pacote] ?? null
}

/*
 * Confere a versão instalada contra a do package.json, letra por letra: uma faixa (`^2.1.0`)
 * não prende versão nenhuma, e também não confere. Devolve null quando são iguais, ou o
 * motivo, com as duas versões.
 */
export function conferirVersao({ instalada, doProjeto }) {
  if (typeof instalada === 'string' && instalada !== '' && instalada === doProjeto) return null
  return (
    `A versão instalada do OpenSpec (${instalada ?? 'nenhuma'}) é diferente da presa no ` +
    `package.json (${doProjeto ?? 'nenhuma'}). Rode \`npm ci\` antes.`
  )
}

/*
 * Decide o resultado pela saída e pelo código da ferramenta. Devolve
 * { resultado, codigo, motivo }, com resultado 'verificado' (código 0), 'falhou' ou
 * 'nao-verificado' (código 1). O código 0 pede as duas coisas: a ferramenta em 0 e zero
 * falhas na linha de totais. `status` é null quando a ferramenta foi interrompida.
 */
export function decidirValidacao({ status, saida }) {
  const naoVerificado = (motivo) => ({ resultado: 'nao-verificado', codigo: 1, motivo })
  const falhou = (motivo) => ({ resultado: 'falhou', codigo: 1, motivo })
  const totais = TOTAIS.exec(saida)
  if (!totais) {
    return naoVerificado(
      'A saída não trouxe a linha "Totals": não se sabe quantos itens foram validados.'
    )
  }
  const falhas = Number(totais[2])
  const itens = Number(totais[3])
  if (itens === 0) {
    return naoVerificado('O OpenSpec validou 0 itens: nenhuma spec nem change foi lida.')
  }
  if (falhas > 0) {
    return falhou(`Itens que falharam: ${falhas}, de ${itens}. Código do OpenSpec: ${status}.`)
  }
  if (status !== 0) {
    return falhou(`O OpenSpec terminou com código ${status}, sem falha na linha de totais.`)
  }
  return { resultado: 'verificado', codigo: 0, motivo: null }
}
