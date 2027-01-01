/*
 * AS REGRAS DA SUÍTE DO PAINEL (change entrar-no-painel, 4.1, D6).
 *
 * Só funções, sem efeito ao ser importado. Tudo o que lê arquivo, roda processo ou usa a rede chega
 * por parâmetro, e o teste (tests/barreiras/suite-do-painel.test.mjs) passa falsos.
 *
 * NUNCA VERDE POR OMISSÃO: endereço recusado, site que não compila, conta que não se conta e suíte
 * que não começa terminam como NAO EXECUTADA. E o número de contas do projeto, e o de provas da
 * contagem (recuperar-a-senha, D2), tem de ser o mesmo no fim, com a suíte verde ou vermelha.
 */
import { ehLocal } from '../banco-local/funcoes.mjs'
import { ultimasLinhas } from '../cli-do-supabase/funcoes.mjs'
import { criarImpressora, lerProjetos } from '../projetos-do-banco/funcoes.mjs'
import { provaDaContagem } from '../registrar-prova-da-contagem/funcoes.mjs'

export const SAIDA = { PASSOU: 0, FALHOU: 1, NAO_EXECUTADA: 2 }

/** O projeto de teste, do `.env`. Os dois endereços são conferidos: o de produção é falta. */
export function lerDoProjetoDeTeste({ textoDoEnv, outros = [] }) {
  const { projetos, faltas, segredos } = lerProjetos({
    textoDoEnv,
    outrosArquivos: outros,
    nomes: ['teste'],
    chaves: ['publica', 'servico'],
  })
  const [{ identificador, chaves }] = projetos
  return {
    faltas,
    segredos,
    acesso: {
      rotulo: 'projeto de TESTE',
      endereco: `https://${identificador}.supabase.co`,
      publica: chaves.publica,
      secreta: chaves.servico,
    },
  }
}

/** O banco local, do ambiente que o próprio script montou. Só o endereço da própria máquina. */
export function lerDaMaquina(ambiente) {
  const acesso = {
    rotulo: 'banco local',
    endereco: ambiente.SUPABASE_TESTE_URL,
    publica: ambiente.SUPABASE_TESTE_ANON_KEY,
    secreta: ambiente.SUPABASE_TESTE_SERVICE_ROLE_KEY,
  }
  const faltas = []
  if (!ehLocal(acesso.endereco, ['http:']))
    faltas.push('O endereço do banco não é o da própria máquina.')
  if (!acesso.publica || !acesso.secreta) faltas.push('Faltam as chaves do banco local.')
  return { acesso, faltas, segredos: [acesso.publica, acesso.secreta].filter(Boolean) }
}

/** A suíte num projeto; `nome` é como as linhas de resultado a chamam. Devolve o código de saída. */
export async function executar(opcoes) {
  const { ler, abrirContas, abrirProvas } = opcoes
  const { iniciarConstrucao, esperarConstrucao, rodarSuite, nome = 'suíte do painel' } = opcoes
  const { acesso, faltas, segredos } = ler()
  const sal = opcoes.sortear()
  const dizer = criarImpressora(opcoes.imprimir, [
    ...segredos,
    sal,
    provaDaContagem(sal),
    ...(opcoes.segredosDaTela ?? []),
  ])
  const naoExecutada = (motivos) => {
    dizer(`=== NAO EXECUTADA — ${nome} ===`)
    motivos.forEach((motivo) => dizer(`  ${motivo}`))
    dizer('  A suíte NÃO rodou: nada foi provado sobre o painel.')
    return SAIDA.NAO_EXECUTADA
  }
  if (faltas.length > 0) return naoExecutada([...faltas, 'Nenhum pedido foi feito.'])

  dizer(`Suíte do painel · ${acesso.rotulo}`)
  iniciarConstrucao()
  const contas = abrirContas(acesso, opcoes.execucao)
  const provas = abrirProvas(acesso, { execucao: opcoes.execucao, sal })
  const provasAntes = {}
  let sobras
  let antes
  try {
    sobras = await contas.apagarSobras()
    antes = await contas.quantas()
  } catch {
    return naoExecutada(['As contas do projeto não foram contadas.'])
  }
  try {
    provasAntes.sobras = await provas.apagarSobras()
    provasAntes.quantas = await provas.quantas()
  } catch {
    return naoExecutada(['As provas da contagem não foram lidas. Falta a migração 0020?'])
  }
  const construcao = await esperarConstrucao()
  if (construcao.codigo !== 0) {
    ultimasLinhas(construcao.saida, 40).forEach((linha) => dizer(`    ${linha}`))
    return naoExecutada(['O site não compilou.'])
  }

  const falhas = []
  let suite = { codigo: null }
  let fim = null
  let registrou = false
  let provasDepois = null
  try {
    /* Se falhar, pode ter gravado sem responder: o fim a apaga do mesmo jeito. */
    registrou = await provas.registrar().then(
      (quantas) => quantas === 1,
      () => false
    )
    if (registrou) suite = await rodarSuite({ acesso, sal, execucao: opcoes.execucao, dizer })
  } finally {
    /* A prova sai primeiro, e à parte: uma falha nas contas não a deixa para trás. */
    try {
      await provas.apagarDaExecucao()
      provasDepois = await provas.quantas()
    } catch {
      falhas.push('a prova da contagem não foi apagada ou contada: confira o projeto')
    }
    /* Com a suíte verde ou vermelha: o que os testes não apagaram sai agora, e se conta de novo. */
    try {
      fim = { ...(await contas.apagarDaExecucao()), depois: await contas.quantas() }
    } catch {
      falhas.push('as contas do fim não foram apagadas ou contadas: confira o projeto')
    }
  }
  if (!registrou) {
    return naoExecutada(['A prova da contagem não foi registrada: ninguém entraria.', ...falhas])
  }
  if (provasDepois !== null) {
    dizer(
      `provas da contagem no projeto: antes ${provasAntes.quantas} · depois ${provasDepois}` +
        ` · sobras de uma execução anterior ${provasAntes.sobras}`
    )
    if (provasDepois !== provasAntes.quantas)
      falhas.push(`eram ${provasAntes.quantas} provas da contagem, e ficaram ${provasDepois}`)
  }
  if (suite.codigo !== 0) falhas.push(`o Playwright terminou com ${suite.codigo ?? 'erro'}`)
  if (fim) {
    dizer(
      `contas no projeto: antes ${antes} · depois ${fim.depois} · criadas pela suíte ${fim.criadas}` +
        ` · apagadas só no fim ${fim.apagadas} · sobras de uma execução anterior ${sobras}`
    )
    if (fim.depois !== antes)
      falhas.push(`eram ${antes} contas no projeto, e ficaram ${fim.depois}`)
    if (suite.codigo === 0 && fim.criadas === 0) falhas.push('nenhuma conta foi criada')
  }
  const restos = opcoes.listarRestos()
  dizer(`rastros, prints, vídeos e textos de tela gravados: ${restos.length}`)
  if (restos.length > 0) falhas.push(`o Playwright gravou: ${[...new Set(restos)].join(', ')}`)

  if (falhas.length > 0) {
    dizer(`=== FALHOU — ${nome} · ${acesso.rotulo} ===`)
    falhas.forEach((falha) => dizer(`  ${falha}`))
    return SAIDA.FALHOU
  }
  dizer(`=== PASSOU — ${nome} · ${acesso.rotulo} ===`)
  return SAIDA.PASSOU
}
