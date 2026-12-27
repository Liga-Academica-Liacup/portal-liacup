/*
 * AS FUNÇÕES DO REGISTRO DA PROVA DA CONTAGEM (change recuperar-a-senha, D2; migração 0020).
 *
 * Só funções, sem efeito ao ser importado. O texto do `.env`, o ambiente do terminal e a função de
 * leitura chegam por parâmetro, e o teste (tests/barreiras/prova-da-contagem.test.mjs) passa
 * falsos. A suíte do painel e os testes de política usam daqui a conta da prova.
 *
 * O SAL SÓ VEM DO TERMINAL, nos dois projetos, e nunca do `.env`: o que se registra é o sal que
 * está na Vercel, e o do arquivo, se houver, é outro. Também não é aceito como argumento, que
 * ficaria no histórico do terminal. A CHAVE DE PRODUÇÃO também só vem do terminal: quem garante é o
 * lerProjetos().
 *
 * O QUE NUNCA SAI: o sal, a prova, o resumo dela, a chave e o que foi digitado errado.
 */
import { createHash, createHmac } from 'node:crypto'
import { totalDoApagar } from '../nomes-no-banco/funcoes.mjs'
import {
  criarImpressora,
  descreverResposta,
  lerOpcoes,
  lerProjetos,
  NOMES_DOS_PROJETOS,
  pedir,
} from '../projetos-do-banco/funcoes.mjs'

export const SAIDA = { EXECUTADA: 0, RECUSADA: 1, NAO_EXECUTADA: 2 }
export const TABELA = 'prova_da_contagem'
// Rótulo de quem registra e apaga sozinho: os testes limpam as próprias sobras por ele.
export const PREFIXO_DOS_TESTES = 'suite-'
// A mesma forma que a migração 0020 aceita.
export const FORMA_DO_ROTULO = /^[a-z][a-z0-9-]{2,29}$/
const TAMANHO_MINIMO_DO_SAL = 32

// A mesma conta de src/lib/utils/prova-da-contagem.ts; um teste exige que sejam iguais.
export const provaDaContagem = (sal) =>
  createHmac('sha256', sal).update('prova-da-contagem').digest('base64url')
// O que o banco guarda.
export const resumoDaProva = (prova) => createHash('sha256').update(prova).digest('hex')

const COMANDO = 'npm run banco:prova --'
export const USO = [
  `${COMANDO} registrar --projeto <teste|producao> --rotulo <nome>`,
  `${COMANDO} listar --projeto <teste|producao>`,
  `${COMANDO} apagar --projeto <teste|producao> --rotulo <nome>`,
]
const ACOES = { registrar, listar, apagar }

// O que falta no sal, ou null. Nunca cita o valor.
function faltaNoSal(sal) {
  if (sal === '')
    return 'SAL_DO_RESUMO_DE_ORIGEM não está no terminal. O sal só é aceito dele, e não do .env.'
  if (/\s/.test(sal)) return 'SAL_DO_RESUMO_DE_ORIGEM tem espaço ou quebra de linha.'
  if (sal.length < TAMANHO_MINIMO_DO_SAL)
    return `SAL_DO_RESUMO_DE_ORIGEM tem menos de ${TAMANHO_MINIMO_DO_SAL} caracteres.`
  return null
}

// A ação, o projeto e o rótulo pedidos, e o que está errado neles, sem repetir o digitado.
function conferirPedido([acao, ...resto]) {
  if (!Object.hasOwn(ACOES, acao ?? '')) return { erros: ['A ação é registrar, listar ou apagar.'] }
  const comRotulo = acao !== 'listar'
  const { opcoes, erros } = lerOpcoes(resto, {
    comValor: comRotulo ? ['--projeto', '--rotulo'] : ['--projeto'],
  })
  const projeto = opcoes['--projeto']
  const rotulo = opcoes['--rotulo']
  if (!NOMES_DOS_PROJETOS.includes(projeto)) {
    erros.push(`Diga o projeto com --projeto: ${NOMES_DOS_PROJETOS.join(' ou ')}.`)
  }
  if (comRotulo && !FORMA_DO_ROTULO.test(rotulo ?? '')) {
    erros.push(
      'Diga o --rotulo: de 3 a 30 letras minúsculas sem acento, números e hífens, começando por letra.'
    )
  } else if (acao === 'registrar' && rotulo.startsWith(PREFIXO_DOS_TESTES)) {
    erros.push(`O rótulo que começa por ${PREFIXO_DOS_TESTES} é dos testes, que o apagam sozinhos.`)
  }
  return { acao, projeto, rotulo, erros }
}

const descrever = (resposta) =>
  descreverResposta(resposta) +
  (resposta.codigo === 404 ? ': a tabela não existe, falta a migração 0020' : '')

const registroNaForma = (registro) =>
  FORMA_DO_ROTULO.test(registro?.rotulo ?? '') && !Number.isNaN(Date.parse(registro.registrada_em))

async function listar({ acesso, dizer }) {
  const resposta = await pedir({
    ...acesso.base,
    metodo: 'GET',
    caminho: `/rest/v1/${TABELA}?select=rotulo,registrada_em&order=registrada_em`,
    cabecalhos: { apikey: acesso.chave },
    lerJson: true,
  })
  const registros = resposta.conteudo
  if (!Array.isArray(registros) || !registros.every(registroNaForma)) {
    dizer(`  Os registros não foram lidos (${descrever(resposta)}).`)
    return SAIDA.NAO_EXECUTADA
  }
  dizer(`  ambientes registrados: ${registros.length}`)
  for (const { rotulo, registrada_em: desde } of registros) {
    dizer(`    ${rotulo} · desde ${new Date(desde).toISOString()}`)
  }
  if (registros.length === 0) dizer('  Sem registro, ninguém entra no painel.')
  return SAIDA.EXECUTADA
}

async function registrar({ acesso, rotulo, sal, dizer }) {
  const resposta = await pedir({
    ...acesso.base,
    metodo: 'POST',
    caminho: `/rest/v1/${TABELA}`,
    cabecalhos: {
      apikey: acesso.chave,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    corpo: { rotulo, resumo_da_prova: resumoDaProva(provaDaContagem(sal)) },
  })
  if (resposta.codigo === 409) {
    dizer(`  Já existe um registro com o rótulo ${rotulo}. Nada mudou.`)
    dizer('  Sal novo pede rótulo novo; o antigo se apaga depois de o site usar o novo.')
    return SAIDA.RECUSADA
  }
  if (resposta.codigo !== 201) {
    return naoConfirmada(`O registro não foi confirmado (${descrever(resposta)}).`, dizer)
  }
  dizer(`  registrado: ${rotulo}. O banco guardou só o resumo da prova.`)
  return listar({ acesso, dizer })
}

async function apagar({ acesso, rotulo, dizer }) {
  const resposta = await pedir({
    ...acesso.base,
    metodo: 'DELETE',
    caminho: `/rest/v1/${TABELA}?rotulo=eq.${rotulo}`,
    cabecalhos: { apikey: acesso.chave, Prefer: 'return=minimal,count=exact' },
  })
  const total = [200, 204].includes(resposta.codigo)
    ? totalDoApagar(resposta.cabecalho('content-range'))
    : null
  if (total === null) {
    return naoConfirmada(`O apagar não foi confirmado (${descrever(resposta)}).`, dizer)
  }
  dizer(
    total === 0 ? `  Não há registro com o rótulo ${rotulo}. Nada mudou.` : `  apagado: ${rotulo}`
  )
  const lista = await listar({ acesso, dizer })
  return total === 0 ? SAIDA.RECUSADA : lista
}

function naoConfirmada(motivo, dizer) {
  dizer(`  ${motivo}`)
  dizer('  Liste os registros antes de rodar de novo.')
  return SAIDA.NAO_EXECUTADA
}

const TITULOS = {
  [SAIDA.EXECUTADA]: 'EXECUTADA',
  [SAIDA.RECUSADA]: 'RECUSADA',
  [SAIDA.NAO_EXECUTADA]: 'NAO CONFIRMADA',
}

/*
 * O comando inteiro. Devolve o código de saída. `identificadorDeProducao` só é passado
 * pelos testes.
 */
export async function executar({
  argumentos,
  lerEnv,
  lerOutrosArquivos = () => [],
  ambiente,
  ler,
  imprimir,
  tempoLimiteMs,
  identificadorDeProducao,
}) {
  let dizer = criarImpressora(imprimir)
  const naoExecutada = (linhas) => {
    dizer('=== NAO EXECUTADA — prova da contagem ===')
    linhas.forEach((linha) => dizer(`  ${linha}`))
    dizer('  Nenhum pedido foi feito: nada mudou no banco.')
    return SAIDA.NAO_EXECUTADA
  }
  const { acao, projeto, rotulo, erros } = conferirPedido(argumentos)
  if (erros.length > 0) return naoExecutada([...erros, ...USO.map((uso) => `Uso: ${uso}`)])

  const { projetos, faltas, avisos, segredos } = lerProjetos({
    textoDoEnv: lerEnv(),
    outrosArquivos: lerOutrosArquivos(),
    ambiente,
    nomes: [projeto],
    chaves: ['servico'],
    identificadorDeProducao,
  })
  const sal = acao === 'registrar' ? (ambiente.SAL_DO_RESUMO_DE_ORIGEM ?? '') : null
  dizer = criarImpressora(imprimir, sal ? [...segredos, sal] : segredos)
  avisos.forEach((aviso) => dizer(aviso))
  const semSal = sal === null ? null : faltaNoSal(sal)
  if (semSal !== null) faltas.push(semSal)
  if (faltas.length > 0) return naoExecutada(faltas)

  const [{ rotulo: nome, identificador, chaves }] = projetos
  dizer(`Prova da contagem · ${acao}, no projeto de ${nome}`)
  const acesso = { chave: chaves.servico, base: { ler, identificador, tempoLimiteMs } }
  const codigo = await ACOES[acao]({ acesso, rotulo, sal, dizer })
  dizer(`=== ${TITULOS[codigo]} — ${acao}, ${nome} ===`)
  return codigo
}
