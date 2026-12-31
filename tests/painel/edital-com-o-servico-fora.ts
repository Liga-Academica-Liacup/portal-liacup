/*
 * O EDITAL COM O BANCO OU O ARMAZENAMENTO FORA (change edital-como-arquivo, 4.1; D3, D5 e D8). Não é um arquivo de teste: quem
 * registra estes casos é a-servico-fora.painel.ts, porque o intermediário é um só. A linha é a de verdade, com a vez que o
 * apoio-do-edital.ts dá. Com o serviço de contas fora: renovacao-que-falha.ts.
 */
import { QUE_CAI } from '../../playwright.painel.config'
import {
  AVISOS_DO_EDITAL,
  FORA_DO_AR,
  FRASE_DO_DOWNLOAD_FORA,
  TEXTOS_DA_TELA,
} from '../../src/features/edital/conteudo'
import { abrirPedinte, comOsCookiesDe } from '../pedido-fora-do-navegador'
import { EDITAL, entrar, expect, PUBLICAR_O_EDITAL } from './apoio'
import { avisoCom } from './apoio-das-noticias'
import {
  avisoDoEdital,
  botaoDoPasso,
  campoDoNumero,
  cartao,
  EDITAIS_DE_TESTE,
  mandarOEdital,
  perguntaDe,
  soNoBancoLocal,
  test,
} from './apoio-do-edital'
import type { abrirIntermediario } from './intermediario'

type Servico = Awaited<ReturnType<typeof abrirIntermediario>>

const GRAVAR = /^PATCH \/rest\/v1\/edital/
const TUDO = /^(GET|PATCH) \/rest\/v1\/edital/
const ARMAZENAMENTO = / \/storage\/v1\//
/** Escritas aqui, e não lidas do site. */
const SEM_CONFIRMACAO =
  'Não recebemos a confirmação. Confira a situação do edital antes de tentar de novo.'
const { primeiro, segundo } = EDITAIS_DE_TESTE

export function oEditalComOServicoFora(pegar: () => Servico) {
  for (const javaScriptEnabled of [true, false]) {
    const como = `${javaScriptEnabled ? 'com' : 'sem'} JavaScript`

    soNoBancoLocal(
      `o edital com o banco e o armazenamento fora, ${como}: a tela diz, nunca que não há edital, nada muda, e com eles de volta o passo acontece (só no banco local)`,
      async ({ cenario, edital, abrirOutro }) => {
        test.slow()
        const servico = pegar()
        const page = await abrirOutro({ baseURL: QUE_CAI.origem, javaScriptEnabled })
        await entrar(page, await cenario.novaConta('editor'))
        const { arquivo } = await edital.por({ noSite: primeiro })
        let antes = await edital.tudo()
        let caidos = 0
        /** Com o pedido no chão, nada muda no banco nem no armazenamento. */
        const conferirQueCaiu = async (onde: string) => {
          expect(servico.barrados(), `${onde}: pedidos que caíram`).toBeGreaterThan(0)
          caidos += servico.barrados()
          servico.barrar(null)
          expect(await edital.tudo(), `${onde}: mudou com o serviço fora`).toEqual(antes)
        }

        /* Ao abrir a tela e a confirmação. */
        for (const tela of [EDITAL, PUBLICAR_O_EDITAL]) {
          servico.barrar(TUDO)
          await page.goto(tela)
          await expect(page.getByRole('heading', { name: FORA_DO_AR.titulo })).toBeVisible()
          await expect(page.getByText(TEXTOS_DA_TELA.noSite.vazio)).toHaveCount(0)
          await expect(page.getByText(AVISOS_DO_EDITAL['nao-vale'])).toHaveCount(0)
          await conferirQueCaiu(`abrir ${tela}`)
          await page.getByRole('link', { name: FORA_DO_AR.tentarDeNovo }).click()
          await expect(page.getByText(FORA_DO_AR.titulo)).toHaveCount(0)
        }

        /* Ao enviar, sem ler o banco e sem guardar o arquivo: com certeza nada foi feito, e o número continua. */
        for (const fora of [TUDO, ARMAZENAMENTO]) {
          await page.goto(EDITAL)
          await expect(cartao(page, 'noSite')).toBeVisible()
          servico.barrar(fora)
          await mandarOEdital(page, segundo, javaScriptEnabled)
          await expect(avisoCom(page, AVISOS_DO_EDITAL['nao-feito'])).toBeVisible()
          await expect(campoDoNumero(page)).toHaveValue(segundo.numero)
          await conferirQueCaiu(`enviar, ${fora}`)
        }
        /* Com eles de volta, a mesma tela envia. */
        await mandarOEdital(page, segundo, javaScriptEnabled)
        await expect(perguntaDe(page, 'publicar')).toBeVisible()
        antes = await edital.tudo()
        expect(antes.arquivos).toHaveLength(2)

        /* Ao publicar: sem ler, nada foi feito; com só a gravação no chão, não se sabe, e nenhum arquivo se apaga. */
        for (const [fora, frase] of [
          [TUDO, AVISOS_DO_EDITAL['nao-feito']],
          [GRAVAR, SEM_CONFIRMACAO],
        ] as const) {
          await page.goto(PUBLICAR_O_EDITAL)
          await expect(botaoDoPasso(page, 'publicar')).toBeVisible()
          servico.barrar(fora)
          await botaoDoPasso(page, 'publicar').click()
          await expect(avisoCom(page, frase)).toBeVisible()
          await conferirQueCaiu(`publicar, ${fora}`)
        }

        /* As duas portas com o armazenamento fora: a frase, e nenhuma cópia dela. */
        const daDiretoria = comOsCookiesDe(page.context(), abrirPedinte())
        servico.barrar(ARMAZENAMENTO)
        for (const url of [
          `${QUE_CAI.origemDoSite}${EDITAL}/edital/${arquivo}`,
          `${QUE_CAI.origem}${EDITAL}/arquivo/${arquivo}`,
        ]) {
          const resposta = await daDiretoria.get(url)
          expect(
            [resposta.status(), resposta.headers()['cache-control'], await resposta.text()],
            url
          ).toEqual([503, 'private, no-store', FRASE_DO_DOWNLOAD_FORA])
        }
        await conferirQueCaiu('as portas')

        await page.goto(PUBLICAR_O_EDITAL)
        await botaoDoPasso(page, 'publicar').click()
        await expect(avisoDoEdital(page, 'publicado')).toBeVisible()
        const depois = await edital.tudo()
        expect(depois.linha.numero).toBe(segundo.numero)
        expect(depois.arquivos, 'o antigo ficou').toEqual([depois.linha.arquivo])
        console.log(
          `edital, serviço fora, ${como}: telas 2 · envios 2 · passos 2 · portas 2 · pedidos que caíram ${caidos} · mudaram 0 · ` +
            'com ele de volta, enviou e publicou'
        )
      }
    )

    soNoBancoLocal(
      `o edital publicado sem a resposta do banco, ${como}: a tela diz que não houve confirmação, nenhum arquivo se apaga, e a segunda tentativa não muda nada (só no banco local)`,
      async ({ cenario, edital, abrirOutro }) => {
        test.slow()
        const servico = pegar()
        const page = await abrirOutro({ baseURL: QUE_CAI.origem, javaScriptEnabled })
        await entrar(page, await cenario.novaConta('editor'))
        const antes = await edital.por({ noSite: primeiro, aEspera: segundo })
        /* A outra aba, aberta antes: é de onde vem a segunda tentativa. */
        const deAntes = await page.context().newPage()
        await deAntes.goto(PUBLICAR_O_EDITAL)
        await page.goto(PUBLICAR_O_EDITAL)
        servico.calar(GRAVAR)
        await botaoDoPasso(page, 'publicar').click()
        /* A espera do banco é de 5 segundos. */
        await expect(avisoCom(page, SEM_CONFIRMACAO)).toBeVisible({ timeout: 15_000 })
        expect(servico.barrados(), 'pedidos sem resposta').toBe(1)
        servico.calar(null)

        /* Gravou: a tela mostra como está agora. E o antigo continua guardado, porque ninguém soube. */
        const depois = await edital.tudo()
        expect(depois.linha).toMatchObject({ numero: segundo.numero, espera_numero: null })
        expect(depois.arquivos, 'apagou sem saber').toEqual(
          [antes.arquivo, antes.espera_arquivo].sort()
        )
        await page.goto(EDITAL)
        await expect(cartao(page, 'noSite')).toContainText(`Edital ${segundo.numero}`)

        await botaoDoPasso(deAntes, 'publicar').click()
        await expect(avisoDoEdital(deAntes, 'mudou-antes')).toBeVisible()
        expect(await edital.tudo(), 'a segunda tentativa mudou').toEqual(depois)
        console.log(
          `edital, grava e não responde, ${como}: gravou 1 · arquivos apagados 0 · segundas que mudaram 0`
        )
      }
    )
  }
}
