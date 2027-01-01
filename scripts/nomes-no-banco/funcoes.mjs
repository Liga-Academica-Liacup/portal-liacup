/*
 * AS FUNÇÕES DA CONTAGEM DO BANCO E DA RETIRADA DOS NOMES (change
 * papeis-da-diretoria-no-banco, D4).
 *
 * Só funções, sem efeito ao ser importado. O texto do `.env` e a função de leitura chegam
 * por parâmetro, e o teste (tests/barreiras/nomes-no-banco.test.mjs) passa falsos.
 *
 * A CONTAGEM, por projeto, com a chave secreta só no cabeçalho `apikey`:
 *   - linhas das 16 tabelas: `HEAD` com `Prefer: count=exact`; o total vem no cabeçalho
 *     `Content-Range`, e nenhuma linha é pedida;
 *   - contas: a listagem da administração de autenticação, página por página;
 *   - baldes: a listagem do armazenamento, página por página;
 *   - arquivos: a listagem de cada balde, pasta por pasta e página por página. Ela é um
 *     POST porque a API é assim, e só lê. O arquivo vazio que o painel cria para guardar
 *     uma pasta conta como arquivo, porque é um.
 * As listagens trazem conteúdo: ele é usado só para contar e descartado, e nada dele é
 * impresso. Os baldes de análise e de vetores têm API própria, e NÃO são contados.
 *
 * O FIM DE UMA LISTAGEM é a página vazia, e não a página menor que o pedido: o serviço
 * pode limitar o tamanho dela, e uma página curta pareceria o fim. Item repetido na mesma
 * listagem quer dizer que a página não andou ou que a lista mudou no meio: não medido.
 *
 * NÃO MEDIDO NUNCA É ZERO. O que não responde no formato esperado sai como não medido, e
 * o código de saída é 2.
 *
 * A RETIRADA é a única parte que escreve, e só apaga de `ligantes` e `docentes`:
 * pedidoDeApagar() recusa qualquer outra tabela. Conta antes, compara com a quantidade
 * informada, apaga e conta de novo. Entre a contagem e o apagar pode entrar uma linha
 * nova: por isso a quantidade que o banco diz ter apagado também é comparada, tabela por
 * tabela. Se a primeira apagar número diferente do contado, a segunda não é apagada
 * (papeis-da-diretoria-no-banco-2, D4).
 */
import {
  CAUSA,
  criarImpressora,
  descreverResposta,
  lerOpcoes,
  lerProjetos,
  NOMES_DOS_PROJETOS,
  pedir,
} from '../projetos-do-banco/funcoes.mjs'

export const SAIDA = { EXECUTADA: 0, DIFERENTE: 1, NAO_EXECUTADA: 2 }

export const TABELAS = [
  'noticias',
  'eventos',
  'conteudos_educativos',
  'projetos',
  'materiais',
  'leituras',
  'faq',
  'ligantes',
  'docentes',
  'galeria_albuns',
  'galeria_fotos',
  'mensagens',
  'controle_de_origem',
  'prova_da_contagem',
  'edital',
  'inscricoes',
]
// A coluna que a contagem cita. Só a prova da contagem (0020) não tem `id`.
const colunaDe = (tabela) => (tabela === 'prova_da_contagem' ? 'rotulo' : 'id')
export const TABELAS_COM_NOME = Object.freeze(['ligantes', 'docentes'])
export const ITENS_POR_PAGINA = 100
// Acima disto a listagem é dada como não medida, em vez de rodar sem fim.
export const MAXIMO_DE_PAGINAS = 2_000

export const USO = [
  'node scripts/nomes-no-banco.mjs',
  'node scripts/nomes-no-banco.mjs --retirar --projeto <teste|producao> --esperado <n>',
]

const medido = (quantidade) => ({ quantidade, causa: null })
const naoMedido = (causa) => ({ quantidade: null, causa })
const ehObjeto = (valor) => typeof valor === 'object' && valor !== null && !Array.isArray(valor)
const ehTexto = (valor) => typeof valor === 'string' && valor !== ''

// O total do `Content-Range` de uma contagem, ou null para o que não é um total.
// Com linhas, vem `0-0/8`; sem nenhuma, vem um asterisco no lugar do intervalo.
export function totalDaContagem(cabecalho) {
  const achado = /^(\*|\d+-\d+)\/(\d+)$/.exec(cabecalho ?? '')
  if (achado === null) return null
  const total = Number(achado[2])
  return (achado[1] === '*') === (total === 0) ? total : null
}

// O total do `Content-Range` de um apagar, que vem sempre com o asterisco, ou null.
export function totalDoApagar(cabecalho) {
  const achado = /^\*\/(\d+)$/.exec(cabecalho ?? '')
  return achado === null ? null : Number(achado[1])
}

async function contarLinhas(acesso, tabela) {
  const resposta = await pedir({
    ...acesso.base,
    metodo: 'HEAD',
    caminho: `/rest/v1/${tabela}?select=${colunaDe(tabela)}&limit=1`,
    cabecalhos: { apikey: acesso.chave, Prefer: 'count=exact' },
  })
  if (resposta.causa !== null || ![200, 206].includes(resposta.codigo)) {
    return naoMedido(descreverResposta(resposta))
  }
  const total = totalDaContagem(resposta.cabecalho('content-range'))
  return total === null ? naoMedido('a resposta veio sem o total') : medido(total)
}

/*
 * Percorre uma listagem até a página vazia. `pedirPagina(numero)` devolve a resposta,
 * `itensDe(conteudo)` a lista, e `chaveDe(item)` o que identifica o item, ou null se ele
 * não está no formato esperado. Devolve { itens, causa, primeira }: com `causa`, a
 * listagem não chegou ao fim.
 */
async function percorrer({ pedirPagina, itensDe = (conteudo) => conteudo, chaveDe }) {
  const itens = []
  const vistos = new Set()
  let primeira = null
  for (let numero = 0; numero < MAXIMO_DE_PAGINAS; numero++) {
    const resposta = await pedirPagina(numero)
    if (resposta.causa !== null || resposta.codigo !== 200) {
      return { causa: descreverResposta(resposta) }
    }
    primeira ??= resposta
    const pagina = itensDe(resposta.conteudo)
    if (!Array.isArray(pagina)) return { causa: CAUSA.INESPERADA }
    if (pagina.length === 0) return { itens, causa: null, primeira }
    for (const item of pagina) {
      const chave = chaveDe(item)
      if (chave === null) return { causa: CAUSA.INESPERADA }
      if (vistos.has(chave)) return { causa: 'a listagem repetiu um item' }
      vistos.add(chave)
      itens.push(item)
    }
  }
  return { causa: 'a listagem passou do limite de páginas' }
}

const identificadorDe = (item) => (ehObjeto(item) && ehTexto(item.id) ? item.id : null)

async function contarContas(acesso) {
  const { itens, causa, primeira } = await percorrer({
    pedirPagina: (numero) =>
      pedir({
        ...acesso.base,
        metodo: 'GET',
        caminho: `/auth/v1/admin/users?page=${numero + 1}&per_page=${ITENS_POR_PAGINA}`,
        cabecalhos: { apikey: acesso.chave },
        lerJson: true,
      }),
    itensDe: (conteudo) => (ehObjeto(conteudo) ? conteudo.users : null),
    chaveDe: identificadorDe,
  })
  if (causa !== null) return naoMedido(causa)
  // O serviço também diz o total. Se disser outro número, um dos dois está errado.
  const dito = primeira.cabecalho('x-total-count')
  if (dito !== null && dito !== String(itens.length)) {
    return naoMedido('o total dito pelo serviço difere do contado')
  }
  return medido(itens.length)
}

const listarBaldes = (acesso) =>
  percorrer({
    pedirPagina: (numero) =>
      pedir({
        ...acesso.base,
        metodo: 'GET',
        caminho:
          `/storage/v1/bucket?limit=${ITENS_POR_PAGINA}&offset=${numero * ITENS_POR_PAGINA}` +
          '&sortColumn=id&sortOrder=asc',
        cabecalhos: { apikey: acesso.chave },
        lerJson: true,
      }),
    chaveDe: (balde) => {
      const id = identificadorDe(balde)
      // `.` e `..` mudariam o caminho do pedido seguinte.
      return id === '.' || id === '..' ? null : id
    },
  })

const listarPasta = (acesso, balde, pasta) =>
  percorrer({
    pedirPagina: (numero) =>
      pedir({
        ...acesso.base,
        metodo: 'POST',
        caminho: `/storage/v1/object/list/${encodeURIComponent(balde)}`,
        cabecalhos: { apikey: acesso.chave, 'Content-Type': 'application/json' },
        corpo: {
          prefix: pasta,
          limit: ITENS_POR_PAGINA,
          offset: numero * ITENS_POR_PAGINA,
          sortBy: { column: 'name', order: 'asc' },
        },
        lerJson: true,
      }),
    // Pasta vem com `id` nulo; arquivo, com o identificador. Sem nome, não há como seguir.
    chaveDe: (item) => {
      if (!ehObjeto(item) || !ehTexto(item.name)) return null
      if (item.id === null) return `pasta ${item.name}`
      return ehTexto(item.id) ? `arquivo ${item.id}` : null
    },
  })

// Baldes e arquivos: sem a lista de baldes, os arquivos também não foram contados.
async function contarArmazenamento(acesso) {
  const lista = await listarBaldes(acesso)
  if (lista.causa !== null) {
    return { baldes: naoMedido(lista.causa), arquivos: naoMedido('os baldes não foram lidos') }
  }
  const baldes = medido(lista.itens.length)
  const arquivos = new Set()
  let pastasLidas = 0
  for (const balde of lista.itens) {
    const pastas = ['']
    while (pastas.length > 0) {
      pastasLidas += 1
      if (pastasLidas > MAXIMO_DE_PAGINAS) {
        return { baldes, arquivos: naoMedido('há pastas demais para percorrer') }
      }
      const pasta = pastas.pop()
      const { itens, causa } = await listarPasta(acesso, balde.id, pasta)
      if (causa !== null) return { baldes, arquivos: naoMedido(causa) }
      for (const item of itens) {
        if (item.id === null) pastas.push(pasta === '' ? item.name : `${pasta}/${item.name}`)
        else arquivos.add(item.id)
      }
    }
  }
  return { baldes, arquivos: medido(arquivos.size) }
}

/*
 * O pedido que apaga todas as linhas de uma tabela. O filtro `id=not.is.null` pega todas,
 * porque `id` é a chave primária: o serviço pode recusar um apagar sem filtro. A resposta
 * traz só a quantidade, e não as linhas.
 */
export function pedidoDeApagar(chave, tabela) {
  if (!TABELAS_COM_NOME.includes(tabela)) throw new Error('esta tabela não pode ser apagada aqui')
  return {
    metodo: 'DELETE',
    caminho: `/rest/v1/${tabela}?id=not.is.null`,
    cabecalhos: { apikey: chave, Prefer: 'return=minimal,count=exact' },
  }
}

async function apagarLinhas(acesso, tabela) {
  const resposta = await pedir({ ...acesso.base, ...pedidoDeApagar(acesso.chave, tabela) })
  if (resposta.causa !== null || ![200, 204].includes(resposta.codigo)) {
    return naoMedido(descreverResposta(resposta))
  }
  const total = totalDoApagar(resposta.cabecalho('content-range'))
  return total === null ? naoMedido('a resposta veio sem a quantidade') : medido(total)
}

const descrever = ({ quantidade, causa }) => quantidade ?? `NAO MEDIDO (${causa})`

async function contarTudo({ acessos, dizer }) {
  let total = 0
  let medidas = 0
  const registrar = (nome, contagem) => {
    total += 1
    if (contagem.quantidade !== null) medidas += 1
    dizer(`    ${nome}: ${descrever(contagem)}`)
  }
  for (const acesso of acessos) {
    dizer(`  ${acesso.rotulo}`)
    for (const tabela of TABELAS) registrar(tabela, await contarLinhas(acesso, tabela))
    registrar('contas', await contarContas(acesso))
    const { baldes, arquivos } = await contarArmazenamento(acesso)
    registrar('baldes', baldes)
    registrar('arquivos guardados', arquivos)
  }
  const completa = medidas === total
  dizer(`=== ${completa ? 'EXECUTADA' : 'NAO EXECUTADA'} — contagem do banco ===`)
  if (!completa) dizer('  O que saiu como NAO MEDIDO não é zero: não se sabe quanto é.')
  dizer(`  contagens: ${total} · medidas: ${medidas} · não medidas: ${total - medidas}`)
  return completa ? SAIDA.EXECUTADA : SAIDA.NAO_EXECUTADA
}

// Conta as duas tabelas de nomes. `soma` é null se uma delas não foi medida.
async function contarNomes({ acesso, dizer, quando }) {
  const contagens = []
  for (const tabela of TABELAS_COM_NOME) {
    const contagem = await contarLinhas(acesso, tabela)
    contagens.push({ tabela, ...contagem })
    dizer(`  ${quando} · ${tabela}: ${descrever(contagem)}`)
  }
  const completa = contagens.every(({ quantidade }) => quantidade !== null)
  return {
    contagens,
    soma: completa ? contagens.reduce((soma, { quantidade }) => soma + quantidade, 0) : null,
  }
}

async function retirar({ acesso, esperado, dizer }) {
  const terminar = (codigo, titulo, linhas) => {
    dizer(`=== ${titulo} — retirada dos nomes, ${acesso.rotulo} ===`)
    linhas.forEach((linha) => dizer(`  ${linha}`))
    return codigo
  }
  const executada = (...linhas) => terminar(SAIDA.EXECUTADA, 'EXECUTADA', linhas)
  const diferente = (...linhas) => terminar(SAIDA.DIFERENTE, 'DIFERENTE DO ESPERADO', linhas)
  const naoExecutada = (titulo, ...linhas) => terminar(SAIDA.NAO_EXECUTADA, titulo, linhas)

  dizer(`Retirada dos nomes no projeto de ${acesso.rotulo}`)
  const antes = await contarNomes({ acesso, dizer, quando: 'antes' })
  if (antes.soma === null) {
    return naoExecutada('NAO EXECUTADA', 'Sem a contagem de antes, nada foi apagado.')
  }
  if (antes.soma !== esperado) {
    return diferente(
      `linhas achadas: ${antes.soma} · quantidade informada: ${esperado}`,
      'Nada foi apagado.'
    )
  }
  if (antes.soma === 0) return executada('Não há linha nenhuma a apagar.')

  dizer(`  Vai apagar ${antes.soma} linhas do projeto de ${acesso.rotulo}. NAO TEM VOLTA.`)
  let apagadas = 0
  let parou = false
  for (const { tabela, quantidade } of antes.contagens) {
    if (quantidade === 0) continue
    const resultado = await apagarLinhas(acesso, tabela)
    dizer(`  apagadas · ${tabela}: ${descrever(resultado)}`)
    if (resultado.quantidade === null) {
      // Sem a confirmação, não se apaga mais nada: só se conta de novo.
      apagadas = null
      break
    }
    apagadas += resultado.quantidade
    if (resultado.quantidade !== quantidade) {
      parou = true
      dizer(`  ${tabela}: contadas ${quantidade}, apagadas ${resultado.quantidade}. Parou aqui.`)
      break
    }
  }

  const depois = await contarNomes({ acesso, dizer, quando: 'depois' })
  const numeros =
    `quantidade informada: ${esperado} · apagadas: ${apagadas ?? 'NAO MEDIDO'} · ` +
    `restantes: ${depois.soma ?? 'NAO MEDIDO'}`
  if (
    parou ||
    (apagadas !== null && apagadas !== esperado) ||
    (depois.soma !== null && depois.soma > 0)
  ) {
    return diferente(numeros, 'Pare e avise antes de rodar de novo.')
  }
  if (apagadas === null || depois.soma === null) {
    return naoExecutada(
      'NAO CONFIRMADA',
      numeros,
      'O pedido de apagar FOI feito, e o resultado não foi confirmado.',
      'Rode a contagem antes de qualquer outra coisa.'
    )
  }
  return executada(numeros)
}

// As opções já conferidas, e a lista do que está errado nelas.
function conferirOpcoes(argumentos) {
  const { opcoes, erros } = lerOpcoes(argumentos, {
    comValor: ['--projeto', '--esperado'],
    semValor: ['--retirar'],
  })
  const projeto = opcoes['--projeto']
  const esperado = opcoes['--esperado']
  if (opcoes['--retirar'] !== true) {
    if (projeto !== undefined || esperado !== undefined) {
      erros.push('As opções --projeto e --esperado só valem junto com --retirar.')
    }
    return { retirada: null, erros }
  }
  if (!NOMES_DOS_PROJETOS.includes(projeto)) {
    erros.push('A retirada pede --projeto, com teste ou producao.')
  }
  if (!/^\d+$/.test(esperado ?? '') || !Number.isSafeInteger(Number(esperado))) {
    erros.push('A retirada pede --esperado, com um número inteiro, 0 ou maior.')
  }
  return { retirada: { projeto, esperado: Number(esperado) }, erros }
}

/*
 * O comando inteiro. Recebe os argumentos, a função que devolve o texto do `.env`, o
 * ambiente do processo (de onde vem a chave de produção), a função de leitura e a que
 * imprime. Devolve o código de saída. `identificadorDeProducao` só é passado pelos testes.
 */
export async function executar({
  argumentos,
  lerEnv,
  lerOutrosArquivos = () => [],
  ambiente = {},
  ler,
  imprimir,
  tempoLimiteMs,
  identificadorDeProducao,
}) {
  let dizer = criarImpressora(imprimir)
  const naoExecutada = (linhas) => {
    dizer('=== NAO EXECUTADA — nomes no banco ===')
    linhas.forEach((linha) => dizer(`  ${linha}`))
    dizer('  Nenhum pedido foi feito: nada foi contado e nada foi apagado.')
    return SAIDA.NAO_EXECUTADA
  }

  const { retirada, erros } = conferirOpcoes(argumentos)
  if (erros.length > 0) return naoExecutada([...erros, ...USO.map((uso) => `Uso: ${uso}`)])

  const { projetos, faltas, avisos, segredos } = lerProjetos({
    textoDoEnv: lerEnv(),
    outrosArquivos: lerOutrosArquivos(),
    ambiente,
    nomes: retirada === null ? NOMES_DOS_PROJETOS : [retirada.projeto],
    chaves: ['servico'],
    identificadorDeProducao,
  })
  dizer = criarImpressora(imprimir, segredos)
  avisos.forEach((aviso) => dizer(aviso))
  if (faltas.length > 0) return naoExecutada(faltas)

  const acessos = projetos.map(({ rotulo, identificador, chaves }) => ({
    rotulo,
    chave: chaves.servico,
    base: { ler, identificador, tempoLimiteMs },
  }))
  if (retirada !== null) {
    return retirar({ acesso: acessos[0], esperado: retirada.esperado, dizer })
  }
  dizer('Contagem do banco: só quantidades, sem nome nem conteúdo. Nada é alterado.')
  return contarTudo({ acessos, dizer })
}
