/*
 * QUEM ALCANÇA AS INSCRIÇÕES, E O QUE O BANCO RECUSA GRAVAR (change estado-das-inscricoes, D1 e D5; migração 0027). Aqui se
 * fala direto com o banco, sem passar pelo portal.
 *
 * A LINHA É UMA SÓ, e a chave de serviço só a lê: quem prepara é a conta da diretoria, e o serviço é a testemunha. Por isso
 * este arquivo SÓ COMEÇA COM A LINHA VAZIA OU DE TESTE: havendo outro cronograma no projeto, ele para sem tocar em nada. No
 * fim, a linha fica vazia.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { linhaCom } from '../inscricoes-falsas'
import { apagarContasDe } from './arquivos'
import {
  apagarContas,
  clienteAnonimo,
  clienteDeServico,
  criarConta,
  semTipos,
  type Cliente,
} from './clientes'
import {
  esvaziarInscricoes,
  inscricoesDeTeste,
  lerInscricoes,
  soSeForDeTeste,
} from './linha-das-inscricoes'
import { contagem, permitiu, recusouCom } from './matriz'

const EMAILS = {
  diretoria: 'inscricoes.diretoria@example.com',
  semPapel: 'inscricoes.sem-papel@example.com',
}
const SEM_CONCESSAO = '42501'
const FORA_DA_REGRA = '23514'

const NO_SITE = inscricoesDeTeste('no-site')
const RASCUNHO = { ...inscricoesDeTeste('rascunho'), resultado: '2099-09-30' }
const CHEIA = linhaCom(NO_SITE, RASCUNHO)
const VAZIA = linhaCom(null, null)
const CAMPOS_DO_SITE = Object.keys(NO_SITE)
const CAMPOS = Object.keys(CHEIA)

let servico: Cliente
let podeMexer = false
const quem = {} as Record<'visitante' | 'semPapel' | 'diretoria', Cliente>
const inicio = { ...contagem }

const guardado = () => lerInscricoes(servico)
const alterar = (cliente: Cliente, mudanca: Record<string, unknown>) =>
  semTipos(cliente).from('inscricoes').update(mudanca).eq('id', 1).select('id')
async function deixar(linha: Record<string, unknown>): Promise<void> {
  const { data, error } = await alterar(quem.diretoria, linha)
  if (error || data?.length !== 1) throw new Error(`preparacao falhou: ${error?.message}`)
}

beforeAll(async () => {
  servico = clienteDeServico()
  await soSeForDeTeste(servico)
  podeMexer = true
  await apagarContasDe(servico, Object.values(EMAILS))
  quem.visitante = clienteAnonimo()
  quem.semPapel = (await criarConta(EMAILS.semPapel)).cliente
  quem.diretoria = (await criarConta(EMAILS.diretoria, 'editor')).cliente
  await deixar(CHEIA)
}, 120_000)

afterAll(async () => {
  if (!podeMexer) return
  if (quem.diretoria) await esvaziarInscricoes(quem.diretoria)
  await apagarContas()
  console.log(
    `\n  inscricoes · permissoes: ${contagem.permissoes - inicio.permissoes}` +
      ` · recusas: ${contagem.recusas - inicio.recusas}\n`
  )
  expect(await guardado()).toMatchObject(VAZIA)
}, 120_000)

describe('quem lê e quem altera', () => {
  it('quem visita lê os sete campos do site, e só eles', async () => {
    const lida = await semTipos(quem.visitante).from('inscricoes').select(CAMPOS_DO_SITE.join(', '))
    permitiu(lida, 'visitante le o cronograma do site')
    expect(lida.data).toEqual([{ ...NO_SITE, fim_hora: '23:59:00' }])
  })

  const ESCONDIDAS = [
    ...CAMPOS.filter((campo) => campo.startsWith('rascunho_')),
    ...['alterado_em', 'id', '*'],
  ]
  it.each(ESCONDIDAS)('quem visita não lê: %s', async (coluna) => {
    expect(await guardado()).toMatchObject(CHEIA)
    const lida = await semTipos(quem.visitante).from('inscricoes').select(coluna)
    recusouCom(lida, SEM_CONCESSAO, `visitante le ${coluna}`)
  })

  it('quem visita não descobre o rascunho por um filtro nem pela ordem', async () => {
    const pergunta = () => semTipos(quem.visitante).from('inscricoes').select('inicio')
    const filtro = await pergunta().eq('rascunho_formulario', RASCUNHO.formulario)
    recusouCom(filtro, SEM_CONCESSAO, 'visitante filtra')
    recusouCom(await pergunta().order('rascunho_inicio'), SEM_CONCESSAO, 'visitante ordena')
  })

  it('a conta sem papel não lê nada, e a diretoria lê tudo', async () => {
    const semPapel = await quem.semPapel.from('inscricoes').select('*')
    contagem.recusas += 1
    expect(semPapel.error, 'a leitura quebrou, em vez de ser recusada').toBeNull()
    expect(semPapel.data, 'a conta sem papel leu as inscricoes').toEqual([])
    const daDiretoria = await quem.diretoria.from('inscricoes').select('*').single()
    permitiu(daDiretoria, 'diretoria le as inscricoes')
    expect(daDiretoria.data).toEqual(await guardado())
  })

  it('quem visita e a conta sem papel não alteram campo nenhum', async () => {
    const linha = await guardado()
    for (const campo of CAMPOS) {
      const visita = await alterar(quem.visitante, { [campo]: null })
      recusouCom(visita, SEM_CONCESSAO, `visitante altera ${campo}`)
      const semPapel = await alterar(quem.semPapel, { [campo]: null })
      contagem.recusas += 1
      expect([semPapel.error, semPapel.data], `a conta sem papel alterou ${campo}`).toEqual([
        null,
        [],
      ])
    }
    /* Esvaziar tudo passa em toda restrição: aqui só o acesso segura. */
    expect((await alterar(quem.semPapel, VAZIA)).data).toEqual([])
    expect(await guardado(), 'alterou o que nao devia').toEqual(linha)
  })

  it('a diretoria não grava as colunas do banco; ninguém cria nem apaga a linha, nem o serviço', async () => {
    const linha = await guardado()
    for (const mudanca of [{ id: 2 }, { alterado_em: '2020-01-01T00:00:00Z' }]) {
      const r = await alterar(quem.diretoria, mudanca)
      recusouCom(r, SEM_CONCESSAO, `diretoria grava ${Object.keys(mudanca)[0]}`)
    }
    for (const [papel, cliente] of Object.entries({ ...quem, servico })) {
      const criada = await cliente.from('inscricoes').insert({ id: 2 })
      recusouCom(criada, SEM_CONCESSAO, `${papel} cria outra linha`)
      const apagada = await cliente.from('inscricoes').delete().eq('id', 1)
      recusouCom(apagada, SEM_CONCESSAO, `${papel} apaga a linha`)
    }
    recusouCom(await alterar(servico, VAZIA), SEM_CONCESSAO, 'a chave de servico altera')
    expect(await guardado()).toEqual(linha)
  })
})

describe.each([
  ['no site', '', 'inscricoes_', 'inscricoes_do_site_inteiro', NO_SITE],
  ['no rascunho', 'rascunho_', 'inscricoes_rascunho_', 'inscricoes_do_rascunho_inteiro', RASCUNHO],
] as const)(
  'o que o banco recusa gravar %s, mesmo da diretoria',
  (_, comeco, nome, inteiro, lugar) => {
    const com = (campos: Record<string, unknown>) =>
      Object.fromEntries(Object.entries(campos).map(([campo, valor]) => [comeco + campo, valor]))
    const DATAS = ['inicio', 'fim', 'entrevistas_inicio', 'entrevistas_fim', 'resultado'] as const
    const todasEm = (dia: string) => Object.fromEntries(DATAS.map((campo) => [campo, dia]))

    const RECUSADAS: [string, Record<string, unknown>, string][] = [
      ...Object.keys(lugar).map((campo): [string, Record<string, unknown>, string] => [
        `sem ${campo}`,
        { [campo]: null },
        inteiro,
      ]),
      ...DATAS.slice(1).map((campo, i): [string, Record<string, unknown>, string] => {
        const antes = DATAS[i]!
        return [
          `${campo} trocado com ${antes}`,
          { [campo]: lugar[antes], [antes]: lugar[campo] },
          `${nome}na_ordem`,
        ]
      }),
      ['o ano 1999', { inicio: '1999-12-31' }, `${nome}anos`],
      ['o ano 2101', { resultado: '2101-01-01' }, `${nome}anos`],
      ['um dia sem fim', { resultado: 'infinity' }, `${nome}anos`],
      ['a hora com segundos', { fim_hora: '23:59:01' }, `${nome}hora_sem_segundos`],
      ['a hora com fração', { fim_hora: '23:59:00.5' }, `${nome}hora_sem_segundos`],
      ['24:00', { fim_hora: '24:00' }, `${nome}hora_sem_segundos`],
      [
        'o link de outro site',
        { formulario: 'https://example.com/forms' },
        `${nome}formulario_do_google`,
      ],
      [
        'o link de editar',
        { formulario: 'https://docs.google.com/forms/d/abc/edit' },
        `${nome}formulario_do_google`,
      ],
      [
        '301 caracteres',
        { formulario: `https://forms.gle/${'a'.repeat(283)}` },
        `${nome}formulario_do_google`,
      ],
    ]
    it.each(RECUSADAS)('%s', async (oQue, mudanca, restricao) => {
      const linha = await guardado()
      const r = await alterar(quem.diretoria, com(mudanca))
      recusouCom(r, FORA_DA_REGRA, `diretoria grava ${oQue}`)
      expect(r.error?.message, 'recusou por outra restricao').toContain(`"${restricao}"`)
      expect(await guardado()).toEqual(linha)
    })

    it('aceita tudo no mesmo dia, nos dois anos da ponta, e 00:00', async () => {
      for (const dia of ['2000-01-01', '2100-12-31']) {
        const r = await alterar(quem.diretoria, com({ ...todasEm(dia), fim_hora: '00:00' }))
        permitiu(r, `diretoria grava tudo em ${dia}`)
      }
      await deixar(CHEIA)
    })
  }
)

it('com uma versão antiga, nada muda', async () => {
  const { alterado_em: versao } = await guardado()
  const publicar = () =>
    semTipos(quem.diretoria)
      .from('inscricoes')
      .update(linhaCom(RASCUNHO, null))
      .eq('id', 1)
      .eq('alterado_em', versao)
      .select('id')
  const primeira = await publicar()
  permitiu(primeira, 'diretoria publica')
  expect(primeira.data).toHaveLength(1)
  const depois = await guardado()
  expect(depois).toMatchObject(linhaCom(RASCUNHO, null))
  expect(depois.alterado_em).not.toBe(versao)
  const segunda = await publicar()
  contagem.recusas += 1
  expect([segunda.error, segunda.data], 'a versao antiga gravou').toEqual([null, []])
  expect(await guardado()).toEqual(depois)
})
