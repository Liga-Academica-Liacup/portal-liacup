/*
 * O QUE É COMUM ÀS CONFERÊNCIAS DOS DOIS PROJETOS DO BANCO (change
 * papeis-da-diretoria-no-banco, D1 e D4). Usam este arquivo o
 * scripts/conferir-chaves-do-banco.mjs, o scripts/nomes-no-banco.mjs, o
 * scripts/escrever-no-banco.mjs e o scripts/verificar-rls.mjs.
 *
 * Só funções, sem efeito ao ser importado: nenhuma lê disco, ambiente nem rede. O texto
 * do `.env` e a função de leitura (a do `fetch`) chegam por parâmetro, e o teste passa
 * falsos.
 *
 * O QUE NUNCA SAI DAQUI: valor de chave ou de endereço (só o NOME da variável), corpo de
 * resposta e mensagem de erro. A mensagem do erro do `fetch` e a do JSON.parse podem
 * citar a chave ou um trecho do corpo: por isso de uma falha sai só a causa, escrita
 * aqui. E toda linha impressa ainda passa por criarImpressora(), que mascara.
 *
 * A CHAVE SECRETA DE PRODUÇÃO SÓ VEM DO TERMINAL (change seguranca-do-painel, D1), e a de
 * serviço antiga também: lerChavesDeProducao(), que a purga usa direto. A que o Gabriel
 * aceitou manter no `.env` é ignorada, com um aviso. Os endereços, as públicas e as chaves
 * do projeto de teste continuam no `.env`.
 */
import {
  ARQUIVO,
  chavesForaDoLugar,
  descreverForaDoLugar,
  mioloDoJwt,
  separarAceita,
  valorDoArquivo,
  valoresDe,
} from '../arquivo-de-variaveis/funcoes.mjs'
import { mascarar } from '../manter-banco-acordado/funcoes.mjs'

export const TEMPO_LIMITE_MS = 20_000

/*
 * A identidade do projeto de produção (papeis-da-diretoria-no-banco-2, D3). Não é segredo:
 * está no endereço que o site publica. Com ela, os dois blocos do `.env` trocados por
 * inteiro param o comando antes de qualquer pedido. Se o projeto de produção for recriado,
 * este valor muda por change. O identificador de teste não entra em arquivo versionado.
 */
export const IDENTIFICADOR_DE_PRODUCAO = 'yrmingntgzsojwnqfhmn'

// Na ordem em que são medidos: o de teste sempre antes.
export const PROJETOS = {
  teste: {
    rotulo: 'TESTE',
    endereco: 'SUPABASE_TESTE_URL',
    publica: 'SUPABASE_TESTE_ANON_KEY',
    servico: 'SUPABASE_TESTE_SERVICE_ROLE_KEY',
  },
  producao: {
    rotulo: 'PRODUCAO',
    endereco: 'NEXT_PUBLIC_SUPABASE_URL',
    publica: 'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    servico: 'SUPABASE_SERVICE_ROLE_KEY',
  },
}
export const NOMES_DOS_PROJETOS = Object.keys(PROJETOS)
export const SUFIXO_DA_ANTIGA = '_ANTIGA'

export const CAUSA = {
  REDE: 'falha de rede',
  TEMPO: 'tempo esgotado',
  INESPERADA: 'resposta inesperada',
}

const FORMATO_DO_ENDERECO = /^https:\/\/([a-z0-9]{20})\.supabase\.co$/
const FORMATO_DA_PUBLICA = /^sb_publishable_[A-Za-z0-9_-]{10,}$/
const FORMATO_DA_SECRETA = /^sb_secret_[A-Za-z0-9_-]{10,}$/

/*
 * Toda linha impressa passa por aqui: as chaves lidas, letra por letra, e todo trecho com
 * formato de segredo saem mascarados.
 */
export const criarImpressora =
  (imprimir, segredos = []) =>
  (linha) =>
    imprimir(segredos.reduce((texto, segredo) => mascarar(texto, segredo), mascarar(linha)))

/*
 * As opções da linha de comando. Cada nome de `comValor` pede um valor depois dele, e os
 * de `semValor` não. Opção desconhecida, repetida ou sem valor vira erro, e o que foi
 * digitado não é repetido na mensagem: pode ser uma chave colada no lugar errado.
 */
export function lerOpcoes(argumentos, { comValor = [], semValor = [] }) {
  const opcoes = {}
  const erros = []
  for (let posicao = 0; posicao < argumentos.length; posicao++) {
    const nome = argumentos[posicao]
    if (!comValor.includes(nome) && !semValor.includes(nome)) {
      erros.push('Há uma opção ou um valor que este comando não conhece.')
      continue
    }
    if (Object.hasOwn(opcoes, nome)) erros.push(`A opção ${nome} aparece mais de uma vez.`)
    if (semValor.includes(nome)) {
      opcoes[nome] = true
      continue
    }
    const valor = argumentos[posicao + 1]
    if (valor === undefined || valor.startsWith('--')) {
      erros.push(`Falta o valor da opção ${nome}.`)
      opcoes[nome] = ''
      continue
    }
    opcoes[nome] = valor
    posicao += 1
  }
  return { opcoes, erros }
}

/*
 * Os valores das linhas `NOME=valor` do texto do `.env`, só as desse nome, lidos como o
 * site os lê, pelo leitor único (LB-21). É uma lista porque a linha repetida é ambígua:
 * quem chama recusa, em vez de escolher uma.
 */
export const valoresDaLinha = (textoDoEnv, nome) => valoresDe(textoDoEnv, nome)

/*
 * A chave antiga tem de ser a do papel e a do projeto certos. Sem isso, uma chave trocada
 * seria recusada pelo banco, e a recusa pareceria a prova de que a antiga foi desligada.
 */
function faltaNaAntiga(chave, papel, identificador) {
  const miolo = mioloDoJwt(chave)
  if (miolo === null) return 'não é uma chave do formato antigo (JWT)'
  if (miolo.role !== papel) return 'é uma chave antiga, mas não a do papel esperado'
  if (miolo.ref !== undefined && miolo.ref !== identificador) {
    return 'é uma chave antiga, mas não a do projeto deste endereço'
  }
  return null
}

// As chaves que se podem pedir: a variável de cada uma e o que impede o uso, ou null.
const CHAVES = {
  publica: {
    variavel: (projeto) => projeto.publica,
    falta: (chave) =>
      FORMATO_DA_PUBLICA.test(chave) ? null : 'não está no formato da chave pública nova',
  },
  servico: {
    variavel: (projeto) => projeto.servico,
    falta: (chave) =>
      FORMATO_DA_SECRETA.test(chave) ? null : 'não está no formato da chave secreta nova',
  },
  publicaAntiga: {
    variavel: (projeto) => projeto.publica + SUFIXO_DA_ANTIGA,
    falta: (chave, identificador) => faltaNaAntiga(chave, 'anon', identificador),
  },
  servicoAntiga: {
    variavel: (projeto) => projeto.servico + SUFIXO_DA_ANTIGA,
    falta: (chave, identificador) => faltaNaAntiga(chave, 'service_role', identificador),
  },
}

// As chaves de produção que só o ambiente do processo pode dar.
const SO_DO_TERMINAL = ['servico', 'servicoAntiga']

/*
 * As chaves secretas de produção, só do ambiente do processo. A do aceite, no `.env`, é
 * ignorada com um aviso, e nunca usada; qualquer outra num arquivo, ou ela repetida, é
 * falta, mesmo com a certa no terminal. O que está no arquivo sem forma de chave, como o
 * valor de prova do CI, é ignorado. Devolve { lidas, faltas, avisos, segredos }. Sem
 * `identificador`, o projeto da antiga não é conferido.
 */
export function lerChavesDeProducao({
  textoDoEnv,
  outrosArquivos = [],
  ambiente,
  quais = ['servico'],
  identificador,
}) {
  const arquivos = [{ arquivo: ARQUIVO, texto: textoDoEnv }, ...outrosArquivos]
  const { aceita, fora } = separarAceita(chavesForaDoLugar(arquivos))
  const faltas = fora.map(descreverForaDoLugar)
  const avisos =
    aceita === null
      ? []
      : [`AVISO: ${aceita.nome} do ${aceita.arquivo} ignorada. A de PRODUCAO só vem do terminal.`]
  const segredos = []
  const lidas = {}
  for (const qual of quais) {
    const variavel = CHAVES[qual].variavel(PROJETOS.producao)
    const chave = ambiente[variavel] ?? ''
    if (chave === '') {
      faltas.push(`${variavel} não está no terminal. A chave de PRODUCAO só é aceita dele.`)
      continue
    }
    segredos.push(chave)
    const falta = CHAVES[qual].falta(chave, identificador)
    if (falta !== null) faltas.push(`${variavel} ${falta}.`)
    lidas[qual] = chave
  }
  return { lidas, faltas, avisos, segredos }
}

/*
 * Lê os projetos pedidos, com as chaves pedidas: do texto do `.env`, menos as secretas de
 * produção, que vêm de `ambiente`, o do processo. Devolve { projetos, faltas, avisos,
 * segredos }. Com qualquer falta, quem chama não faz pedido nenhum; aviso não impede.
 *
 * Os DOIS endereços são sempre exigidos, mesmo quando se pede um projeto só: é o único
 * jeito de saber que o de teste não é, por engano, o de produção. O de produção tem de ser
 * o projeto conhecido, e o de teste não pode ser. `identificadorDeProducao` só é passado
 * pelos testes. Com `chaves: []`, só os endereços são lidos.
 *
 * `outrosArquivos` são os outros arquivos de variáveis que o site lê, como
 * [{ arquivo, texto }]: um nome pedido que apareça num deles vira falta (Q2 (c)).
 */
export function lerProjetos({
  textoDoEnv,
  outrosArquivos = [],
  ambiente = {},
  nomes,
  chaves,
  identificadorDeProducao = IDENTIFICADOR_DE_PRODUCAO,
}) {
  const faltas = []
  const avisos = []
  const segredos = []
  const ler = (variavel) => {
    const { valor, falta } = valorDoArquivo({
      textoDoEnv,
      outros: outrosArquivos,
      nome: variavel,
    })
    if (falta !== null) {
      faltas.push(falta)
      return null
    }
    if (valor === '') {
      faltas.push(`${variavel} não está no .env, ou está vazia.`)
      return null
    }
    return valor
  }

  const identificadores = {}
  for (const nome of NOMES_DOS_PROJETOS) {
    const variavel = PROJETOS[nome].endereco
    const endereco = ler(variavel)
    if (endereco === null) continue
    identificadores[nome] = FORMATO_DO_ENDERECO.exec(endereco)?.[1]
    if (identificadores[nome] === undefined) {
      faltas.push(`${variavel} não está no formato https://<identificador>.supabase.co.`)
    }
  }
  if (identificadores.teste !== undefined && identificadores.teste === identificadores.producao) {
    faltas.push(
      `${PROJETOS.teste.endereco} e ${PROJETOS.producao.endereco} apontam para o mesmo projeto.`
    )
  }

  if (
    identificadores.producao !== undefined &&
    identificadores.producao !== identificadorDeProducao
  ) {
    faltas.push(`${PROJETOS.producao.endereco} não é o endereço do projeto de produção conhecido.`)
  }
  if (identificadores.teste === identificadorDeProducao) {
    faltas.push(`${PROJETOS.teste.endereco} é o endereço do projeto de PRODUCAO.`)
  }

  const projetos = nomes.map((nome) => {
    const lidas = {}
    const doTerminal = nome === 'producao' ? chaves.filter((c) => SO_DO_TERMINAL.includes(c)) : []
    if (doTerminal.length > 0) {
      const deProducao = lerChavesDeProducao({
        textoDoEnv,
        outrosArquivos,
        ambiente,
        quais: doTerminal,
        identificador: identificadores[nome],
      })
      Object.assign(lidas, deProducao.lidas)
      faltas.push(...deProducao.faltas)
      avisos.push(...deProducao.avisos)
      segredos.push(...deProducao.segredos)
    }
    for (const qual of chaves) {
      if (doTerminal.includes(qual)) continue
      const variavel = CHAVES[qual].variavel(PROJETOS[nome])
      const chave = ler(variavel)
      if (chave === null) continue
      segredos.push(chave)
      const falta = CHAVES[qual].falta(chave, identificadores[nome])
      if (falta !== null) faltas.push(`${variavel} ${falta}.`)
      lidas[qual] = chave
    }
    return {
      rotulo: PROJETOS[nome].rotulo,
      identificador: identificadores[nome],
      chaves: lidas,
    }
  })
  return { projetos, faltas, avisos, segredos }
}

// O `fetch` do Node diz o tempo esgotado pelo nome do erro ou pelo código da causa.
function ehTempoEsgotado(erro) {
  const codigo = String(erro?.cause?.code ?? erro?.code ?? '')
  return erro?.name === 'TimeoutError' || /TIMEOUT|TIMEDOUT/.test(codigo)
}

/*
 * Um pedido ao projeto. O endereço é montado a partir do identificador já conferido, o
 * redirecionamento não é seguido (a chave não vai a outro endereço) e há tempo limite.
 * Devolve { codigo, cabecalho, conteudo, causa }: `codigo` é null sem resposta, `causa` é
 * null quando a resposta chegou inteira, e `conteudo` só existe com `lerJson` e um 200.
 */
export async function pedir({
  ler,
  identificador,
  metodo,
  caminho,
  cabecalhos,
  corpo,
  lerJson = false,
  tempoLimiteMs = TEMPO_LIMITE_MS,
}) {
  let codigo = null
  let cabecalho = () => null
  let texto
  try {
    const resposta = await ler(`https://${identificador}.supabase.co${caminho}`, {
      method: metodo,
      headers: cabecalhos,
      redirect: 'manual',
      signal: AbortSignal.timeout(tempoLimiteMs),
      ...(corpo === undefined ? {} : { body: JSON.stringify(corpo) }),
    })
    codigo = Number.isInteger(resposta?.status) ? resposta.status : null
    if (codigo === null) return { codigo, cabecalho, causa: CAUSA.INESPERADA }
    cabecalho = (nome) => resposta.headers?.get(nome) ?? null
    if (!lerJson || codigo !== 200) {
      // O corpo que não interessa é descartado sem ser lido.
      await resposta.body?.cancel().catch(() => {})
      return { codigo, cabecalho, causa: null }
    }
    texto = await resposta.text()
  } catch (erro) {
    return { codigo, cabecalho, causa: ehTempoEsgotado(erro) ? CAUSA.TEMPO : CAUSA.REDE }
  }
  try {
    return { codigo, cabecalho, conteudo: JSON.parse(texto), causa: null }
  } catch {
    return { codigo, cabecalho, causa: CAUSA.INESPERADA }
  }
}

// Como uma resposta é dita: só o código e a causa.
export const descreverResposta = ({ codigo, causa }) =>
  [codigo === null ? 'sem resposta' : `resposta ${codigo}`, causa]
    .filter((parte) => parte !== null)
    .join(', ')
