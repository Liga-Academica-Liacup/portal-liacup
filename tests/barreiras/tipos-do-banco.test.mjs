/*
 * @vitest-environment node
 *
 * O teste da conferência dos tipos do banco (change banco-acordado-e-tipos, D3 e D4,
 * tarefa 2.2).
 *
 * Confere as funções de scripts/verificar-tipos-do-banco/funcoes.mjs com respostas
 * SIMULADAS da ferramenta: nenhum caso faz rede, nenhum chama a CLI do Supabase, nenhum
 * lê o .env, e o projeto dos casos não existe. Cada causa de falha é vista com a
 * resposta simulada dela, e a comparação por conteúdo é vista divergente e verde (RP-12).
 *
 * DE ONDE VÊM AS RESPOSTAS SIMULADAS. As de acesso recusado e de falha de rede são as
 * mensagens REAIS da CLI 2.115.0, capturadas na máquina (relatório, dev-frontend,
 * "Passagem 2: tarefa 2.1", e qa-acessibilidade, "Passagem 2: tarefa 2.2"), nas duas
 * formas em que a CLI escreve: texto colorido na saída de erro (a de quem roda à mão e a
 * do CI) e uma linha de JSON na saída padrão (a de quando a CLI percebe um agente de IA).
 * A do PROJETO PAUSADO é o texto REAL da Q4 (a): as duas linhas da ferramenta no passo
 * "Tipos do banco conferem com o esquema" da execução 47963025309 do CI, coladas pelo
 * Gabriel em 15/12/2026 (relatório, "Portão 1", bloco "Q4 (a): o texto chegou"). Elas
 * vieram em texto, sem cor no log; a forma com cor e a forma de JSON são montadas com
 * esse texto, e o código do JSON (LegacyGenTypesUnexpectedStatusError) é o que a CLI deu
 * na recusa do token pelo serviço, que começa igual: não foi visto com o projeto pausado.
 *
 * TODO RESULTADO PASSA PELAS MESMAS CONFERÊNCIAS, dentro de registrar(): um título só,
 * o código de saída que é o dele (0 só no VERIFICADO), `linhas comparadas: 0` e uma linha
 * `causa:` em todo NAO VERIFICADO, e nenhuma linha com segredo falso, formato de JWT ou
 * sequência de cor. No fim, uma varredura confere de novo todos os resultados.
 *
 * UM CASO SÓ RODA PROCESSO: o do script de verdade, com um ambiente explícito de um
 * valor só, o endereço do projeto fora do formato, e a pasta temporária do sistema como
 * pasta de trabalho. Assim o script não lê o .env, não chama a CLI e não faz rede.
 *
 * NENHUM SEGREDO FALSO ESTÁ ESCRITO INTEIRO AQUI: cada um é montado na hora, com o
 * prefixo partido em pedaços, para a busca de segredo antes do envio não achar este
 * arquivo.
 *
 * ALÉM DA SPEC, mantido pela Q9 (a) do Gabriel, 15/12/2026: o grupo marcado assim confere dois
 * comportamentos que o código tem e a spec não pede: (a) a mensagem "Access token not
 * provided" reconhecida como acesso ausente, um trecho lido no binário da CLI, e não na
 * documentação nem capturado rodando; (b) os rótulos de OUTRA_CAUSA. Se o Gabriel mandar
 * tirar o código, o grupo sai junto com ele.
 *
 * ALÉM DA SPEC, mantido pela Q9 (a) do Gabriel, 15/12/2026 (Q7 (c), 15/12/2026): o corte de cada
 * linha da mensagem da ferramenta em 300 caracteres e a retirada dos caracteres de
 * controle, onde a spec pede a mensagem "literal". Cada um é conferido por um caso só,
 * marcado junto dele. O da retirada dos controles entrou em 16/12/2026 (change
 * autonomia-dos-agentes, tarefa 1.1), e foi visto falhar com a mensagem mostrada sem o
 * semControle. Se o Gabriel mandar tirar ou mudar o código, o caso marcado sai ou muda
 * junto com ele.
 */
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import {
  CAUSA,
  classificarCausa,
  compararPorConteudo,
  conferir,
  gravar,
  linhasDaFerramenta,
  mascarar,
  naoVerificado,
  normalizar,
  ONDE_LER,
  OUTRA_CAUSA,
  SAIDA,
  semEndereco,
  TETO_DE_LINHAS,
} from '../../scripts/verificar-tipos-do-banco/funcoes.mjs'

// ---------------------------------------------------------------------------------
// Contadores: o caso só conta depois de passar, e cada um conta no seu grupo.
// ---------------------------------------------------------------------------------

let casos = 0
let casosAlemDaSpec = 0
let casosDoPausadoComOTextoReal = 0
let grupoAtual = '(sem grupo)'
const casosPorGrupo = new Map()

const grupo = (nome, corpo) =>
  describe(nome, () => {
    const anterior = grupoAtual
    grupoAtual = nome
    casosPorGrupo.set(nome, casosPorGrupo.get(nome) ?? 0)
    corpo()
    grupoAtual = anterior
  })

const caso = (nome, corpo) => {
  const doGrupo = grupoAtual
  return it(nome, async () => {
    await corpo()
    casos++
    casosPorGrupo.set(doGrupo, (casosPorGrupo.get(doGrupo) ?? 0) + 1)
  })
}
const casoAlemDaSpec = (nome, corpo) =>
  caso(`[além da spec, aceito pelo Gabriel na Q9 (a), 15/12/2026] ${nome}`, async () => {
    await corpo()
    casosAlemDaSpec++
  })
const casoDoPausadoReal = (nome, corpo) =>
  caso(`[texto real da execução 47963025309] ${nome}`, async () => {
    await corpo()
    casosDoPausadoComOTextoReal++
  })

const junto = (...pedacos) => pedacos.join('')

// ---------------------------------------------------------------------------------
// O que o teste espera, escrito aqui, e não lido do módulo: se o módulo mudar um
// título ou um código, o teste fica vermelho.
// ---------------------------------------------------------------------------------

const TITULOS = {
  'NAO VERIFICADO': '=== NAO VERIFICADO — tipos do banco ===',
  DIVERGENTE: '=== DIVERGENTE — tipos do banco ===',
  VERIFICADO: '=== VERIFICADO — tipos do banco ===',
}
const CODIGO_DO_RESULTADO = { VERIFICADO: 0, DIVERGENTE: 1, 'NAO VERIFICADO': 1 }
const AS_QUATRO_CAUSAS = [
  'projeto pausado',
  'acesso recusado ou ausente',
  'falha de rede',
  'não reconhecida',
]
// Palavras que só a causa de acesso pode trazer na orientação (spec: "não cita a
// autenticação como causa").
const DE_AUTENTICACAO = /autentica|login|token/i

// Um projeto que não existe, no formato do identificador: 20 letras minúsculas e números.
const REF = 'abcdefghij0123456789'

// ---------------------------------------------------------------------------------
// As mensagens da ferramenta.
// ---------------------------------------------------------------------------------

const ESC = String.fromCharCode(27)
// A CLI pinta de vermelho a primeira linha do erro (visto cru na máquina, 15/12/2026).
const vermelho = (texto) => `${ESC}[31m${texto}${ESC}[39m`
const TENTE_DE_NOVO = 'Try rerunning the command with --debug to troubleshoot the error.'
// A forma de texto, na saída de erro: a primeira linha em cor, a dica, e a quebra final.
const emTexto = (primeira, comCor = true) =>
  `${comCor ? vermelho(primeira) : primeira}\n${TENTE_DE_NOVO}\n`
// A forma de JSON, na saída padrão, quando a CLI percebe um agente de IA.
const emJson = (codigo, mensagem) =>
  JSON.stringify({ _tag: 'Error', error: { code: codigo, message: mensagem } })

// O exemplo de formato que a própria CLI escreve na recusa do formato: não é valor.
const EXEMPLO_DO_FORMATO = junto('sb', 'p_', '0102', '...1920')

const FRASE_DO_BRIEFING = 'Project must be active and healthy'

const ACESSO_FORMATO = `Invalid access token format. Must be like \`${EXEMPLO_DO_FORMATO}\`.`
const ACESSO_SERVICO = 'failed to retrieve generated types: {"message":"Invalid access token"}'
// A recusa do token que só alcança o projeto de teste, medida em 20/12/2026 na forma JSON.
// O fim do endereço foi cortado na captura: a mensagem aqui para onde ela parou.
const ACESSO_SEM_ALCANCE =
  'failed to retrieve generated types: {"message":"Your account does not have the necessary ' +
  'privileges to access this endpoint. For more details, refer to our documentation ' +
  'https://supabase.com/docs/guides/platform/'
const REDE = 'failed to get typescript types: TransportError'
// A primeira linha da ferramenta na execução 47963025309, como veio (Q4 (a), 15/12/2026).
const PAUSADO =
  'failed to retrieve generated types: {"message":"Project must be active and healthy."}'
// O começo que a pausa e a recusa do token pelo serviço têm em comum.
const COMECO_COMUM = 'failed to retrieve generated types:'

// As mensagens REAIS (CLI 2.115.0), nas duas formas.
const REAIS = {
  pausado: [
    {
      forma: 'texto sem cor, as duas linhas como vieram do log do CI',
      mensagem: emTexto(PAUSADO, false),
      literal: PAUSADO,
    },
    { forma: 'texto com cor, na saída de erro', mensagem: emTexto(PAUSADO), literal: PAUSADO },
    {
      forma: 'JSON, LegacyGenTypesUnexpectedStatusError',
      mensagem: emJson('LegacyGenTypesUnexpectedStatusError', PAUSADO),
      literal: null,
    },
  ],
  acesso: [
    {
      forma: 'texto, token fora do formato, recusado pela CLI',
      mensagem: emTexto(ACESSO_FORMATO),
      literal: ACESSO_FORMATO,
    },
    {
      forma: 'JSON, token fora do formato, recusado pela CLI',
      mensagem: emJson('LegacyInvalidAccessTokenError', ACESSO_FORMATO),
      literal: null,
    },
    {
      forma: 'texto, token no formato, recusado pelo serviço',
      mensagem: emTexto(ACESSO_SERVICO),
      literal: ACESSO_SERVICO,
    },
    {
      forma: 'texto sem cor, token no formato, recusado pelo serviço',
      mensagem: emTexto(ACESSO_SERVICO, false),
      literal: ACESSO_SERVICO,
    },
    {
      forma: 'JSON, token no formato, recusado pelo serviço',
      mensagem: emJson('LegacyGenTypesUnexpectedStatusError', ACESSO_SERVICO),
      literal: null,
    },
    {
      forma: 'JSON, token válido que não alcança o projeto',
      mensagem: emJson('LegacyGenTypesUnexpectedStatusError', ACESSO_SEM_ALCANCE),
      literal: null,
    },
  ],
  rede: [
    { forma: 'texto, proxy em porta fechada', mensagem: emTexto(REDE), literal: REDE },
    {
      forma: 'JSON, proxy em porta fechada',
      mensagem: emJson('LegacyGenTypesNetworkError', REDE),
      literal: null,
    },
  ],
}
// A forma JSON se mostra inteira, numa linha só.
for (const lista of Object.values(REAIS)) {
  for (const resposta of lista) resposta.literal ??= resposta.mensagem
}

// ---------------------------------------------------------------------------------
// Os segredos falsos, montados na hora.
// ---------------------------------------------------------------------------------

const HEX40 = 'a1b2c3d4e5'.repeat(4)
const TOKEN_FALSO = junto('sb', 'p_', HEX40)
const TOKEN_OAUTH_FALSO = junto('sb', 'p_', 'oau', 'th_', HEX40)
const JWT_FALSO = junto(
  'ey',
  'Jh',
  'bGci',
  'T'.repeat(28),
  '.',
  'ey',
  'Jp',
  'c3Mi',
  'U'.repeat(60),
  '.',
  'V'.repeat(43)
)
const CHAVE_SECRETA_FALSA = junto('sb', '_sec', 'ret_', 'S'.repeat(32))
const CONEXAO_FALSA = junto(
  'post',
  'gres',
  '://',
  `postgres.${REF}:`,
  'senha-falsa-de-teste',
  '@aws-0-sa-east-1.pooler.supabase.com:6543/postgres'
)
const SEGREDOS_FALSOS = [
  TOKEN_FALSO,
  TOKEN_OAUTH_FALSO,
  JWT_FALSO,
  CHAVE_SECRETA_FALSA,
  CONEXAO_FALSA,
]
const COM_CARA_DE_JWT = new RegExp(junto('ey', 'J', '[A-Za-z0-9_-]{10,}'))
const marcaDe = (segredo) => `[MASCARADO · ${segredo.length} caracteres]`

// O segredo inteiro e a segunda metade dele: nenhum dos dois pode aparecer.
const trechosDe = (segredo) => [segredo, segredo.slice(Math.floor(segredo.length / 2))]

// ---------------------------------------------------------------------------------
// Os tipos sintéticos, na forma do arquivo que a CLI gera (13 tabelas, como em 14/12).
// ---------------------------------------------------------------------------------

const TABELAS = [
  'conteudos_educativos',
  'controle_de_origem',
  'docentes',
  'eventos',
  'faq',
  'galeria_albuns',
  'galeria_fotos',
  'leituras',
  'ligantes',
  'materiais',
  'mensagens',
  'noticias',
  'projetos',
]
const COLUNAS = [
  ['alterado_em', 'string'],
  ['arquivado', 'boolean'],
  ['autor_id', 'string | null'],
  ['criado_em', 'string'],
  ['descricao', 'string | null'],
  ['formato', 'string | null'],
  ['id', 'string'],
  ['link', 'string | null'],
  ['ordem', 'number'],
  ['publicado', 'boolean'],
  ['resumo', 'string | null'],
  ['slug', 'string'],
  ['titulo', 'string'],
  ['url_da_capa', 'string | null'],
  ['visivel_ate', 'string | null'],
]
const LINHA_COMPUTED = '        ComputedFields: never'

/*
 * Devolve as linhas de um arquivo de tipos na forma do gerado pela CLI. `computedFields`
 * põe a linha nova de 14/12 depois do Row de cada tabela; `colunaExtra` acrescenta uma
 * coluna, em ordem alfabética, no Row, no Insert e no Update de uma tabela.
 */
function linhasDosTipos({ versao = '14.15', computedFields = false, colunaExtra = null } = {}) {
  const linhas = [
    'export type Json =',
    '  | string',
    '  | number',
    '  | boolean',
    '  | null',
    '  | { [key: string]: Json | undefined }',
    '  | Json[]',
    '',
    'export type Database = {',
    '  // Allows to automatically instantiate createClient with right options',
    "  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)",
    '  __InternalSupabase: {',
    `    PostgrestVersion: "${versao}"`,
    '  }',
    '  public: {',
    '    Tables: {',
  ]
  TABELAS.forEach((tabela, indice) => {
    let colunas = COLUNAS.slice(0, 9 + (indice % 7))
    if (colunaExtra?.tabela === tabela) {
      colunas = [...colunas, [colunaExtra.nome, colunaExtra.tipo]].sort(([a], [b]) =>
        a.localeCompare(b)
      )
    }
    const bloco = (titulo, opcional) => [
      `        ${titulo}: {`,
      ...colunas.map(
        ([nome, tipo]) => `          ${nome}${opcional && nome !== 'titulo' ? '?' : ''}: ${tipo}`
      ),
      '        }',
    ]
    linhas.push(`      ${tabela}: {`, ...bloco('Row', false))
    if (computedFields) linhas.push(LINHA_COMPUTED)
    linhas.push(...bloco('Insert', true), ...bloco('Update', true))
    linhas.push('        Relationships: []', '      }')
  })
  linhas.push(
    '    }',
    '    Views: {',
    '      [_ in never]: never',
    '    }',
    '    Functions: {',
    '      [_ in never]: never',
    '    }',
    '    Enums: {',
    '      [_ in never]: never',
    '    }',
    '    CompositeTypes: {',
    '      [_ in never]: never',
    '    }',
    '  }',
    '}'
  )
  return linhas
}
const comoTexto = (linhas, fim = '\n') => `${linhas.join(fim)}${fim}`

// ---------------------------------------------------------------------------------
// As conferências de todo resultado.
// ---------------------------------------------------------------------------------

const todosOsResultados = []

function conferirLinhas(linhas) {
  for (const linha of linhas) {
    expect(typeof linha).toBe('string')
    expect(linha).not.toContain(ESC)
    expect(linha).not.toMatch(COM_CARA_DE_JWT)
    for (const segredo of SEGREDOS_FALSOS) {
      for (const trecho of trechosDe(segredo)) expect(linha).not.toContain(trecho)
    }
  }
}

function registrar(resultado, rotulo) {
  const { saida, erro } = resultado
  expect(Object.keys(TITULOS)).toContain(resultado.resultado)
  expect(resultado.codigo).toBe(CODIGO_DO_RESULTADO[resultado.resultado])
  const todas = [...saida, ...erro]
  const titulos = todas.filter((linha) => Object.values(TITULOS).includes(linha))
  expect(titulos).toEqual([TITULOS[resultado.resultado]])
  conferirLinhas(todas)

  if (resultado.resultado === 'NAO VERIFICADO') {
    expect([resultado.comparadas, resultado.soNoBanco, resultado.soNoVersionado]).toEqual([0, 0, 0])
    expect(saida).toEqual([])
    expect(erro).toContain('  linhas comparadas: 0')
    expect(erro.filter((linha) => linha.startsWith('  causa: '))).toEqual([
      `  causa: ${resultado.causa}`,
    ])
    expect(erro).toContain('  Nada foi comparado, então NADA foi provado sobre os tipos.')
  } else {
    expect(resultado.causa).toBeNull()
    expect(resultado.comparadas).toBeGreaterThan(0)
    expect(saida).toContain(`  linhas comparadas: ${resultado.comparadas}`)
    expect(todas.some((linha) => linha.startsWith('  causa:'))).toBe(false)
  }
  if (resultado.resultado === 'DIVERGENTE') {
    expect(resultado.soNoBanco + resultado.soNoVersionado).toBeGreaterThan(0)
    expect(erro).toContain(`  só o banco tem:      ${resultado.soNoBanco} linha(s)`)
    expect(erro).toContain(`  só o versionado tem: ${resultado.soNoVersionado} linha(s)`)
  }
  if (resultado.resultado === 'VERIFICADO') {
    expect([resultado.soNoBanco, resultado.soNoVersionado]).toEqual([0, 0])
    expect(erro).toEqual([])
  }
  todosOsResultados.push({ rotulo, resultado })
  return resultado
}

// A conferência de uma regeração que falhou, com o arquivo versionado de 14/12.
const VERSIONADO = comoTexto(linhasDosTipos({ versao: '14.18', computedFields: true }))
const falhou = (mensagem, rotulo) =>
  registrar(
    conferir({ ref: REF, regeracao: { falhou: true, texto: mensagem }, versionado: VERSIONADO }),
    rotulo
  )
const regerou = (regerado, versionado, rotulo, teto) =>
  registrar(
    conferir({
      ref: REF,
      regeracao: { falhou: false, texto: regerado },
      versionado,
      ...(teto === undefined ? {} : { teto }),
    }),
    rotulo
  )

// As linhas do "O que fazer" em diante: a orientação que a saída dá.
const orientacao = (resultado) => {
  const inicio = resultado.erro.indexOf(
    '  Nada foi comparado, então NADA foi provado sobre os tipos.'
  )
  expect(inicio).toBeGreaterThan(-1)
  return resultado.erro.slice(inicio)
}
// Só a orientação de acesso diz isto: o grupo dela exige o trecho, e o do projeto pausado o
// proíbe. É o que acusa as duas orientações trocadas.
const SO_NO_ACESSO = 'só alcança o projeto de teste'
// As linhas da mensagem da ferramenta, como aparecem: com 4 espaços na frente.
const mostrada = (linha) => `    ${linha}`

// =================================================================================

grupo('projeto pausado', () => {
  for (const { forma, mensagem, literal } of REAIS.pausado) {
    casoDoPausadoReal(`mensagem real (${forma}): NAO VERIFICADO, projeto pausado`, () => {
      const r = falhou(mensagem, `pausado, ${forma}`)
      expect(r.resultado).toBe('NAO VERIFICADO')
      expect(r.causa).toBe('projeto pausado')
      expect(r.causa).not.toBe('acesso recusado ou ausente')
      expect(r.codigo).toBe(1)
      // A mensagem literal, como veio: nada nela tem formato de segredo.
      expect(mascarar(literal)).toBe(literal)
      expect(r.erro).toContain(mostrada(literal))
      // Em nenhum lugar da saída a orientação de acesso, que é a do erro antigo.
      expect(r.erro.join('\n')).not.toContain(SO_NO_ACESSO)
    })
  }
  casoDoPausadoReal(
    'as duas linhas da ferramenta saem as duas, em ordem, e sem cor, como vieram do CI',
    () => {
      expect(linhasDaFerramenta(emTexto(PAUSADO))).toEqual([PAUSADO, TENTE_DE_NOVO])
      const r = falhou(emTexto(PAUSADO), 'pausado, as duas linhas')
      const primeira = r.erro.indexOf(mostrada(PAUSADO))
      expect(primeira).toBeGreaterThan(-1)
      expect(r.erro[primeira + 1]).toBe(mostrada(TENTE_DE_NOVO))
    }
  )
  casoDoPausadoReal(
    'começa igual à recusa do token pelo serviço, e mesmo assim NÃO sai como acesso',
    () => {
      expect(PAUSADO.startsWith(COMECO_COMUM)).toBe(true)
      expect(ACESSO_SERVICO.startsWith(COMECO_COMUM)).toBe(true)
      for (const { mensagem } of REAIS.pausado) {
        expect(classificarCausa(mensagem)).toBe('projeto pausado')
        expect(classificarCausa(mensagem)).not.toBe('acesso recusado ou ausente')
      }
      // O começo comum, sozinho, não é de causa nenhuma: rótulo pior, nunca errado.
      expect(classificarCausa(`${COMECO_COMUM} {"message":"x"}`)).toBe('não reconhecida')
    }
  )
  casoDoPausadoReal(
    'manda retomar o projeto no painel, aponta o passo a passo, e não manda refazer o login',
    () => {
      for (const { forma, mensagem } of REAIS.pausado) {
        const r = falhou(mensagem, `pausado, orientação, ${forma}`)
        const texto = orientacao(r).join('\n')
        expect(texto).toMatch(/Retome-o no painel do Supabase/)
        expect(texto).toContain(ONDE_LER)
        expect(texto).toContain('Quando o site fica esquisito num domingo')
        expect(texto).toContain('Não refaça o login')
        expect(texto).not.toContain(SO_NO_ACESSO)
        expect(texto).not.toContain('SUPABASE_ACCESS_TOKEN')
        expect(texto).not.toMatch(/autentica/i)
      }
    }
  )
  casoDoPausadoReal(
    'junto com a recusa do token: vence o projeto pausado, que vem antes na ordem do D3',
    () => {
      for (const ordem of [
        `${emTexto(ACESSO_SERVICO)}${emTexto(PAUSADO)}`,
        `${emTexto(PAUSADO)}${emTexto(ACESSO_SERVICO)}`,
        `${emTexto(ACESSO_SEM_ALCANCE)}${emTexto(PAUSADO)}`,
      ]) {
        expect(falhou(ordem, 'pausado e acesso').causa).toBe('projeto pausado')
      }
    }
  )
  caso('a frase do briefing sozinha, sem o resto da mensagem: também projeto pausado', () => {
    expect(falhou(FRASE_DO_BRIEFING, 'pausado, só a frase').causa).toBe('projeto pausado')
  })
})

grupo('acesso recusado', () => {
  for (const { forma, mensagem, literal } of REAIS.acesso) {
    caso(`mensagem real (${forma}): NAO VERIFICADO, acesso recusado ou ausente`, () => {
      const r = falhou(mensagem, `acesso, ${forma}`)
      expect(r.resultado).toBe('NAO VERIFICADO')
      expect(r.causa).toBe('acesso recusado ou ausente')
      expect(r.codigo).toBe(1)
      // O exemplo de formato da CLI tem cara de token: sai mascarado.
      expect(r.erro).toContain(mostrada(mascarar(literal)))
    })
  }
  caso('diz que a recusa é esperada na máquina dos agentes, e onde mora o segredo, no CI', () => {
    const r = falhou(REAIS.acesso[2].mensagem, 'acesso, orientação')
    const texto = orientacao(r).join('\n')
    // O `supabase login` entra com a conta inteira, e a máquina dos agentes não a tem.
    expect(texto).not.toContain('supabase login')
    expect(texto).toContain(SO_NO_ACESSO)
    expect(texto).toContain('a recusa é o esperado')
    expect(texto).toContain('README.md, seção "O token da CLI do Supabase"')
    expect(texto).toContain('No CI: confira o segredo SUPABASE_ACCESS_TOKEN')
    expect(texto).toContain('segredos-da-main')
    expect(texto).not.toMatch(/painel/)
  })
  caso('a seção do README que a orientação aponta existe', () => {
    const readme = readFileSync(new URL('../../README.md', import.meta.url), 'utf8')
    expect(readme).toMatch(/^### O token da CLI do Supabase$/m)
  })
  caso('as linhas do npm em volta não aparecem e não escondem a causa', () => {
    const mensagem = [
      'npm warn Unknown env config "exemplo".',
      REAIS.acesso[2].mensagem,
      'npm notice New minor version of npm available!',
    ].join('\n')
    const r = falhou(mensagem, 'acesso, com linhas do npm')
    expect(r.causa).toBe('acesso recusado ou ausente')
    expect(r.erro.some((linha) => /^\s*npm (warn|notice)/.test(linha))).toBe(false)
    expect(r.erro).toContain(mostrada(ACESSO_SERVICO))
  })
})

grupo('falha de rede', () => {
  for (const { forma, mensagem, literal } of REAIS.rede) {
    caso(`mensagem real (${forma}): NAO VERIFICADO, falha de rede`, () => {
      const r = falhou(mensagem, `rede, ${forma}`)
      expect(r.resultado).toBe('NAO VERIFICADO')
      expect(r.causa).toBe('falha de rede')
      expect(r.codigo).toBe(1)
      expect(r.erro).toContain(mostrada(literal))
    })
  }
  caso('não cita a autenticação como causa, nem o login nem o token', () => {
    for (const { mensagem } of REAIS.rede) {
      const r = falhou(mensagem, 'rede, sem autenticação')
      for (const linha of r.erro) expect(linha).not.toMatch(DE_AUTENTICACAO)
      expect(orientacao(r).join('\n')).toMatch(/não alcançou o serviço do Supabase/)
    }
  })
})

grupo('não reconhecida', () => {
  const QUALQUER = [
    // Sem nenhuma palavra de autenticação, nem na mensagem.
    'failed to retrieve generated types: {"message":"Internal Server Error"}',
    // Com "token" na mensagem, mas sem ser de acesso: rótulo pior, nunca errado.
    'SyntaxError: Unexpected token < in JSON at position 0',
    // Parece rede, mas não é trecho que a CLI escreveu nas capturas: não reconhecida.
    'connect ECONNREFUSED 127.0.0.1:443',
    // Falta de permissão dentro do banco não é recusa da conta.
    'failed to retrieve generated types: {"message":"permission denied for schema public"}',
  ]
  caso('uma mensagem qualquer: NAO VERIFICADO, não reconhecida, com a mensagem literal', () => {
    for (const mensagem of QUALQUER) {
      const r = falhou(emTexto(mensagem), `não reconhecida: ${mensagem}`)
      expect(r.resultado).toBe('NAO VERIFICADO')
      expect(r.causa).toBe('não reconhecida')
      expect(r.codigo).toBe(1)
      expect(r.erro).toContain(mostrada(mensagem))
      expect(r.erro).toContain(mostrada(TENTE_DE_NOVO))
    }
  })
  caso('a orientação não traz as palavras autenticação, login nem token', () => {
    for (const mensagem of QUALQUER) {
      const r = falhou(mensagem, `não reconhecida, orientação: ${mensagem}`)
      const linhas = orientacao(r)
      for (const linha of linhas) expect(linha).not.toMatch(DE_AUTENTICACAO)
      expect(linhas.join('\n')).toMatch(/não reconheceu a causa/)
    }
    // E, com a mensagem sem nenhuma dessas palavras, a saída inteira também não traz.
    const r = falhou(QUALQUER[0], 'não reconhecida, saída inteira')
    for (const linha of r.erro) expect(linha).not.toMatch(DE_AUTENTICACAO)
  })
  caso('a ferramenta falhou sem escrever nada: não reconhecida, e a saída diz isso', () => {
    for (const vazia of ['', '\n\n', `${ESC}[31m${ESC}[39m\n`]) {
      const r = falhou(vazia, 'não reconhecida, mensagem vazia')
      expect(r.causa).toBe('não reconhecida')
      expect(r.erro).toContain(mostrada('(a ferramenta não escreveu nenhuma mensagem)'))
    }
  })
  caso('as quatro causas são as da spec, e cada uma tem a sua resposta simulada', () => {
    expect(Object.values(CAUSA).sort()).toEqual([...AS_QUATRO_CAUSAS].sort())
    const vistas = new Set(
      todosOsResultados
        .map(({ resultado }) => resultado.causa)
        .filter((causa) => AS_QUATRO_CAUSAS.includes(causa))
    )
    expect([...vistas].sort()).toEqual([...AS_QUATRO_CAUSAS].sort())
  })
})

grupo('a mensagem literal e mascarada', () => {
  caso('token, token com oauth_, JWT, chave secreta e cadeia de conexão saem como a marca', () => {
    const mensagem = [
      vermelho(`${ACESSO_SERVICO} usando ${TOKEN_FALSO} de teste`),
      `token novo: ${TOKEN_OAUTH_FALSO} fim`,
      `chave: ${JWT_FALSO} fim`,
      `secreta: ${CHAVE_SECRETA_FALSA} fim`,
      `conexão: ${CONEXAO_FALSA} fim`,
      TENTE_DE_NOVO,
    ].join('\n')
    const r = falhou(mensagem, 'mascaramento')
    expect(r.causa).toBe('acesso recusado ou ausente')
    // registrar() já conferiu que nenhum segredo, nem a metade dele, aparece.
    expect(r.erro).toContain(mostrada(`${ACESSO_SERVICO} usando ${marcaDe(TOKEN_FALSO)} de teste`))
    expect(r.erro).toContain(mostrada(`token novo: ${marcaDe(TOKEN_OAUTH_FALSO)} fim`))
    expect(r.erro).toContain(mostrada(`chave: ${marcaDe(JWT_FALSO)} fim`))
    expect(r.erro).toContain(mostrada(`secreta: ${marcaDe(CHAVE_SECRETA_FALSA)} fim`))
    expect(r.erro).toContain(mostrada(`conexão: ${marcaDe(CONEXAO_FALSA)} fim`))
    expect(r.erro.join('\n')).not.toContain('senha-falsa-de-teste')
  })
  caso('o segredo dentro da forma de JSON também sai como a marca', () => {
    const json = emJson('LegacyGenTypesUnexpectedStatusError', `${ACESSO_SERVICO} ${JWT_FALSO}`)
    const r = falhou(json, 'mascaramento em JSON')
    expect(r.erro.join('\n')).toContain(marcaDe(JWT_FALSO))
  })
  caso('mascarar() troca cada formato pela marca, com o número de caracteres', () => {
    for (const segredo of SEGREDOS_FALSOS) {
      expect(mascarar(`antes ${segredo} depois`)).toBe(`antes ${marcaDe(segredo)} depois`)
    }
    expect(mascarar('nada com formato de segredo aqui')).toBe('nada com formato de segredo aqui')
  })
  caso('a mensagem sai sem as sequências de cor, letra por letra no resto', () => {
    const linhas = linhasDaFerramenta(REAIS.acesso[0].mensagem)
    expect(linhas).toEqual([mascarar(ACESSO_FORMATO), TENTE_DE_NOVO])
    expect(linhas.join('\n')).toContain(marcaDe(junto('sb', 'p_', '0102')))
  })
  caso('mostra até 12 linhas, diz quantas ficaram de fora, e acha a causa depois delas', () => {
    const linhas = Array.from({ length: 19 }, (_, i) => `linha ${i + 1} da ferramenta`)
    const r = falhou([...linhas, REDE].join('\n'), 'mensagem longa')
    expect(r.causa).toBe('falha de rede')
    const daFerramenta = r.erro.filter((linha) => /^ {4}linha \d+ da ferramenta$/.test(linha))
    expect(daFerramenta).toHaveLength(12)
    expect(r.erro).toContain('    (e mais 8 linha(s), não mostradas)')
    expect(r.erro).not.toContain(mostrada(REDE))
  })
  // ALÉM DA SPEC, mantido pela Q9 (a) do Gabriel, 15/12/2026 (Q7 (c)): o corte em 300 caracteres
  // (LARGURA_DA_MENSAGEM), onde a spec pede a mensagem "literal". Se o Gabriel mandar
  // tirar o corte, este caso sai junto com o código; se mandar mudar, muda junto.
  caso('uma linha muito longa da ferramenta sai cortada em 300 caracteres', () => {
    const r = falhou(`${'x'.repeat(1000)}\n${REDE}`, 'linha longa')
    expect(r.erro).toContain(mostrada('x'.repeat(300)))
    expect(Math.max(...r.erro.map((linha) => linha.length))).toBeLessThanOrEqual(304)
  })
  // ALÉM DA SPEC, mantido pela Q9 (a) do Gabriel, 15/12/2026 (Q7 (c)): a retirada dos
  // caracteres de controle (semControle), onde a spec pede a mensagem "literal". Caso
  // pedido pela Q9 (a). Se o Gabriel mandar tirar a retirada, este caso sai junto com o
  // código; se mandar mudar, muda junto.
  caso('os caracteres de controle saem da mensagem da ferramenta, e a tabulação fica', () => {
    const c = (codigo) => String.fromCharCode(codigo)
    // NUL, BEL, retrocesso, tabulação vertical, avanço de página, ESC sem cor e DEL, no
    // meio da linha: as pontas a linha já perde no trim de linhasDaFerramenta.
    const suja = `antes${c(0)}um${c(7)}dois${c(8)}tres${c(11)}quatro${c(12)}cinco${ESC}seis${c(127)}fim\tcom tab`
    const r = falhou(`${suja}\n${REDE}`, 'caracteres de controle')
    expect(r.causa).toBe('falha de rede')
    expect(r.erro).toContain(mostrada('antesumdoistresquatrocincoseisfim\tcom tab'))
    // Nenhuma linha da saída traz caractere de controle, fora a tabulação.
    const controles = r.erro.flatMap((linha) =>
      Array.from(linha)
        .map((letra) => letra.codePointAt(0))
        .filter((codigo) => codigo !== 9 && (codigo < 32 || codigo === 127))
    )
    expect(controles).toEqual([])
  })
})

grupo('tipos vazios', () => {
  caso(
    'a ferramenta sem erro e sem tipos: NAO VERIFICADO, 0 linhas comparadas, nunca VERIFICADO',
    () => {
      for (const vazio of ['', '\n', '  \r\n  \n', '\r\n\r\n']) {
        const r = regerou(vazio, VERSIONADO, 'tipos vazios')
        expect(r.resultado).toBe('NAO VERIFICADO')
        expect(r.comparadas).toBe(0)
        expect(r.codigo).toBe(1)
        expect(r.erro).not.toContain(TITULOS.VERIFICADO)
      }
    }
  )
  caso('vazio contra versionado vazio: "nada com nada" não dá verde', () => {
    for (const versionado of ['', '\n']) {
      const r = regerou('', versionado, 'vazio contra vazio')
      expect(r.resultado).toBe('NAO VERIFICADO')
      expect(r.comparadas).toBe(0)
    }
  })
})

grupo('a comparação por conteúdo', () => {
  // 700 linhas na forma do arquivo de tipos, com muitas linhas repetidas.
  const base = linhasDosTipos()
  const SETECENTAS = Array.from({ length: 700 }, (_, i) => base[i % base.length])
  const posicional = (a, b) =>
    Array.from({ length: Math.max(a.length, b.length) }).filter((_, i) => a[i] !== b[i]).length

  caso('uma linha nova no meio de 700: DIVERGENTE, 1 só no banco, 0 só no versionado', () => {
    const NOVA = '          coluna_no_meio: string | null'
    const regerado = [...SETECENTAS.slice(0, 350), NOVA, ...SETECENTAS.slice(350)]
    expect(SETECENTAS).toHaveLength(700)
    // A comparação por posição contaria as que desceram: o caso distingue as duas.
    expect(posicional(regerado, SETECENTAS)).toBeGreaterThan(100)
    const r = regerou(comoTexto(regerado), comoTexto(SETECENTAS), '1 no meio de 700')
    expect(r.resultado).toBe('DIVERGENTE')
    expect(r.codigo).toBe(1)
    expect([r.soNoBanco, r.soNoVersionado]).toEqual([1, 0])
    expect(r.comparadas).toBe(701)
    expect(r.erro).toContain('    linha 351: coluna_no_meio: string | null')
    expect(r.erro).toContain('  Só o versionado tem: nenhuma linha.')
  })
  caso('as linhas que só desceram não contam, mesmo quando a nova repete uma que já existe', () => {
    const regerado = [...SETECENTAS.slice(0, 350), '        }', ...SETECENTAS.slice(350)]
    const r = regerou(comoTexto(regerado), comoTexto(SETECENTAS), 'repetida no meio de 700')
    expect([r.soNoBanco, r.soNoVersionado]).toEqual([1, 0])
    const medida = compararPorConteudo(comoTexto(regerado), comoTexto(SETECENTAS))
    expect(medida.soNoBanco.map(({ texto }) => texto)).toEqual(['        }'])
  })
  caso('uma linha a mais só no versionado: 0 só no banco, 1 só no versionado', () => {
    const versionado = [...SETECENTAS.slice(0, 346), '// linha plantada', ...SETECENTAS.slice(346)]
    const r = regerou(comoTexto(SETECENTAS), comoTexto(versionado), 'plantada no versionado')
    expect(r.resultado).toBe('DIVERGENTE')
    expect([r.soNoBanco, r.soNoVersionado]).toEqual([0, 1])
    expect(r.erro).toContain('    linha 347: // linha plantada')
  })
  caso('o caso medido em 14/12: 14 só no banco e 1 só no versionado, e são essas linhas', () => {
    const regerado = linhasDosTipos({ versao: '14.18', computedFields: true })
    const versionado = linhasDosTipos({ versao: '14.15' })
    const r = regerou(comoTexto(regerado), comoTexto(versionado), 'caso de 14/12')
    expect(r.resultado).toBe('DIVERGENTE')
    expect([r.soNoBanco, r.soNoVersionado]).toEqual([14, 1])
    expect(r.comparadas).toBe(regerado.length)

    const medida = compararPorConteudo(comoTexto(regerado), comoTexto(versionado))
    const posicoesDoComputed = regerado
      .map((linha, i) => (linha === LINHA_COMPUTED ? i + 1 : null))
      .filter((n) => n !== null)
    expect(posicoesDoComputed).toHaveLength(13)
    expect(medida.soNoBanco).toEqual([
      { numero: 13, texto: '    PostgrestVersion: "14.18"' },
      ...posicoesDoComputed.map((numero) => ({ numero, texto: LINHA_COMPUTED })),
    ])
    expect(medida.soNoVersionado).toEqual([{ numero: 13, texto: '    PostgrestVersion: "14.15"' }])
    // A saída mostra as 5 primeiras do banco e a do versionado: nenhuma é de coluna.
    expect(r.erro).toContain('    linha 13: PostgrestVersion: "14.18"')
    for (const numero of posicoesDoComputed.slice(0, 4)) {
      expect(r.erro).toContain(`    linha ${numero}: ComputedFields: never`)
    }
    expect(r.erro).toContain('    linha 13: PostgrestVersion: "14.15"')
    const mostradas = r.erro.filter((linha) => /^ {4}linha \d+: /.test(linha))
    expect(mostradas).toHaveLength(6)
    expect(r.erro.some((linha) => linha.includes('5 de 14'))).toBe(true)
    expect(r.erro.some((linha) => linha.includes('1 de 1'))).toBe(true)
  })
  caso('uma coluna nova no banco aparece entre as linhas que só o banco tem', () => {
    const colunaExtra = { tabela: 'faq', nome: 'nova_coluna', tipo: 'string | null' }
    const regerado = linhasDosTipos({ colunaExtra })
    const versionado = linhasDosTipos()
    const r = regerou(comoTexto(regerado), comoTexto(versionado), 'coluna nova')
    expect(r.resultado).toBe('DIVERGENTE')
    // No Row, no Insert e no Update da tabela.
    expect([r.soNoBanco, r.soNoVersionado]).toEqual([3, 0])
    const doBanco = r.erro.slice(
      r.erro.findIndex((linha) => linha.startsWith('  Só o banco tem (')),
      r.erro.findIndex((linha) => linha.startsWith('  Só o versionado tem'))
    )
    expect(
      doBanco.some((linha) => /^ {4}linha \d+: nova_coluna: string \| null$/.test(linha))
    ).toBe(true)
    expect(doBanco.filter((linha) => /nova_coluna\?: string \| null$/.test(linha))).toHaveLength(2)
  })
  caso('só o fim de linha diferente (CRLF contra LF): VERIFICADO, com o número de linhas', () => {
    const linhas = linhasDosTipos({ versao: '14.18', computedFields: true })
    const n = linhas.length
    for (const [regerado, versionado, rotulo] of [
      [comoTexto(linhas, '\n'), comoTexto(linhas, '\r\n'), 'LF contra CRLF'],
      [comoTexto(linhas, '\r\n'), comoTexto(linhas, '\n'), 'CRLF contra LF'],
      [linhas.join('\n'), comoTexto(linhas, '\r\n'), 'sem a quebra final contra CRLF'],
    ]) {
      const r = regerou(regerado, versionado, rotulo)
      expect(r.resultado).toBe('VERIFICADO')
      expect(r.codigo).toBe(0)
      expect(r.comparadas).toBe(n)
      expect(r.saida).toContain(
        `  ${n} linha(s) conferidas, identicas ao esquema do projeto ${REF}.`
      )
    }
    expect(normalizar('a\r\nb\r\n')).toBe('a\nb')
  })
  caso('acima do teto: NAO VERIFICADO, nunca VERIFICADO, mesmo com os dois lados iguais', () => {
    expect(TETO_DE_LINHAS).toBe(5000)
    const linhas = (n) => comoTexto(Array.from({ length: n }, (_, i) => `linha ${i}`))
    // No teto, os dois lados iguais: verde.
    const noTeto = regerou(linhas(5000), linhas(5000), 'no teto, iguais')
    expect([noTeto.resultado, noTeto.comparadas]).toEqual(['VERIFICADO', 5000])
    // Uma acima, os dois lados iguais: não verificado.
    for (const [regerado, versionado, rotulo] of [
      [linhas(5001), linhas(5001), 'acima do teto, iguais'],
      [linhas(5001), linhas(10), 'só o regerado acima'],
      [linhas(10), linhas(5001), 'só o versionado acima'],
    ]) {
      const r = regerou(regerado, versionado, rotulo)
      expect(r.resultado).toBe('NAO VERIFICADO')
      expect(r.comparadas).toBe(0)
      expect(r.codigo).toBe(1)
    }
    // O teto é por lado, e vale o que a conferência recebe.
    const pequeno = regerou(linhas(11), linhas(11), 'teto 10, iguais', 10)
    expect(pequeno.resultado).toBe('NAO VERIFICADO')
    const medida = compararPorConteudo(linhas(11), linhas(12), 10)
    expect([
      medida.acimaDoTeto,
      medida.comparadas,
      medida.soNoBanco,
      medida.soNoVersionado,
    ]).toEqual([true, 0, [], []])
  })
})

grupo('os códigos de saída', () => {
  caso('0 só no VERIFICADO, 1 no DIVERGENTE e no NAO VERIFICADO', () => {
    expect(SAIDA).toEqual({ VERIFICADO: 0, DIVERGENTE: 1, NAO_VERIFICADO: 1 })
    const texto = comoTexto(linhasDosTipos())
    const verde = regerou(texto, texto, 'códigos: verificado')
    const divergente = regerou(`${texto}// a mais\n`, texto, 'códigos: divergente')
    const naoVerificado = falhou(REDE, 'códigos: não verificado')
    expect([verde.codigo, divergente.codigo, naoVerificado.codigo]).toEqual([0, 1, 1])
    expect([verde.resultado, divergente.resultado, naoVerificado.resultado]).toEqual([
      'VERIFICADO',
      'DIVERGENTE',
      'NAO VERIFICADO',
    ])
  })
})

// `banco:tipos`, desde a papeis-da-diretoria-no-banco-2: só grava o que foi regerado.
grupo('a gravação dos tipos', () => {
  const TIPOS = 'export type Json = string\nexport type Database = {}\n'
  const tentar = (regeracao) => {
    const gravados = []
    const r = gravar({ ref: REF, regeracao, escrever: (texto) => gravados.push(texto) })
    conferirLinhas([...r.saida, ...r.erro])
    return { r, gravados }
  }
  caso('regerou: grava o texto inteiro, código 0', () => {
    const { r, gravados } = tentar({ falhou: false, texto: TIPOS })
    expect([r.codigo, gravados]).toEqual([0, [TIPOS]])
    expect(r.saida.join()).toContain('2 linha(s) gravadas')
  })
  caso('falhou, veio vazio ou veio outra coisa: não grava, código 1', () => {
    for (const regeracao of [
      { falhou: true, texto: 'TransportError' },
      { falhou: false, texto: '' },
      { falhou: false, texto: '{"_tag":"Error"}' },
    ]) {
      const { r, gravados } = tentar(regeracao)
      expect([r.codigo, gravados]).toEqual([1, []])
      expect(r.erro.join('\n')).toContain('não foi alterado')
    }
  })
  caso('o comando do package.json grava de produção, e não do projeto ligado', () => {
    const { scripts } = JSON.parse(
      readFileSync(new URL('../../package.json', import.meta.url), 'utf8')
    )
    expect(scripts['banco:tipos']).toBe('node scripts/verificar-tipos-do-banco.mjs --gravar')
    expect(scripts['banco:tipos:check']).toBe('node scripts/verificar-tipos-do-banco.mjs')
    expect(Object.values(scripts).join('\n')).not.toContain('--linked')
    const script = readFileSync(
      new URL('../../scripts/verificar-tipos-do-banco.mjs', import.meta.url),
      'utf8'
    )
    expect(script).toContain('regerar(IDENTIFICADOR_DE_PRODUCAO)')
  })
})

grupo('o script de verdade, rodado como processo', () => {
  const SCRIPT = fileURLToPath(
    new URL('../../scripts/verificar-tipos-do-banco.mjs', import.meta.url)
  )
  caso('com o endereço fora do formato: código 1, NAO VERIFICADO, sem chamar a ferramenta', () => {
    const processo = spawnSync(process.execPath, [SCRIPT], {
      // Um valor só, e fora do formato: o script não lê o .env, não chama a CLI.
      env: { NEXT_PUBLIC_SUPABASE_URL: 'http://endereco-fora-do-formato.invalid' },
      cwd: tmpdir(),
      encoding: 'utf8',
      timeout: 30_000,
    })
    expect(processo.status).toBe(1)
    expect(processo.stdout).toBe('')
    const linhas = processo.stderr.split(/\r?\n/)
    expect(linhas).toContain(TITULOS['NAO VERIFICADO'])
    expect(linhas).toContain('  linhas comparadas: 0')
    expect(linhas.filter((linha) => linha.startsWith('  causa: '))).toHaveLength(1)
    // A mensagem da ferramenta só aparece quando ela foi chamada.
    expect(processo.stderr).not.toContain('Mensagem da ferramenta')
    expect(processo.stderr).not.toContain('endereco-fora-do-formato')
    conferirLinhas(linhas)
  })
})

grupo('além da spec', () => {
  const AUSENTE =
    'Access token not provided. Supply an access token by running supabase login or setting ' +
    'the SUPABASE_ACCESS_TOKEN environment variable.'
  casoAlemDaSpec(
    '(a) "Access token not provided", lido no binário da CLI e não visto rodando: acesso',
    () => {
      for (const mensagem of [emTexto(AUSENTE), AUSENTE]) {
        const r = falhou(mensagem, 'além da spec (a): acesso ausente')
        expect(r.causa).toBe('acesso recusado ou ausente')
        expect(r.erro).toContain(mostrada(AUSENTE))
      }
      expect(classificarCausa('access   token NOT provided')).toBe('acesso recusado ou ausente')
    }
  )
  casoAlemDaSpec('(b) OUTRA_CAUSA: endereço ausente ou fora do formato', () => {
    const r = registrar(semEndereco('NEXT_PUBLIC_SUPABASE_URL'), 'além da spec (b): endereço')
    expect(r.causa).toBe('endereço do projeto ausente ou fora do formato')
    expect(r.erro.join('\n')).not.toContain('Mensagem da ferramenta')
    expect(r.erro.join('\n')).toContain('NEXT_PUBLIC_SUPABASE_URL')
  })
  casoAlemDaSpec('(b) OUTRA_CAUSA: arquivo de tipos versionado ausente', () => {
    for (const versionado of [null, undefined]) {
      const r = registrar(
        conferir({
          ref: REF,
          regeracao: { falhou: false, texto: VERSIONADO },
          versionado,
        }),
        'além da spec (b): arquivo ausente'
      )
      expect(r.causa).toBe('arquivo de tipos versionado ausente')
    }
  })
  casoAlemDaSpec('(b) OUTRA_CAUSA: tipos vazios e acima do teto', () => {
    expect(regerou('', VERSIONADO, 'além da spec (b): vazios').causa).toBe(
      'a ferramenta devolveu tipos vazios'
    )
    expect(regerou('a\nb\nc\n', 'a\nb\nc\n', 'além da spec (b): teto', 2).causa).toBe(
      'tipos acima do teto da comparação'
    )
  })
  casoAlemDaSpec('(b) os rótulos de OUTRA_CAUSA não usam nenhuma das quatro causas da spec', () => {
    expect(Object.values(OUTRA_CAUSA)).toHaveLength(4)
    for (const rotulo of Object.values(OUTRA_CAUSA)) {
      expect(AS_QUATRO_CAUSAS).not.toContain(rotulo)
      const r = registrar(
        naoVerificado({ causa: rotulo, motivo: ['motivo de teste'] }),
        `além da spec (b): ${rotulo}`
      )
      for (const linha of orientacao(r)) expect(linha).not.toMatch(DE_AUTENTICACAO)
    }
  })
})

grupo('a varredura de todos os resultados', () => {
  caso('todo resultado de todo caso passa de novo pelas conferências', () => {
    expect(todosOsResultados.length).toBeGreaterThan(0)
    for (const { rotulo, resultado } of todosOsResultados) {
      expect(rotulo).toBeTruthy()
      expect(resultado.codigo === 0).toBe(resultado.resultado === 'VERIFICADO')
      conferirLinhas([...resultado.saida, ...resultado.erro])
    }
    const vistos = new Set(todosOsResultados.map(({ resultado }) => resultado.resultado))
    expect([...vistos].sort()).toEqual(Object.keys(TITULOS).sort())
  })
})

/*
 * process.stdout, e não console.log: o Vitest esconde o console.log, e o contador
 * precisa aparecer na saída de `npm test` (o mesmo de tests/barreiras/acoes-presas.test.mjs).
 */
afterAll(() => {
  const porResultado = {}
  let linhas = 0
  for (const { resultado } of todosOsResultados) {
    porResultado[resultado.resultado] = (porResultado[resultado.resultado] ?? 0) + 1
    linhas += resultado.saida.length + resultado.erro.length
  }
  process.stdout.write(`casos da conferência dos tipos: ${casos}\n`)
  process.stdout.write(
    `  tipos do banco · resultados conferidos: ${todosOsResultados.length} ` +
      `(VERIFICADO ${porResultado.VERIFICADO ?? 0} · DIVERGENTE ${porResultado.DIVERGENTE ?? 0} · ` +
      `NAO VERIFICADO ${porResultado['NAO VERIFICADO'] ?? 0}) · linhas impressas conferidas: ` +
      `${linhas} · casos além da spec: ${casosAlemDaSpec} · ` +
      `casos do pausado com o texto real: ${casosDoPausadoComOTextoReal}\n`
  )
  process.stdout.write(
    `  por grupo: ${[...casosPorGrupo].map(([nome, n]) => `${nome} ${n}`).join(' · ')}\n`
  )
})

// Roda por último no arquivo: a ordem dos testes de um arquivo é a de declaração.
it('a conferência dos tipos conferiu pelo menos um caso', () => {
  expect(casos).toBeGreaterThan(0)
})
