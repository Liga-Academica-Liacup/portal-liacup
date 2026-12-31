/*
 * AS FUNÇÕES DO scripts/verificar-rls.mjs, aqui para o teste as alcançar sem falar com
 * banco nenhum (changes papeis-da-diretoria-no-banco, D3, e -2, D7).
 *
 * Nada com cara de credencial atravessa daqui para a tela, mesmo vindo de uma mensagem de
 * erro que não controlamos: toda linha sai por mascarar().
 *
 * TRÊS RESULTADOS (RP-12). NAO VERIFICADO (1): não leu o catálogo, ou não dá para saber
 * que projeto respondeu. FALHA (1): leu, e o banco difere da lista nominal. VERIFICADO
 * (0): leu, e é igual. Só o último é verde, e todos dizem quanto foi lido.
 */
import { ARQUIVOS_DA_CONFIG } from '../cli-do-supabase/funcoes.mjs'
import { lerProjetos, lerOpcoes } from '../projetos-do-banco/funcoes.mjs'
import {
  ABERTOS_A_API_POR_DECISAO,
  ESQUEMA_PRIVADO,
  ESQUEMAS_EXPOSTOS,
  LISTA_NOMINAL,
  SEM_EXIGIR_PAPEL_POR_DECISAO,
  SEM_POLITICA_POR_DECISAO,
} from './lista-nominal.mjs'

export const CONSULTA = 'supabase/verificacoes/catalogo-de-acesso.sql'
export const SAIDA = { VERIFICADO: 0, FALHA: 1, NAO_VERIFICADO: 1 }

export const mascarar = (texto) =>
  String(texto ?? '')
    .replace(/postgres(ql)?:\/\/[^\s"']*/gi, '<CONEXAO-OCULTA>')
    .replace(/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9._-]+/g, '<TOKEN-OCULTO>')
    .replace(/sb_secret_[A-Za-z0-9_-]+/g, '<TOKEN-OCULTO>')
    .replace(/sbp_[A-Za-z0-9_]+/g, '<TOKEN-OCULTO>')

const NOMES_DOS_TIPOS = {
  tabela: 'tabelas',
  visao: 'visoes',
  funcao: 'funcoes',
  politica: 'politicas',
  privilegio: 'privilegios',
}
const TIPOS = Object.keys(NOMES_DOS_TIPOS)

/*
 * Linhas da consulta que não vão à lista nominal (-3, D4 a D6): o que fica fora do alcance
 * das migrações, cada esquema lido, quem da API alcança cada visão, o estado do GraphQL e as duas
 * tabelas do armazenamento. As regras abaixo as usam.
 */
const FORA_DA_LISTA = new Set(['aviso', 'esquema', 'alcance', 'graphql', 'armazenamento'])
const ESQUEMAS_LIDOS = [...ESQUEMAS_EXPOSTOS, ESQUEMA_PRIVADO]
// Os baldes e os arquivos (imagem-das-noticias, D1). São da plataforma, e o esquema não é exposto.
const TABELAS_DO_ARMAZENAMENTO = ['storage.buckets', 'storage.objects']
const DA_API = new Set(['anon', 'authenticated', 'PUBLIC'])

const esquemaDe = (objeto) => objeto.split('.')[0]
const exposto = (objeto) => ESQUEMAS_EXPOSTOS.includes(esquemaDe(objeto))

/*
 * Os esquemas do `[api] schemas` do supabase/config.toml que a lista não traz (-3, D4). O
 * banco não guarda a lista que a hospedagem expõe (M3), então esta é a conferência possível,
 * e um teste a exige.
 */
export function esquemasExpostosDesconhecidos(textoDoConfig, lista = ESQUEMAS_EXPOSTOS) {
  const api = /^\[api\]\s*$([\s\S]*?)(?=^\[|(?![\s\S]))/m.exec(String(textoDoConfig))?.[1] ?? ''
  const nomes = /^schemas\s*=\s*\[([^\]]*)\]/m.exec(api)?.[1] ?? ''
  return [...nomes.matchAll(/"([^"]+)"/g)]
    .map(([, nome]) => nome)
    .filter((nome) => !lista.includes(nome))
}

/*
 * A regra do papel em visão, visão materializada e função dos esquemas expostos (-3, D5).
 * Vale mesmo com o objeto na lista nominal. Devolve { quebras, excecoes }: o objeto que está
 * em `abertosPorDecisao` não quebra, e sai em `excecoes`, com o motivo.
 */
export function regrasDoPapelNaApi(linhas, abertosPorDecisao = ABERTOS_A_API_POR_DECISAO) {
  const quebras = []
  const excecoes = []
  const privilegios = linhas.filter((linha) => linha.tipo === 'privilegio')
  const quemAlcanca = (objeto) => {
    const papeis = linhas
      .filter(
        ({ tipo, objeto: alvo, papel }) =>
          (tipo === 'alcance' && alvo === objeto) ||
          (tipo === 'privilegio' &&
            (alvo === objeto || alvo.startsWith(`${objeto}.`)) &&
            DA_API.has(papel))
      )
      .map(({ papel }) => papel)
    return [...new Set(papeis)].sort()
  }
  const quebrar = (objeto, texto) => {
    if (abertosPorDecisao.has(objeto)) {
      excecoes.push({ objeto, motivo: abertosPorDecisao.get(objeto) })
    } else {
      quebras.push(`${objeto}: ${texto}`)
    }
  }
  const POR_DECISAO = 'ou registre o motivo em ABERTOS_A_API_POR_DECISAO.'

  for (const { tipo, objeto, detalhe } of linhas) {
    if (!exposto(objeto)) continue
    if (tipo === 'visao') {
      const papeis = quemAlcanca(objeto)
      if (papeis.length === 0) continue
      if (detalhe === 'materializada') {
        quebrar(
          objeto,
          `visao materializada alcancavel por ${papeis.join(', ')}: nela a seguranca por ` +
            `linha nunca vale. Retire a concessao, ${POR_DECISAO}`
        )
      } else if (detalhe !== 'comum, direitos de quem consulta') {
        quebrar(
          objeto,
          `visao com os direitos do dono, alcancavel por ${papeis.join(', ')}: as ` +
            `politicas das tabelas nao valem. Crie com security_invoker = true, ${POR_DECISAO}`
        )
      }
    }
    if (tipo === 'funcao' && detalhe.startsWith('security definer')) {
      const papeis = [
        ...new Set(
          privilegios
            .filter((p) => p.objeto === objeto && DA_API.has(p.papel) && p.detalhe === 'EXECUTE')
            .map((p) => p.papel)
        ),
      ].sort()
      if (papeis.length === 0) continue
      quebrar(
        objeto,
        `funcao com o poder do dono, executavel por ${papeis.join(', ')}. Retire a ` +
          `execucao, use security invoker, ${POR_DECISAO}`
      )
    }
  }
  return { quebras, excecoes }
}

// Espaço e quebra de linha não são diferença: o Postgres quebra as condições longas.
const umEspaco = (texto) =>
  String(texto ?? '')
    .replace(/\s+/g, ' ')
    .trim()
const normalizar = (linha) => ({
  tipo: umEspaco(linha.tipo),
  objeto: umEspaco(linha.objeto),
  papel: umEspaco(linha.papel),
  detalhe: umEspaco(linha.detalhe),
})
const chave = ({ tipo, objeto, papel, detalhe }) => [tipo, objeto, papel, detalhe].join(' | ')
const descrever = ({ tipo, objeto, papel, detalhe }) =>
  [tipo, objeto, papel, detalhe].filter((parte) => parte !== '').join(' · ')

// O que sobra e o que falta no banco, em relação à lista.
export function comparar(linhas, lista = LISTA_NOMINAL) {
  const esperadas = new Set(lista.map(chave))
  const achadas = new Set(linhas.map(chave))
  return {
    sobra: linhas.filter((linha) => !esperadas.has(chave(linha))),
    falta: lista.filter((linha) => !achadas.has(chave(linha))),
  }
}

// As duas formas em que o Postgres devolve a chamada: com o `(select ...)` e sem ele.
const ABRE_O_BANCO = new Set([
  '( SELECT privado.abre_o_banco() AS abre_o_banco)',
  'privado.abre_o_banco()',
])

/*
 * A condição só passa se for a chamada, ou um AND que a tenha entre as partes. O Postgres
 * devolve todo AND e todo OR dentro de parênteses. O que não se reconhece conta como aberto.
 */
function exigeOPapel(condicao) {
  if (ABRE_O_BANCO.has(condicao)) return true
  if (!condicao.startsWith('(') || !condicao.endsWith(')')) return false
  const partes = ['']
  let fundo = 0
  let solto = '' // o texto fora de qualquer parêntese interno
  for (const pedaco of condicao.slice(1, -1).split(/([()]| AND )/)) {
    if (pedaco === ')') fundo -= 1
    if (fundo < 0) return false
    if (fundo === 0) solto += pedaco
    if (pedaco === '(') fundo += 1
    if (pedaco === ' AND ' && fundo === 0) partes.push('')
    else partes[partes.length - 1] += pedaco
  }
  return !/\b(OR|SELECT|WITH|CASE|BETWEEN)\b/.test(solto) && partes.some(exigeOPapel)
}

// O `using` e o `check` que existirem. Sem nenhum, ou fora da forma da consulta: não exige.
function politicaExigeOPapel(detalhe) {
  // Texto e nome entre aspas podem imitar a chamada, um parêntese ou o ` check `.
  const semAspas = detalhe.replace(/'(?:[^']|'')*'|"(?:[^"]|"")*"/g, '""')
  const [, ...lidas] = semAspas.match(/^\S+ \S+ using (.*) check (.*)$/) ?? []
  const condicoes = lidas.filter((condicao) => condicao !== '-')
  return condicoes.length > 0 && condicoes.every(exigeOPapel)
}

/*
 * As regras que valem por si, mesmo que alguém ponha o defeito na lista nominal, que se
 * edita no mesmo diff. A política sem concessão é decoração: a tabela recusa tudo e parece
 * configurada. Já aconteceu nas onze coleções (migração 0012). E a que alcança conta
 * autenticada sem exigir o papel abre a tabela para qualquer conta (LB-01).
 */
export function regrasQuebradas(
  linhas,
  semPoliticaPorDecisao = SEM_POLITICA_POR_DECISAO,
  semExigirPapelPorDecisao = SEM_EXIGIR_PAPEL_POR_DECISAO,
  abertosPorDecisao = ABERTOS_A_API_POR_DECISAO
) {
  const de = (tipo) => linhas.filter((linha) => linha.tipo === tipo)
  const politicas = de('politica')
  const privilegios = de('privilegio')
  const quebras = []

  for (const { objeto, detalhe } of de('tabela')) {
    if (!detalhe.startsWith('rls ativo')) {
      quebras.push(`${objeto}: sem controle de acesso por linha. Ative na migracao dela (RP-11).`)
    }
    if (!semPoliticaPorDecisao.has(objeto) && !politicas.some((p) => p.objeto === objeto)) {
      quebras.push(
        `${objeto}: sem politica nenhuma, entao recusa tudo. Escreva as politicas, ou ` +
          'registre o motivo em SEM_POLITICA_POR_DECISAO.'
      )
    }
  }
  for (const { objeto, papel, detalhe } of politicas) {
    const operacao = detalhe.split(' ')[0]
    const operacoes = operacao === 'ALL' ? ['SELECT', 'INSERT', 'UPDATE', 'DELETE'] : [operacao]
    for (const um of papel.split(',')) {
      const concedida = privilegios.some(
        (p) =>
          (p.objeto === objeto || p.objeto.startsWith(`${objeto}.`)) &&
          (p.papel === um || p.papel === 'PUBLIC') &&
          operacoes.includes(p.detalhe)
      )
      if (!concedida) {
        quebras.push(`${objeto}: politica sem concessao, para ${um}, em ${operacao}.`)
      }
    }
  }
  /*
   * As regras do armazenamento seguem a mesma exigência do papel. A conferência "política sem
   * concessão" não vale nelas: as concessões ali são da plataforma, e a consulta não as traz.
   */
  for (const { objeto, papel, detalhe } of [...politicas, ...de('regra')]) {
    const operacao = detalhe.split(' ')[0]
    // O pg_policies escreve PUBLIC em minúsculas.
    const alcancaConta = papel.split(',').some((um) => /^(authenticated|public)$/i.test(um))
    if (
      alcancaConta &&
      !politicaExigeOPapel(detalhe) &&
      !semExigirPapelPorDecisao.has([objeto, papel, detalhe].join(' | '))
    ) {
      quebras.push(
        `${objeto}: politica que alcanca conta autenticada sem exigir ` +
          `privado.abre_o_banco(), para ${papel}, em ${operacao}. Exija no using e no check, ` +
          'ou registre o motivo em SEM_EXIGIR_PAPEL_POR_DECISAO.'
      )
    }
  }
  for (const { objeto, detalhe } of de('funcao')) {
    if (detalhe.startsWith('security definer') && !/\bsearch_path=/.test(detalhe)) {
      quebras.push(`${objeto}: roda com o poder do dono e nao fixa o search_path.`)
    }
  }
  for (const { objeto, detalhe } of de('balde')) {
    if (!detalhe.startsWith('privado, ')) {
      quebras.push(
        `balde ${objeto}: publico. Quem tem o endereco abre o arquivo, sem passar por regra ` +
          'nenhuma. Torne-o privado.'
      )
    }
  }
  for (const { objeto, detalhe } of de('armazenamento')) {
    if (detalhe !== 'rls ativo') {
      quebras.push(`${objeto}: sem controle de acesso por linha, entao as regras nao valem.`)
    }
  }
  quebras.push(...regrasDoPapelNaApi(linhas, abertosPorDecisao).quebras)
  // Ligado, o GraphQL abre uma segunda porta de leitura, que esta verificacao nao confere (D6).
  for (const { objeto, detalhe } of de('graphql')) {
    if (detalhe !== 'desligado') {
      quebras.push(
        `${objeto}: GraphQL ligado (${detalhe}). A entrada GraphQL abre uma segunda porta de ` +
          'leitura, que esta verificacao nao confere. Desligue a extensao.'
      )
    }
  }
  return quebras
}

/*
 * A resposta da CLI vira linhas, ou um motivo. Ela pode vir como lista, ou como objeto
 * com `rows`, e responde erro com código de saída zero: sem esta leitura, um erro viraria
 * "0 tabelas", e o verde diria que nada foi olhado.
 */
export function lerResposta(bruto) {
  const texto = String(bruto ?? '').trim()
  let lida
  try {
    lida = JSON.parse(texto)
  } catch {
    return { linhas: null, motivo: 'A consulta nao devolveu JSON.', detalhe: texto }
  }
  const linhas = Array.isArray(lida) ? lida : lida?.rows
  if (!Array.isArray(linhas)) {
    return {
      linhas: null,
      motivo: 'O banco recusou a consulta, ou a resposta nao trouxe linhas do catalogo.',
      detalhe: lida?.error?.message ?? texto,
    }
  }
  const doCatalogo = linhas.every(
    (linha) => typeof linha?.tipo === 'string' && typeof linha?.objeto === 'string'
  )
  if (!doCatalogo) {
    return { linhas: null, motivo: 'A resposta nao tem as colunas do catalogo.', detalhe: '' }
  }
  return { linhas: linhas.map(normalizar), motivo: null, detalhe: '' }
}

/*
 * Que banco foi pedido, ou o que impede. `lerEnv` e `lerOutrosArquivos` só são chamadas
 * quando há projeto remoto: o modo local não lê arquivo de variáveis nenhum.
 */
export function escolherAlvo({
  argumentos,
  lerEnv,
  lerOutrosArquivos = () => [],
  identificadorDeProducao,
}) {
  const { opcoes, erros } = lerOpcoes(argumentos, { semValor: ['--local', '--producao'] })
  if (erros.length > 0) return { faltas: [...erros, 'Opcoes aceitas: --local ou --producao.'] }
  if (opcoes['--local'] && opcoes['--producao']) {
    return { faltas: ['--local e --producao nao andam juntas.'] }
  }
  if (opcoes['--local']) return { faltas: [], rotulo: 'LOCAL', local: true }
  const nome = opcoes['--producao'] ? 'producao' : 'teste'
  const { projetos, faltas } = lerProjetos({
    textoDoEnv: lerEnv(),
    outrosArquivos: lerOutrosArquivos(),
    nomes: [nome],
    chaves: [],
    ...(identificadorDeProducao === undefined ? {} : { identificadorDeProducao }),
  })
  const [{ rotulo, identificador }] = projetos
  return { faltas, rotulo, local: false, identificador }
}

/*
 * Os argumentos da CLI. `--agent no` e `--output json` fixam a forma da resposta, que sem
 * eles muda conforme quem roda. No projeto remoto a pasta de trabalho não tem projeto
 * ligado: o `--project-ref` é o único que a CLI conhece (LB-31).
 */
export const argumentosDaCli = (alvo) => [
  'db',
  'query',
  ...(alvo.local ? ['--local'] : ['--linked', '--project-ref', alvo.identificador]),
  ...['--file', CONSULTA, '--agent', 'no', '--output', 'json'],
]

// Só o que a CLI precisa na pasta temporária. O banco local se acha pelo config.toml.
export const arquivosDaCli = (alvo) => (alvo.local ? [...ARQUIVOS_DA_CONFIG, CONSULTA] : [CONSULTA])

/*
 * Roda a conferência. `consultar(alvo)` chama a CLI e devolve { falhou, texto, consultado }:
 * `consultado` é o identificador que a API do Supabase devolveu para o projeto da consulta,
 * ou null quando não veio.
 */
export function executar({
  argumentos,
  lerEnv,
  lerOutrosArquivos,
  consultar,
  imprimir,
  identificadorDeProducao,
}) {
  const dizer = (linha = '') => imprimir(mascarar(linha))
  let rotulo = '?'
  const naoVerificou = (motivo, detalhe = '') => {
    dizer(`\n=== NAO VERIFICADO — ${rotulo} ===\n`)
    dizer('  verificadas: 0 · diferencas: nao apurado\n')
    dizer(`  ${motivo}\n`)
    /* Ruido do npm nunca e a causa, e empurraria a causa real para fora das primeiras
       linhas. */
    const causa = String(detalhe)
      .split('\n')
      .map((linha) => linha.trim())
      .filter((linha) => linha !== '' && !/^npm (warn|notice|error|http)\b/i.test(linha))
      .slice(0, 6)
    if (causa.length > 0) {
      dizer('  Motivo relatado pela ferramenta:')
      for (const linha of causa) dizer(`    ${linha.slice(0, 300)}`)
      dizer()
    }
    dizer('  NADA foi provado sobre o controle de acesso. Ver README, "O banco de dados".\n')
    return SAIDA.NAO_VERIFICADO
  }

  const alvo = escolherAlvo({ argumentos, lerEnv, lerOutrosArquivos, identificadorDeProducao })
  rotulo = alvo.rotulo ?? '?'
  if (alvo.faltas.length > 0) return naoVerificou(alvo.faltas.join('\n  '))

  const quem = alvo.local ? 'banco local' : `projeto ${alvo.identificador}`
  const { falhou, texto, consultado } = consultar(alvo)
  if (falhou) return naoVerificou(`Nao foi possivel consultar o catalogo: ${quem}.`, texto)
  if (!alvo.local && consultado !== alvo.identificador) {
    return naoVerificou(
      consultado === null
        ? `A CLI nao disse que projeto respondeu. O pedido era: ${quem}.`
        : `Respondeu o projeto ${consultado}, e o pedido era: ${quem}.`
    )
  }
  const { linhas, motivo, detalhe } = lerResposta(texto)
  if (linhas === null) return naoVerificou(`${motivo} Banco: ${quem}.`, detalhe)

  const de = (tipo) => linhas.filter((linha) => linha.tipo === tipo)
  if (de('tabela').length === 0) {
    return naoVerificou(
      `O catalogo nao devolveu tabela nenhuma: ${quem}. As migracoes foram aplicadas?`
    )
  }
  // Sem a linha de cada esquema, nada prova que ele foi lido: "nenhum objeto" seria verde.
  const lidos = de('esquema').map(({ objeto }) => objeto)
  const naoLidos = ESQUEMAS_LIDOS.filter((nome) => !lidos.includes(nome))
  const aMais = lidos.filter((nome) => !ESQUEMAS_LIDOS.includes(nome))
  if (naoLidos.length + aMais.length > 0) {
    return naoVerificou(
      [
        ...naoLidos.map((nome) => `A consulta nao leu o esquema ${nome}.`),
        ...aMais.map((nome) => `A consulta leu o esquema ${nome}, que a lista nao traz.`),
      ].join(' ') + ` Banco: ${quem}.`
    )
  }
  const graphql = de('graphql')
  if (graphql.length !== 1) {
    return naoVerificou(`A consulta nao disse o estado da entrada GraphQL: ${quem}.`)
  }
  const doArmazenamento = de('armazenamento').map(({ objeto }) => objeto)
  const naoLidas = TABELAS_DO_ARMAZENAMENTO.filter((nome) => !doArmazenamento.includes(nome))
  if (naoLidas.length > 0) {
    return naoVerificou(`A consulta nao leu o armazenamento (${naoLidas.join(', ')}): ${quem}.`)
  }

  const avisos = de('aviso')
  const fatos = linhas.filter(({ tipo }) => !FORA_DA_LISTA.has(tipo))
  const { sobra, falta } = comparar(fatos)
  const quebras = regrasQuebradas(linhas.filter(({ tipo }) => tipo !== 'aviso'))
  const { excecoes } = regrasDoPapelNaApi(linhas)

  dizer(`\nControle de acesso por linha — ${rotulo} — ${quem}\n`)
  for (const { objeto, detalhe: situacao } of de('tabela')) {
    const politicas = de('politica').filter((p) => p.objeto === objeto).length
    const concessoes = de('privilegio').filter(
      (p) => p.objeto === objeto || p.objeto.startsWith(`${objeto}.`)
    ).length
    const nota = SEM_POLITICA_POR_DECISAO.has(objeto) ? '  (sem politica por decisao)' : ''
    dizer(
      `  ${situacao.padEnd(12)} ${objeto.padEnd(30)}` +
        ` politicas: ${politicas} · concessoes: ${concessoes}${nota}`
    )
  }
  const contagens = TIPOS.map((tipo) => `${NOMES_DOS_TIPOS[tipo]}: ${de(tipo).length}`)
  dizer(`\n  lidas do catalogo — ${contagens.join(' · ')}`)
  dizer('  esquemas lidos, com os objetos de cada um:')
  for (const esquema of ESQUEMAS_LIDOS) {
    const doEsquema = (tipo) =>
      de(tipo).filter(
        ({ objeto }) => objeto.startsWith(`${esquema}.`) || objeto === `esquema ${esquema}`
      ).length
    const porTipo = TIPOS.map((tipo) => `${NOMES_DOS_TIPOS[tipo]} ${doEsquema(tipo)}`)
    const qual = ESQUEMAS_EXPOSTOS.includes(esquema) ? 'exposto' : 'nao exposto'
    dizer(`    ${esquema} (${qual}): ${porTipo.join(' · ')}`)
  }
  dizer(
    '  esquemas expostos: os do [api] schemas do supabase/config.toml; a lista da hospedagem' +
      ' nao fica no banco e nao foi lida'
  )
  dizer(
    `  armazenamento — baldes: ${de('balde').length}` +
      ` · regras de acesso aos arquivos: ${de('regra').length}`
  )
  for (const { objeto, detalhe: limites } of de('balde')) dizer(`    ${objeto}: ${limites}`)
  dizer(`  entrada GraphQL: ${graphql[0].detalhe}`)
  for (const { objeto, motivo } of excecoes) {
    dizer(`  excecao, por decisao: ${objeto} — ${motivo}`)
  }
  dizer(
    `  lista nominal: ${LISTA_NOMINAL.length} · sobram: ${sobra.length}` +
      ` · faltam: ${falta.length} · regras quebradas: ${quebras.length}`
  )
  for (const aviso of avisos) {
    dizer(`  aviso, fora do alcance das migracoes: ${descrever(aviso)}`)
  }

  if (sobra.length + falta.length + quebras.length > 0) {
    dizer(`\n=== FALHA — ${rotulo} ===\n`)
    for (const quebra of quebras) dizer(`  REGRA  ${quebra}`)
    // Juntos e em ordem: numa política trocada, o esperado e o achado saem um sob o outro.
    const diferencas = [
      ...falta.map((linha) => ['FALTA (esperado)', linha]),
      ...sobra.map((linha) => ['SOBRA (achado)  ', linha]),
    ].map(([marca, linha]) => ({ ordem: chave(linha), texto: `  ${marca}  ${descrever(linha)}` }))
    diferencas.sort((a, b) => (a.ordem < b.ordem ? -1 : 1))
    for (const { texto: linha } of diferencas) dizer(linha)
    dizer('\n  Se a mudanca e deliberada, ela entra por migracao e na lista nominal, no mesmo')
    dizer('  diff: scripts/verificar-rls/lista-nominal.mjs.\n')
    return SAIDA.FALHA
  }
  dizer(`\n=== VERIFICADO — ${rotulo} — ${quem} ===\n`)
  dizer(`  ${fatos.length} fatos do catalogo, iguais aos da lista nominal.`)
  dizer(`  esquemas lidos: ${ESQUEMAS_LIDOS.join(', ')} · armazenamento lido · GraphQL desligado\n`)
  return SAIDA.VERIFICADO
}
