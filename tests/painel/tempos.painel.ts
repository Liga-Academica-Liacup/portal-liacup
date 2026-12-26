import { NO_AR } from '../../playwright.painel.config'
import { acaoDoBuild, chamarAcao } from '../acoes-do-painel'
import { CABECALHO_DO_ENDERECO, ENTRADA, esperarAVez, expect, PASTA_DO_SITE, test } from './apoio'

/*
 * O TEMPO DA RECUSA, com um e-mail que tem conta e com um que não tem (design, D4). Só se mede e se
 * registra, sem limiar: quem confere a senha é o serviço de contas, e o site não muda o tempo dele.
 */

const DE_CADA = 10
/* Cinco do mesmo e-mail e endereço é o limite. */
const POR_ENDERECO = 5

test('o tempo da recusa se mede e se registra, com e sem conta', async ({ request, cenario }) => {
  const acao = acaoDoBuild(PASTA_DO_SITE, 'entrar')
  const casos = [
    { nome: 'com conta', email: (await cenario.novaConta('editor')).email, tempos: [] as number[] },
    { nome: 'sem conta', email: cenario.emailSemConta(), tempos: [] as number[] },
  ]
  let endereco = cenario.endereco
  for (let vez = 0; vez < DE_CADA; vez += 1) {
    if (vez > 0 && vez % POR_ENDERECO === 0) endereco = cenario.novoEndereco()
    /* Um de cada, alternando quem vai primeiro: o que atrasa a máquina atrasa os dois. */
    for (const { email, tempos } of vez % 2 === 0 ? casos : [...casos].reverse()) {
      await esperarAVez()
      const inicio = performance.now()
      const resposta = await chamarAcao(
        request,
        NO_AR.origem + ENTRADA,
        acao,
        'com JavaScript',
        { email, senha: 'errada' },
        { [CABECALHO_DO_ENDERECO]: endereco }
      )
      await resposta.body()
      tempos.push(performance.now() - inicio)
      expect(resposta.status()).toBe(200)
    }
  }
  for (const { nome, tempos } of casos) {
    const emOrdem = tempos.map(Math.round).sort((a, b) => a - b)
    const mediana = ((emOrdem[DE_CADA / 2 - 1] ?? 0) + (emOrdem[DE_CADA / 2] ?? 0)) / 2
    console.log(
      `tempo da recusa, e-mail ${nome}: ${tempos.length} pedidos · mediana ${mediana} ms · ` +
        `de ${emOrdem[0]} a ${emOrdem.at(-1)} ms`
    )
    expect(tempos).toHaveLength(DE_CADA)
  }
})
