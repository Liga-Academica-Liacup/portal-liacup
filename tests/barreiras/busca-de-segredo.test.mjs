/*
 * @vitest-environment node
 *
 * O teste da busca de segredo antes do envio (change ajustar-ci-ao-novo-fluxo, D6).
 *
 * Confere as funções de scripts/buscar-segredo-antes-do-envio/funcoes.mjs com um
 * leitor de Git falso: nenhum caso roda o Git nem lê o repositório, fora o caso que
 * confere que os próprios arquivos da busca não têm chave.
 *
 * NENHUMA CHAVE FALSA ESTÁ ESCRITA INTEIRA AQUI: cada uma é montada na hora, com o
 * prefixo partido em dois pedaços e o corpo repetido, para a própria busca não achar
 * este arquivo (D6).
 *
 * O contador no fim diz quantos casos foram conferidos, porque um arquivo sem caso
 * também passaria (RP-12).
 */
import { readFileSync } from 'node:fs'
import { afterAll, describe, expect, it } from 'vitest'
import {
  buscar,
  contarLinhas,
  executar,
  FORMATOS,
  lerRevList,
  lerStatus,
  montarResumo,
  ordemDoUtf16,
  PASTA_DAS_MENSAGENS,
  procurar,
} from '../../scripts/buscar-segredo-antes-do-envio/funcoes.mjs'

let casos = 0
const caso = (nome, corpo) =>
  it(nome, () => {
    corpo()
    casos++
  })

const junto = (...pedacos) => pedacos.join('')

/*
 * Cada formato: o prefixo partido, o corpo, o piso da proposta e o comprimento
 * publicado depois do prefixo, quando há um. `chave(modelo, comprimento)` monta uma
 * chave com esse número de caracteres depois do prefixo.
 */
const MODELOS = [
  { formato: 'JWT do Supabase', prefixo: junto('eyJh', 'bGci'), piso: 20, publicado: 28 },
  { formato: 'chave secreta do Supabase', prefixo: junto('sb_se', 'cret_'), piso: 10 },
  { formato: 'token pessoal do Supabase', prefixo: junto('sb', 'p_'), piso: 20, publicado: 40 },
  {
    formato: 'token granular do GitHub',
    prefixo: junto('github', '_pat_'),
    piso: 60,
    publicado: 82,
  },
  {
    formato: 'chave privada PEM',
    prefixo: junto('-----BEGIN ', 'PRIVATE KEY-----\n'),
    piso: 64,
    publicado: 64,
  },
  { formato: 'token clássico do GitHub', prefixo: junto('gh', 'p_'), piso: 30, publicado: 36 },
  // Os 5 da Q17 (a) da autonomia-dos-agentes: os tokens do gh, com o piso do clássico, e o
  // OAuth do Supabase. Sem comprimento publicado aqui: o caso longo usa o piso.
  { formato: 'token OAuth do gh', prefixo: junto('gh', 'o_'), piso: 30 },
  { formato: 'token de usuário de app do GitHub', prefixo: junto('gh', 'u_'), piso: 30 },
  { formato: 'token de instalação de app do GitHub', prefixo: junto('gh', 's_'), piso: 30 },
  { formato: 'token de renovação do GitHub', prefixo: junto('gh', 'r_'), piso: 30 },
  { formato: 'token OAuth do Supabase', prefixo: junto('sbp_', 'oauth_'), piso: 20 },
  // O link compartilhável da homologação (limpeza-do-ci-e-processo-2, A-R2): 1 caractere basta
  { formato: 'link compartilhável da Vercel', prefixo: junto('_vercel', '_share='), piso: 1 },
]
const NOVOS_DA_Q17 = MODELOS.slice(6, 11)
const LINK = MODELOS[11]
// O resumo dizia "formatos: 6" até a Q17 (a), "formatos: 11" até o link, e desde ele diz 12.
const chave = (modelo, comprimento) => modelo.prefixo + 'A'.repeat(comprimento)

/*
 * O objeto de um commit, como o `git cat-file commit` devolve: tree na linha 1, author
 * na 2, committer na 3, a linha vazia na 4 e a mensagem a partir da 5.
 */
const objetoDoCommit = ({
  autor = 'Nome Exemplo <nome@exemplo.org>',
  quemFezOCommit = autor,
  mensagem = 'docs: muda o texto\n',
} = {}) =>
  `tree ${'3'.repeat(40)}\nauthor ${autor} 1700000000 -0300\n` +
  `committer ${quemFezOCommit} 1700000000 -0300\n\n${mensagem}`

/*
 * Um leitor de Git falso. commits = [{ sha, arquivos: { caminho: conteúdo }, objeto }],
 * do mais novo para o mais velho, como o rev-list, com objeto vazio quando o caso não
 * dá um; arvore = { caminho: conteúdo no disco, ou null para o apagado };
 * indice = { caminho: versão preparada no índice }.
 *
 * A pasta das mensagens (A2 da autonomia-dos-agentes, tarefa 2.4): mensagens = [nome], o que
 * o leitor real devolve de arquivosDasMensagens(); sem `mensagens`, o leitor não tem a função,
 * como um leitor de antes dela. disco = { caminho: conteúdo } é o que existe no disco sem o
 * status listar (a pasta é ignorada pelo .gitignore). `lidos` guarda cada caminho que a busca
 * pediu ao disco.
 */
function leitorFalso({
  commits = [],
  arvore = {},
  indice = {},
  mensagens,
  disco = {},
  lidos = [],
  faltaOrigem = false,
  deveFalharNoCommit = false,
} = {}) {
  const doCommit = (sha) => commits.find((commit) => commit.sha === sha)
  const leitor = {
    origem: () => {
      if (faltaOrigem) throw new Error('sem origin/main')
    },
    commits: () =>
      commits.map((commit) => ({ sha: commit.sha, pais: commit.pais ?? ['0'.repeat(40)] })),
    mensagemDoCommit: (sha) => Buffer.from(doCommit(sha).objeto ?? '', 'latin1'),
    arquivosDoCommit: ({ sha }) => Object.keys(doCommit(sha).arquivos),
    conteudoNoCommit: (sha, caminho) => {
      if (deveFalharNoCommit) throw new Error('git cat-file terminou com erro')
      return Buffer.from(doCommit(sha).arquivos[caminho], 'latin1')
    },
    arquivosDaArvore: () =>
      [...new Set([...Object.keys(arvore), ...Object.keys(indice)])].map((caminho) => ({
        caminho,
        temVersaoNoIndice: caminho in indice,
      })),
    conteudoNoDisco: (caminho) => {
      lidos.push(caminho)
      const conteudo = caminho in arvore ? arvore[caminho] : disco[caminho]
      return conteudo === undefined || conteudo === null ? null : Buffer.from(conteudo, 'latin1')
    },
    conteudoNoIndice: (caminho) => Buffer.from(indice[caminho], 'latin1'),
  }
  if (mensagens !== undefined) leitor.arquivosDasMensagens = () => [...mensagens]
  return leitor
}

function rodar(opcoes, nomesNaRaiz = ['package.json', 'scripts']) {
  const linhas = []
  const codigo = executar({
    leitor: leitorFalso(opcoes),
    nomesNaRaiz,
    imprimir: (linha) => linhas.push(linha),
  })
  return { codigo, saida: linhas.join('\n') }
}

const SHA_1 = '1'.repeat(40)
const SHA_2 = '2'.repeat(40)

describe('os formatos', () => {
  // Até a Q17 (a), "são os 6 da proposta"; depois, mais os 5 dela; desde o A-R2, mais o link.
  caso('são os 6 da proposta, os 5 da Q17 (a) e o link, todos com mínimo e sem máximo', () => {
    expect(FORMATOS.map((formato) => formato.nome)).toEqual(MODELOS.map((modelo) => modelo.formato))
    expect(FORMATOS).toHaveLength(12)
    for (const { nome, expressao } of FORMATOS) {
      // O mínimo do link é 1, escrito com `+`
      expect(expressao).toMatch(nome === LINK.formato ? /\]\+$/ : /\{\d+,\}$/)
    }
  })
  for (const modelo of MODELOS) {
    caso(`${modelo.formato}: acha no piso, e não acha um caractere abaixo`, () => {
      expect(procurar(`x ${chave(modelo, modelo.piso)} y`)).toEqual([
        {
          formato: modelo.formato,
          linha: 1,
          caracteres: modelo.prefixo.length + modelo.piso,
        },
      ])
      expect(procurar(`x ${chave(modelo, modelo.piso - 1)} y`)).toEqual([])
    })
    caso(`${modelo.formato}: acha a chave mais longa que o publicado, com o trecho inteiro`, () => {
      const comprimento = (modelo.publicado ?? modelo.piso) + 37
      const achados = procurar(`linha 1\nlinha 2 ${chave(modelo, comprimento)}\n`)
      expect(achados).toEqual([
        { formato: modelo.formato, linha: 2, caracteres: modelo.prefixo.length + comprimento },
      ])
    })
  }
  // D9 da papeis-da-diretoria-no-banco-2: o token com escopo pode ter sublinhado no valor.
  caso('os dois tokens do Supabase com sublinhado no valor, cada um com o nome dele', () => {
    for (const modelo of [MODELOS[2], MODELOS[10]]) {
      const token = junto(modelo.prefixo, 'fc_', 'A'.repeat(9), '_', 'B'.repeat(9))
      expect(procurar(`x ${token} y`)).toEqual([
        { formato: modelo.formato, linha: 1, caracteres: token.length },
      ])
    }
  })
  caso('o prefixo solto e o prefixo com pouco texto depois não acham', () => {
    // No link, 1 caractere já é valor: o "abc" só entra nos formatos com piso maior que 3
    const comPouco = MODELOS.filter((modelo) => modelo.piso > 3)
    expect(comPouco).toHaveLength(11)
    const texto = [
      ...MODELOS.map((modelo) => `${modelo.prefixo} · \`${modelo.prefixo}\``),
      ...comPouco.map((modelo) => `${modelo.prefixo}abc`),
    ].join('\n')
    expect(procurar(texto)).toEqual([])
  })
  caso('o texto de cada expressão, como os documentos citam, não acha', () => {
    const texto = FORMATOS.map(
      (formato) => `\`${formato.expressao}\` e /${formato.expressao}/g`
    ).join('\n')
    expect(procurar(texto)).toEqual([])
  })
  caso('os arquivos da busca e este teste não têm chave escrita inteira', () => {
    for (const relativo of [
      '../../scripts/buscar-segredo-antes-do-envio.mjs',
      '../../scripts/buscar-segredo-antes-do-envio/funcoes.mjs',
      './busca-de-segredo.test.mjs',
    ]) {
      expect(procurar(readFileSync(new URL(relativo, import.meta.url)))).toEqual([])
    }
  })
})

describe('os 5 formatos da Q17 (a): no piso, um abaixo, e mascarados', () => {
  for (const modelo of NOVOS_DA_Q17) {
    caso(`Q17 · ${modelo.formato}: no piso, achado pela busca inteira e mascarado`, () => {
      const caracteres = modelo.prefixo.length + modelo.piso
      const resultado = rodar({ arvore: { 'notas.txt': `a\nb ${chave(modelo, modelo.piso)} c\n` } })
      expect(resultado.codigo).toBe(1)
      expect(resultado.saida).toContain(
        `  ${modelo.formato} · árvore · notas.txt:2 · ` +
          `[MASCARADO · ${caracteres} caracteres · notas.txt:2]`
      )
      expect(resultado.saida).toContain('achados: 1')
      expect(resultado.saida).not.toContain(modelo.prefixo)
      expect(resultado.saida).not.toMatch(/A{6}/)
    })
  }
  caso('Q17 · nenhum dos 5 acha o valor com um caractere a menos que o piso', () => {
    const arvore = Object.fromEntries(
      NOVOS_DA_Q17.map((modelo, posicao) => [`n${posicao}.txt`, chave(modelo, modelo.piso - 1)])
    )
    const resultado = rodar({ arvore })
    expect(resultado.codigo).toBe(0)
    expect(resultado.saida).toContain(
      'arquivos: 5 (dos commits: 0 · da árvore: 5 · do índice: 0) · linhas: 5 · ' +
        'formatos: 12 · achados: 0'
    )
  })
})

/*
 * A pasta das mensagens (A2 da autonomia-dos-agentes, tarefa 2.4), pelo leitor falso. A regra
 * de deixar a subpasta de fora mora no leitor real (lerPastaDasMensagens, que lê o disco e não
 * é exportada); aqui, o caso da subpasta confere que a busca não desce sozinha nela, e que um
 * nome sem conteúdo de arquivo no disco não conta.
 */
const PASTA = 'mensagens-do-envio'

describe('a pasta das mensagens', () => {
  caso('a pasta exportada é mensagens-do-envio', () => {
    expect(PASTA_DAS_MENSAGENS).toBe(PASTA)
  })
  caso('um arquivo da pasta com chave é achado, com o caminho, sem o status o listar', () => {
    const resultado = rodar({
      arvore: { 'a.md': 'sem chave\n' },
      mensagens: ['corpo.md', 'mensagem.txt'],
      disco: {
        [`${PASTA}/corpo.md`]: `titulo\n\n${chave(NOVOS_DA_Q17[0], 40)}\n`,
        [`${PASTA}/mensagem.txt`]: 'feat: x\n',
      },
    })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain(
      `  token OAuth do gh · árvore · ${PASTA}/corpo.md:3 · ` +
        `[MASCARADO · 44 caracteres · ${PASTA}/corpo.md:3]`
    )
    expect(resultado.saida).toContain(
      'arquivos: 3 (dos commits: 0 · da árvore: 3 · do índice: 0) · linhas: 5 · ' +
        'formatos: 12 · achados: 1'
    )
  })
  caso('a subpasta é ignorada: a busca não desce nela, e o nome dela não conta', () => {
    const lidos = []
    const resultado = rodar({
      mensagens: ['mensagem.txt', 'sub'],
      disco: {
        [`${PASTA}/mensagem.txt`]: 'feat: x\n',
        [`${PASTA}/sub/y.txt`]: chave(NOVOS_DA_Q17[1], 40),
      },
      lidos,
    })
    expect(resultado.codigo).toBe(0)
    expect(lidos).toEqual([`${PASTA}/mensagem.txt`, `${PASTA}/sub`])
    expect(resultado.saida).toContain(
      'arquivos: 1 (dos commits: 0 · da árvore: 1 · do índice: 0) · linhas: 1 · ' +
        'formatos: 12 · achados: 0'
    )
  })
  caso('o arquivo da pasta que o status também lista conta uma vez só', () => {
    const caminho = `${PASTA}/m.txt`
    const lidos = []
    const resultado = rodar({
      arvore: { [caminho]: chave(NOVOS_DA_Q17[4], 30) },
      mensagens: ['m.txt'],
      lidos,
    })
    expect(resultado.codigo).toBe(1)
    expect(lidos).toEqual([caminho])
    expect(resultado.saida).toContain(`token OAuth do Supabase · árvore · ${caminho}:1`)
    expect(resultado.saida).toContain(
      'arquivos: 1 (dos commits: 0 · da árvore: 1 · do índice: 0) · linhas: 1 · ' +
        'formatos: 12 · achados: 1'
    )
  })
  caso('leitor sem arquivosDasMensagens funciona como sem a pasta', () => {
    const disco = { [`${PASTA}/corpo.md`]: chave(NOVOS_DA_Q17[2], 40) }
    const arvore = { 'a.md': 'sem chave\n' }
    const semAFuncao = leitorFalso({ arvore, disco })
    expect('arquivosDasMensagens' in semAFuncao).toBe(false)
    const sem = rodar({ arvore, disco })
    const vazia = rodar({ arvore, disco, mensagens: [] })
    expect(sem.codigo).toBe(0)
    expect(sem.saida).toBe(vazia.saida)
    expect(sem.saida).toContain(
      'arquivos: 1 (dos commits: 0 · da árvore: 1 · do índice: 0) · linhas: 1 · ' +
        'formatos: 12 · achados: 0'
    )
  })
})

describe('o que a busca examina', () => {
  caso('a chave num commit intermediário, apagada no commit seguinte, é achada', () => {
    // O SHA_1 acrescenta a chave na linha 3; o SHA_2, mais novo, tira a linha. No
    // último estado, e na árvore, a chave não existe mais: só o commit intermediário a tem.
    const resultado = rodar({
      commits: [
        { sha: SHA_2, arquivos: { 'notas.txt': 'a\nb\n' } },
        { sha: SHA_1, arquivos: { 'notas.txt': `a\nb\n${chave(MODELOS[0], 40)}\n` } },
      ],
    })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain(
      'JWT do Supabase · 1111111 · notas.txt:3 · [MASCARADO · 48 caracteres · notas.txt:3]'
    )
    expect(resultado.saida).not.toContain('2222222')
    expect(resultado.saida).toContain(
      'commits: 2 · mensagens: 2 · arquivos: 2 (dos commits: 2 · da árvore: 0 · do índice: 0) · ' +
        'linhas: 5 · formatos: 12 · achados: 1'
    )
  })
  caso('a chave na mensagem do commit é achada, com o local da mensagem', () => {
    // A mensagem começa na linha 5 do objeto; a chave fica na linha 7.
    const mensagem = `feat: muda a busca\n\nchave colada: ${chave(MODELOS[3], 82)}\n`
    const resultado = rodar({
      commits: [{ sha: SHA_1, arquivos: { 'a.md': 'um\n' }, objeto: objetoDoCommit({ mensagem }) }],
    })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain(
      'token granular do GitHub · 1111111 · mensagem do commit:7 · ' +
        '[MASCARADO · 93 caracteres · mensagem do commit:7]'
    )
    expect(resultado.saida).toContain(
      'commits: 1 · mensagens: 1 · arquivos: 1 (dos commits: 1 · da árvore: 0 · do índice: 0) · ' +
        'linhas: 8 · formatos: 12 · achados: 1'
    )
  })
  caso('a chave no autor ou em quem fez o commit, no nome ou no e-mail, é achada', () => {
    const resultado = rodar({
      commits: [
        {
          sha: SHA_2,
          arquivos: {},
          objeto: objetoDoCommit({ autor: `Nome <${chave(MODELOS[5], 36)}@exemplo.org>` }),
        },
        {
          sha: SHA_1,
          arquivos: {},
          objeto: objetoDoCommit({ quemFezOCommit: `${chave(MODELOS[2], 40)} <a@exemplo.org>` }),
        },
      ],
    })
    expect(resultado.codigo).toBe(1)
    // No SHA_2, quem fez o commit é o próprio autor: a chave está nas linhas 2 e 3.
    expect(resultado.saida).toContain('token clássico do GitHub · 2222222 · mensagem do commit:2')
    expect(resultado.saida).toContain('token clássico do GitHub · 2222222 · mensagem do commit:3')
    expect(resultado.saida).toContain(
      'token pessoal do Supabase · 1111111 · mensagem do commit:3 · ' +
        '[MASCARADO · 44 caracteres · mensagem do commit:3]'
    )
    expect(resultado.saida).toContain('mensagens: 2 · arquivos: 0')
    expect(resultado.saida).toContain('achados: 3')
  })
  caso('a mensagem sem chave, mesmo citando o prefixo, não acha', () => {
    const mensagem = `fix: cita ${MODELOS[0].prefixo} e ${MODELOS[3].prefixo}abc, sem chave\n`
    const resultado = rodar({
      commits: [{ sha: SHA_1, arquivos: {}, objeto: objetoDoCommit({ mensagem }) }],
    })
    expect(resultado.codigo).toBe(0)
    expect(resultado.saida).toContain('NADA ACHADO')
    expect(resultado.saida).not.toContain('MASCARADO')
    expect(resultado.saida).toContain(
      'commits: 1 · mensagens: 1 · arquivos: 0 (dos commits: 0 · da árvore: 0 · do índice: 0) · ' +
        'linhas: 5 · formatos: 12 · achados: 0'
    )
  })
  caso('a chave num arquivo da árvore é achada, e o apagado é pulado', () => {
    const resultado = rodar({
      arvore: { 'a.txt': `${chave(MODELOS[5], 36)}`, 'apagado.txt': null },
    })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain(
      'token clássico do GitHub · árvore · a.txt:1 · [MASCARADO · 40 caracteres · a.txt:1]'
    )
    expect(resultado.saida).toContain(
      'arquivos: 1 (dos commits: 0 · da árvore: 1 · do índice: 0) · linhas: 1'
    )
  })
  caso('a chave na versão do índice, diferente do disco, é achada no índice', () => {
    // `MM`: a chave foi preparada com git add e depois tirada do disco, sem novo add.
    const resultado = rodar({
      arvore: { 'a.txt': 'a\nsem chave\n' },
      indice: { 'a.txt': `a\n${chave(MODELOS[0], 40)}\n` },
    })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain(
      'JWT do Supabase · índice · a.txt:2 · [MASCARADO · 48 caracteres · a.txt:2]'
    )
    expect(resultado.saida).not.toContain('· árvore ·')
    expect(resultado.saida).toContain(
      'commits: 0 · mensagens: 0 · arquivos: 2 (dos commits: 0 · da árvore: 1 · do índice: 1) · ' +
        'linhas: 4 · formatos: 12 · achados: 1'
    )
  })
  caso('índice igual ao disco conta uma vez só; apagado do disco e no índice é lido', () => {
    const chaveNoIndice = `${chave(MODELOS[2], 40)}\n`
    const resultado = rodar({
      arvore: { 'igual.txt': chaveNoIndice, 'sumiu.txt': null },
      indice: { 'igual.txt': chaveNoIndice, 'sumiu.txt': chaveNoIndice },
    })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain('token pessoal do Supabase · árvore · igual.txt:1')
    expect(resultado.saida).not.toContain('índice · igual.txt')
    expect(resultado.saida).toContain('token pessoal do Supabase · índice · sumiu.txt:1')
    expect(resultado.saida).toContain(
      'arquivos: 2 (dos commits: 0 · da árvore: 1 · do índice: 1) · linhas: 2 · formatos: 12 · ' +
        'achados: 2'
    )
  })
  caso('a chave dentro de um binário não comprimido é achada', () => {
    const binario = String.fromCharCode(0, 255, 137, 80, 0) + chave(MODELOS[2], 40) + '\0\0'
    const resultado = rodar({ arvore: { 'imagem.png': binario } })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain('token pessoal do Supabase · árvore · imagem.png:1')
  })
  caso('a chave privada com o corpo na linha de baixo é achada na linha do cabeçalho', () => {
    const resultado = rodar({
      arvore: { 'k.pem': `x\n${chave(MODELOS[4], 64)}\n${'B'.repeat(20)}\n` },
    })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain('chave privada PEM · árvore · k.pem:2')
  })
  caso('a saída nunca traz trecho do valor', () => {
    const resultado = rodar({
      arvore: Object.fromEntries(
        MODELOS.map((modelo, posicao) => [`arquivo${posicao}`, chave(modelo, 90)])
      ),
    })
    expect(resultado.codigo).toBe(1)
    // Um achado por modelo: 6 até a Q17 (a), 11 até o link, 12 desde ele
    expect(resultado.saida).toContain('achados: 12')
    expect(resultado.saida).not.toMatch(/A{6}/)
    for (const modelo of MODELOS) expect(resultado.saida).not.toContain(modelo.prefixo.trim())
  })
  caso('nada achado: código 0, com os contadores', () => {
    const resultado = rodar({
      commits: [{ sha: SHA_1, arquivos: { 'a.md': 'um\ndois\n' } }],
      arvore: { 'b.md': 'três' },
    })
    expect(resultado.codigo).toBe(0)
    expect(resultado.saida).toContain('NADA ACHADO')
    expect(resultado.saida).toContain(
      'commits: 1 · mensagens: 1 · arquivos: 2 (dos commits: 1 · da árvore: 1 · do índice: 0) · ' +
        'linhas: 3 · formatos: 12 · achados: 0'
    )
  })
  caso('nada a enviar: diz que examinou 0 commits e 0 arquivos, com código 0', () => {
    const resultado = rodar({})
    expect(resultado.codigo).toBe(0)
    expect(resultado.saida).toContain('examinou 0 commits e 0 arquivos')
  })
})

/*
 * Conteúdo gravado com dois bytes por caractere (D6 da completar-ci-do-novo-fluxo,
 * Q6 (a)). A marca de ordem de bytes é opcional no LE; no BE, os casos a põem.
 */
const MARCA_LE = Buffer.from([0xff, 0xfe])
const MARCA_BE = Buffer.from([0xfe, 0xff])
const emUtf16le = (texto, marca = Buffer.alloc(0)) =>
  Buffer.concat([marca, Buffer.from(texto, 'utf16le')])
const emUtf16be = (texto, marca = Buffer.alloc(0)) =>
  Buffer.concat([marca, Buffer.from(texto, 'utf16le').swap16()])

describe('o conteúdo em UTF-16', () => {
  caso('UTF-16LE sem marca, na árvore: achado, e a leitura byte a byte sozinha não acha', () => {
    const conteudo = emUtf16le(`a\n${chave(MODELOS[5], 36)}\n`)
    expect(procurar(conteudo.toString('latin1'))).toEqual([])
    const resultado = rodar({ arvore: { 'notas.txt': conteudo } })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain(
      'token clássico do GitHub · árvore · notas.txt:2 · [MASCARADO · 40 caracteres · notas.txt:2]'
    )
    expect(resultado.saida).toContain('achados: 1')
  })
  caso('UTF-16LE com marca, num commit: achado, com o commit e a linha', () => {
    const resultado = rodar({
      commits: [
        { sha: SHA_1, arquivos: { 'a.txt': emUtf16le(`${chave(MODELOS[0], 40)}`, MARCA_LE) } },
      ],
    })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain(
      'JWT do Supabase · 1111111 · a.txt:1 · [MASCARADO · 48 caracteres · a.txt:1]'
    )
    expect(resultado.saida).toContain('achados: 1')
  })
  caso('UTF-16BE com marca, no índice: achado no índice', () => {
    const resultado = rodar({
      arvore: { 'b.txt': 'sem chave\n' },
      indice: { 'b.txt': emUtf16be(`x\ny\n${chave(MODELOS[2], 40)}`, MARCA_BE) },
    })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain(
      'token pessoal do Supabase · índice · b.txt:3 · [MASCARADO · 44 caracteres · b.txt:3]'
    )
    expect(resultado.saida).toContain('achados: 1')
  })
  caso('a ordem dos bytes: marca, maioria de zeros nos ímpares ou nos pares, ou nenhuma', () => {
    expect(ordemDoUtf16(emUtf16le('abc', MARCA_LE))).toEqual({ ordem: 'le', inicio: 2 })
    expect(ordemDoUtf16(emUtf16be('abc', MARCA_BE))).toEqual({ ordem: 'be', inicio: 2 })
    expect(ordemDoUtf16(emUtf16le('abc'))).toEqual({ ordem: 'le', inicio: 0 })
    expect(ordemDoUtf16(emUtf16be('abc'))).toEqual({ ordem: 'be', inicio: 0 })
    expect(ordemDoUtf16(Buffer.from('texto comum em UTF-8, ação\n', 'utf8'))).toBeNull()
    expect(ordemDoUtf16(Buffer.from([0, 255, 137, 80, 0, 65, 66, 67, 68, 0]))).toBeNull()
    expect(ordemDoUtf16(Buffer.from([0]))).toBeNull()
  })
  caso('UTF-16BE sem marca é achado, e a chave nas duas leituras conta uma vez', () => {
    expect(procurar(emUtf16be(`${chave(MODELOS[5], 36)}`))).toEqual([
      { formato: 'token clássico do GitHub', linha: 1, caracteres: 40 },
    ])
    // A mesma chave em bytes simples e, logo depois, em UTF-16LE: cada leitura acha
    // uma, na mesma linha e com o mesmo número de caracteres, e o achado conta uma vez.
    // Os dois espaços separam as duas e mantêm a cópia UTF-16 em posição par.
    const nasDuas = Buffer.concat([
      Buffer.from(`${chave(MODELOS[5], 36)}  `, 'latin1'),
      emUtf16le(chave(MODELOS[5], 36)),
    ])
    expect(procurar(nasDuas)).toEqual([
      { formato: 'token clássico do GitHub', linha: 1, caracteres: 40 },
    ])
  })
})

/*
 * O link compartilhável da homologação (limpeza-do-ci-e-processo-2, A-R2), onde a busca
 * separada do link não chega: os commits ainda não enviados e a pasta das mensagens.
 */
describe('o link compartilhável da homologação', () => {
  caso('no commit, na mensagem dele, na árvore e na pasta das mensagens: achado, mascarado', () => {
    const link = `https://exemplo.vercel.app/?${chave(LINK, 32)}`
    const resultado = rodar({
      commits: [
        {
          sha: SHA_1,
          arquivos: { 'a.md': `um\n${link}\n` },
          objeto: objetoDoCommit({ mensagem: `docs: ${link}\n` }),
        },
      ],
      arvore: { 'b.md': link },
      mensagens: ['corpo.md'],
      disco: { [`${PASTA}/corpo.md`]: `titulo\n\n${link}&x=1\n` },
    })
    expect(resultado.codigo).toBe(1)
    for (const [origem, lugar] of [
      ['1111111', 'a.md:2'],
      ['1111111', 'mensagem do commit:5'],
      ['árvore', 'b.md:1'],
      ['árvore', `${PASTA}/corpo.md:3`],
    ]) {
      expect(resultado.saida).toContain(
        `${LINK.formato} · ${origem} · ${lugar} · ` +
          `[MASCARADO · ${LINK.prefixo.length + 32} caracteres · ${lugar}]`
      )
    }
    expect(resultado.saida).toContain('achados: 4')
    expect(resultado.saida).not.toContain(LINK.prefixo)
    expect(resultado.saida).not.toMatch(/A{6}/)
  })
  caso('um caractere de valor basta, e o valor com hífen e sublinhado sai inteiro', () => {
    for (const valor of ['a', '-', 'a-B_9']) {
      expect(procurar(`${LINK.prefixo}${valor}.fim`)).toEqual([
        { formato: LINK.formato, linha: 1, caracteres: LINK.prefixo.length + valor.length },
      ])
    }
  })
  caso('o texto que só cita o parâmetro não é acusado', () => {
    const nome = LINK.prefixo.slice(0, -1)
    const texto = `o ${nome}, o \`${LINK.prefixo}\`, ${LINK.prefixo}<valor> e ${LINK.prefixo}\n`
    const resultado = rodar({ arvore: { 'a.md': texto } })
    expect(resultado.codigo).toBe(0)
    expect(resultado.saida).toContain('achados: 0')
  })
})

const CONTEUDO_SEM_NOME = 'conteúdo de arquivo com o nome omitido'

describe('o nome do arquivo', () => {
  caso('a chave no caminho de um arquivo da árvore: achada como nome do arquivo, mascarada', () => {
    const resultado = rodar({ arvore: { [`config/${chave(MODELOS[5], 36)}.txt`]: 'sem chave\n' } })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain(
      'token clássico do GitHub · árvore · nome do arquivo:1 · ' +
        '[MASCARADO · 40 caracteres · nome do arquivo:1]'
    )
    expect(resultado.saida).not.toContain('config/')
    expect(resultado.saida).not.toContain(MODELOS[5].prefixo)
    expect(resultado.saida).toContain(
      'arquivos: 1 (dos commits: 0 · da árvore: 1 · do índice: 0) · linhas: 1 · formatos: 12 · ' +
        'achados: 1'
    )
  })
  caso('chave no nome e no conteúdo, num commit: os dois achados, e o caminho não sai', () => {
    const caminho = `docs/${chave(MODELOS[3], 82)}/notas.md`
    const resultado = rodar({
      commits: [{ sha: SHA_1, arquivos: { [caminho]: `a\n${chave(MODELOS[0], 40)}\n` } }],
    })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain(
      'token granular do GitHub · 1111111 · nome do arquivo:1 · ' +
        '[MASCARADO · 93 caracteres · nome do arquivo:1]'
    )
    expect(resultado.saida).toContain(
      `JWT do Supabase · 1111111 · ${CONTEUDO_SEM_NOME}:2 · ` +
        `[MASCARADO · 48 caracteres · ${CONTEUDO_SEM_NOME}:2]`
    )
    expect(resultado.saida).not.toContain('nome do arquivo:2')
    expect(resultado.saida).not.toContain('docs/')
    expect(resultado.saida).toContain('achados: 2')
  })
  caso('chave no nome e no conteúdo, na árvore e no índice: a linha é a do conteúdo', () => {
    const caminho = `docs/${chave(MODELOS[5], 36)}.md`
    const resultado = rodar({
      arvore: { [caminho]: `a\nb\n${chave(MODELOS[0], 40)}\n` },
      indice: { [caminho]: `${chave(MODELOS[2], 40)}\n` },
    })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain(`JWT do Supabase · árvore · ${CONTEUDO_SEM_NOME}:3 · `)
    expect(resultado.saida).toContain(
      `token pessoal do Supabase · índice · ${CONTEUDO_SEM_NOME}:1 · `
    )
    expect(resultado.saida).toContain('token clássico do GitHub · árvore · nome do arquivo:1 · ')
    expect(resultado.saida).not.toContain('docs/')
  })
  caso('o nome de um arquivo que só está no índice também é examinado, uma vez', () => {
    const caminho = `${chave(MODELOS[1], 12)}.env`
    const resultado = rodar({ arvore: { [caminho]: null }, indice: { [caminho]: 'x\n' } })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain('chave secreta do Supabase · índice · nome do arquivo:1')
    expect(resultado.saida).toContain('do índice: 1) · linhas: 1 · formatos: 12 · achados: 1')
  })
  caso('o nome que só cita o prefixo não acha', () => {
    const resultado = rodar({ arvore: { [`${MODELOS[5].prefixo}curto.txt`]: 'nada\n' } })
    expect(resultado.codigo).toBe(0)
    expect(resultado.saida).toContain('achados: 0')
  })
})

describe('a mensagem do achado', () => {
  caso('manda tirar o valor e trocar a chave, sem condição', () => {
    const resultado = rodar({ arvore: { 'a.txt': chave(MODELOS[5], 36) } })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain('  Não envie. Tire o valor e troque a chave.')
    expect(resultado.saida).not.toContain('se ele já entrou num commit')
    expect(resultado.saida).not.toContain('Tire o valor do arquivo')
  })
  caso('sem achado, a mensagem não aparece', () => {
    const resultado = rodar({ arvore: { 'a.txt': 'nada\n' } })
    expect(resultado.codigo).toBe(0)
    expect(resultado.saida).not.toContain('troque a chave')
  })
})

describe('o que não verifica', () => {
  caso('sem origin/main: código 2, e nada examinado', () => {
    const resultado = rodar({ faltaOrigem: true, arvore: { 'a.txt': chave(MODELOS[0], 40) } })
    expect(resultado.codigo).toBe(2)
    expect(resultado.saida).toContain('NAO VERIFICADO')
    expect(resultado.saida).not.toContain('MASCARADO')
  })
  caso('o Git com erro no meio da busca: código 2', () => {
    const resultado = rodar({
      deveFalharNoCommit: true,
      commits: [{ sha: SHA_1, arquivos: { 'a.md': 'x' } }],
    })
    expect(resultado.codigo).toBe(2)
    expect(resultado.saida).toContain('o Git falhou: git cat-file terminou com erro')
  })
  caso('um executável do Git na raiz: código 2, antes de rodar o Git', () => {
    const resultado = rodar({}, ['package.json', 'Git.EXE'])
    expect(resultado.codigo).toBe(2)
    expect(resultado.saida).toContain('executável do Git na raiz do projeto: Git.EXE')
  })
})

describe('as leituras da saída do Git', () => {
  caso('rev-list --parents: sha e pais, e linha estranha lança', () => {
    expect(lerRevList(`${SHA_1} ${SHA_2}\n${SHA_2}\n`)).toEqual([
      { sha: SHA_1, pais: [SHA_2] },
      { sha: SHA_2, pais: [] },
    ])
    expect(() => lerRevList('fatal: x\n')).toThrow()
  })
  caso('status -z: o caminho antigo do renomeado fica de fora', () => {
    expect(lerStatus(' M a.md\0R  novo.md\0velho.md\0?? pasta/c d.txt\0 D e.md\0')).toEqual([
      { caminho: 'a.md', temVersaoNoIndice: false },
      { caminho: 'novo.md', temVersaoNoIndice: true },
      { caminho: 'pasta/c d.txt', temVersaoNoIndice: false },
      { caminho: 'e.md', temVersaoNoIndice: false },
    ])
  })
  caso('status -z: X preparado marca a versão do índice, D no índice não, conflito lança', () => {
    expect(
      lerStatus('MM a.md\0AM b.md\0M  c.md\0AD d.md\0T  e.md\0D  f.md\0RM g.md\0h.md\0')
    ).toEqual([
      { caminho: 'a.md', temVersaoNoIndice: true },
      { caminho: 'b.md', temVersaoNoIndice: true },
      { caminho: 'c.md', temVersaoNoIndice: true },
      { caminho: 'd.md', temVersaoNoIndice: true },
      { caminho: 'e.md', temVersaoNoIndice: true },
      { caminho: 'f.md', temVersaoNoIndice: false },
      { caminho: 'g.md', temVersaoNoIndice: true },
    ])
    for (const conflito of ['UU', 'AA', 'DU', 'UD']) {
      expect(() => lerStatus(`${conflito} x.md\0`)).toThrow('conflito de merge')
    }
  })
  caso('contarLinhas e o resumo', () => {
    expect([
      contarLinhas(''),
      contarLinhas('a'),
      contarLinhas('a\n'),
      contarLinhas('a\nb'),
    ]).toEqual([0, 1, 1, 2])
    expect(
      montarResumo({
        commits: 0,
        mensagens: 0,
        dosCommits: 0,
        daArvore: 0,
        doIndice: 0,
        linhas: 0,
        achados: [],
      })
    ).toBe(
      'commits: 0 · mensagens: 0 · arquivos: 0 (dos commits: 0 · da árvore: 0 · do índice: 0) · ' +
        'linhas: 0 · formatos: 12 · achados: 0'
    )
  })
  caso('buscar devolve a medida sem o trecho achado', () => {
    const medida = buscar(leitorFalso({ arvore: { 'a.txt': chave(MODELOS[1], 12) } }))
    expect(medida.achados).toEqual([
      {
        formato: 'chave secreta do Supabase',
        linha: 1,
        caracteres: 22,
        origem: 'árvore',
        arquivo: 'a.txt',
      },
    ])
  })
})

/*
 * process.stdout, e não console.log: o Vitest esconde o console.log, e o contador
 * precisa aparecer na saída de `npm test` (o mesmo de src/lib/utils/site-publicado.test.ts).
 */
afterAll(() => {
  process.stdout.write(`casos da busca de segredo: ${casos}
`)
})

// Roda por último no arquivo: a ordem dos testes de um arquivo é a de declaração.
it('a busca de segredo conferiu pelo menos um caso', () => {
  expect(casos).toBeGreaterThan(0)
})
