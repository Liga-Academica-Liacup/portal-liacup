import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { lisa } from '../banco/fotos-geradas'
import { pdf } from '../banco/pdfs-gerados'
import { BALDE, EDITAIS, nomeDeTeste, nomesNoBalde } from '../politicas/arquivos'
import {
  LISTA_DE_CONTAS,
  MARCA_DAS_NOTICIAS,
  NA_HOSPEDAGEM,
  NO_SITE_DOS_EVENTOS,
  PEDIDOS_DE_LINK,
  servico,
} from './apoio'
import { soNoBancoLocal } from './apoio-da-recuperacao'
import { lugaresCom } from './apoio-das-inscricoes'

/*
 * NENHUM E-MAIL PEDIDO PARA FORA (change recuperar-a-senha; spec fundacao-e-ci, "No projeto de
 * teste"). Roda por último, pelo nome do arquivo, e soma o que cada teste conferiu ao terminar
 * (Cenario.encerrar, em apoio.ts). Se um teste de antes falhou, este não roda; cada um já conferiu as
 * próprias contas, e na hospedagem fica vermelho sozinho.
 */
test('no fim da suíte: no projeto de teste, nenhum link pedido para e-mail com conta', () => {
  const linhas = (arquivo: string) => readFileSync(arquivo, 'utf8').split('\n').filter(Boolean)
  const criadas = new Set(linhas(LISTA_DE_CONTAS)).size
  let conferidas = 0
  let pedidos = 0
  for (const linha of linhas(PEDIDOS_DE_LINK)) {
    const [contas = NaN, links = NaN] = linha.split(' ').map(Number)
    conferidas += contas
    pedidos += links
  }
  console.log(
    `links pedidos para e-mail com conta: ${pedidos} · contas conferidas ${conferidas}, de ${criadas} ` +
      `criadas · ${NA_HOSPEDAGEM ? 'projeto de teste: tem de ser 0' : 'banco local: a captura os recebe'}`
  )
  expect(criadas, 'contas criadas').toBeGreaterThan(0)
  expect(conferidas, 'toda conta criada foi conferida').toBe(criadas)
  /*
   * O que daria um falso 0: no banco local, os testes pedem, e a mesma contagem tem de os ver. Só com alguns arquivos
   * (encurtar-os-testes, D3) pode não haver pedido nenhum. A variável nasce no scripts/testar-painel.mjs, e só nesse modo.
   */
  if (NA_HOSPEDAGEM) expect(pedidos, 'links pedidos').toBe(0)
  else if (pedidos === 0 && process.env.ARQUIVOS_DO_PAINEL)
    console.log('se a contagem vê os pedidos de link, não conferido: só alguns arquivos')
  else expect(pedidos, 'a contagem não vê os pedidos').toBeGreaterThan(0)
})

/* Cada teste apaga as notícias que pôs. A conta de quem escreveu já saiu: quem as acha é a marca do título. */
test('no fim da suíte: nenhuma notícia dos testes ficou no banco', async () => {
  const daSuite = () =>
    servico
      .from('noticias')
      .select('id', { count: 'exact', head: true })
      .like('titulo', `%${MARCA_DAS_NOTICIAS}%`)
  const sobraram = (await daSuite()).count
  /* O que daria um falso 0: com uma de propósito, a mesma contagem a vê. */
  const titulo = `[EXEMPLO] ${MARCA_DAS_NOTICIAS} testemunha`
  const { error } = await servico.from('noticias').insert({ titulo, categoria: 'liga' })
  const comATestemunha = (await daSuite()).count
  await servico.from('noticias').delete().eq('titulo', titulo)
  console.log(`notícias da suíte que ficaram no banco: ${sobraram}`)
  expect(error, 'pôr a testemunha').toBeNull()
  expect(comATestemunha, 'a contagem não vê a testemunha').toBe((sobraram ?? 0) + 1)
  expect(sobraram).toBe(0)
  expect((await daSuite()).count, 'a testemunha ficou').toBe(0)
})

/* O mesmo, para os eventos (change painel-de-eventos, 4.1). Os três que o site lê na suíte inteira saem aqui. */
test('no fim da suíte: nenhum evento dos testes ficou no banco', async () => {
  const daSuite = () =>
    servico
      .from('eventos')
      .select('id', { count: 'exact', head: true })
      .like('titulo', `%${MARCA_DAS_NOTICIAS}%`)
  const doSite = Object.values(NO_SITE_DOS_EVENTOS).map(({ id }) => id)
  await servico.from('eventos').delete().in('id', doSite)
  const sobraram = (await daSuite()).count
  /* O que daria um falso 0: com um de propósito, a mesma contagem o vê. */
  const titulo = `[EXEMPLO] ${MARCA_DAS_NOTICIAS} testemunha`
  const { error } = await servico
    .from('eventos')
    .insert({ titulo, data_evento: '2031-08-22T22:00:00Z' })
  const comATestemunha = (await daSuite()).count
  await servico.from('eventos').delete().eq('titulo', titulo)
  console.log(`eventos da suíte que ficaram no banco: ${sobraram}`)
  expect(error, 'pôr a testemunha').toBeNull()
  expect(comATestemunha, 'a contagem não vê a testemunha').toBe((sobraram ?? 0) + 1)
  expect(sobraram).toBe(0)
  expect((await daSuite()).count, 'a testemunha ficou').toBe(0)
})

/* Só no banco local: ali, tudo o que há no armazenamento é da suíte. */
soNoBancoLocal(
  'no fim da suíte: nenhuma foto dos testes ficou no armazenamento (só no banco local)',
  async () => {
    const sobraram = await nomesNoBalde(servico)
    /* O que daria um falso 0: com uma de propósito, a mesma contagem a vê. */
    const testemunha = nomeDeTeste()
    const webp = await lisa(8, 8).webp().toBuffer()
    const balde = servico.storage.from(BALDE)
    const { error } = await balde.upload(testemunha, webp, { contentType: 'image/webp' })
    const comATestemunha = await nomesNoBalde(servico)
    await balde.remove([testemunha])
    console.log(`fotos da suíte que ficaram no armazenamento: ${sobraram.length}`)
    expect(error, 'pôr a testemunha').toBeNull()
    expect(comATestemunha.length, 'a contagem não vê a testemunha').toBe(sobraram.length + 1)
    expect(sobraram.length).toBe(0)
    expect(await nomesNoBalde(servico), 'a testemunha ficou').toEqual([])
  }
)

/* O edital é uma linha só, que cada teste devolve vazia (change edital-como-arquivo, 4.1). */
soNoBancoLocal(
  'no fim da suíte: o edital está vazio, e nenhum PDF ficou no armazenamento (só no banco local)',
  async () => {
    const { data, error } = await servico
      .from('edital')
      .select('numero, arquivo, tamanho, espera_numero, espera_arquivo, espera_tamanho')
    const sobraram = await nomesNoBalde(servico, '', EDITAIS)
    /* O que daria um falso 0: com um de propósito, a mesma contagem o vê. */
    const testemunha = nomeDeTeste()
    const balde = servico.storage.from(EDITAIS)
    const posto = await balde.upload(testemunha, pdf(), { contentType: 'application/pdf' })
    const comATestemunha = await nomesNoBalde(servico, '', EDITAIS)
    await balde.remove([testemunha])
    console.log(
      `editais da suíte que ficaram: linhas ${data?.length} · arquivos ${sobraram.length}`
    )
    expect(error, 'ler o edital').toBeNull()
    expect(data).toEqual([
      {
        numero: null,
        arquivo: null,
        tamanho: null,
        espera_numero: null,
        espera_arquivo: null,
        espera_tamanho: null,
      },
    ])
    expect(posto.error, 'pôr a testemunha').toBeNull()
    expect(comATestemunha.length, 'a contagem não vê a testemunha').toBe(sobraram.length + 1)
    expect(sobraram).toEqual([])
    expect(await nomesNoBalde(servico, '', EDITAIS), 'a testemunha ficou').toEqual([])
  }
)

/* As inscrições também são uma linha só, que cada teste devolve vazia (change estado-das-inscricoes, 5.2). Sem linha, ou sem
   resposta, a comparação falha: não há falso vazio. Nem o serviço a altera, e por isso não há testemunha. */
soNoBancoLocal(
  'no fim da suíte: as inscrições estão vazias, no site e no rascunho (só no banco local)',
  async () => {
    const { data, error } = await servico.from('inscricoes').select('*')
    const vazios = lugaresCom(null, null)
    const campos = Object.keys(vazios) as (keyof typeof vazios)[]
    const cheios = (data ?? []).flatMap((linha) => campos.filter((campo) => linha[campo] !== null))
    console.log(
      `inscrições da suíte que ficaram: linhas ${data?.length} · campos lidos ${campos.length} · preenchidos ${cheios.length}`
    )
    expect(error, 'ler as inscrições').toBeNull()
    expect(data).toEqual([{ id: 1, alterado_em: expect.any(String), ...vazios }])
  }
)
