import { expect, test } from '@playwright/test'
import { ORIGEM_NAO_PUBLICADO, ORIGEM_PUBLICADO } from '../../playwright.config'
import {
  ENDERECO_FORA_DO_INTERRUPTOR,
  LINHAS_PLANTADAS,
  medirLinhasPlantadas,
  medirNaoPublicada,
  medirRecusas,
  prepararDetector,
} from './fora-do-interruptor'

/*
 * /qualquer.png, O ENDEREÇO QUE ESCAPA DO INTERRUPTOR (preparar-lancamento,
 * terceira rodada; Q10 (b) e Q12 (a) do gestor, 16/12/2026). O que se mede e
 * por quê está no fora-do-interruptor.ts; o WebKit roda as mesmas medições no
 * navegadores.spec.ts. As páginas da lista, a 404 publicada pelo /em-construcao
 * e a raiz não publicada já têm 0 recusa no cabecalhos-de-seguranca.spec.ts;
 * aqui não se repete.
 *
 * O primeiro <title> da 404 não publicada é "Portal LIACUP", e não o da
 * produção de hoje ("404: This page could not be found."): a diferença de
 * título com a produção foi aceita pelo gestor (Q12 (a), 16/12/2026), e o
 * teste fixa o corpo atual (PRIMEIRO_TITULO_DA_404_NAO_PUBLICADA).
 */

const MODOS = [
  { modo: 'publicado', origem: ORIGEM_PUBLICADO },
  { modo: 'não publicado', origem: ORIGEM_NAO_PUBLICADO },
] as const

test('/qualquer.png nos dois modos: nenhuma recusa de estilo, e de script só a do framework embutido (Q10 (b))', async ({
  page,
  browserName,
}, informacoes) => {
  const largura = page.viewportSize()?.width ?? 0
  const detector = await prepararDetector(page)
  const falhas: string[] = []
  const linhas: string[] = []
  for (const { modo, origem } of MODOS) {
    const onde = `${browserName} ${largura} px, ${modo} ${ENDERECO_FORA_DO_INTERRUPTOR}`
    const r = await medirRecusas(page, detector, `${origem}${ENDERECO_FORA_DO_INTERRUPTOR}`, onde)
    falhas.push(...r.problemas)
    linhas.push(
      `${modo}: recusas de script ${r.script} (scripts embutidos no documento ${r.scriptsEmbutidos},` +
        ` de arquivo ${r.scriptsDeArquivo}) · de estilo ${r.estilo} · de outra diretiva ${r.outras}` +
        ` · eventos ${r.eventos}, console ${r.console}`
    )
  }
  console.log(
    `[${informacoes.project.name}] modos medidos: ${MODOS.length} de ${MODOS.length}\n  ${linhas.join('\n  ')}`
  )
  expect(falhas, `recusas fora da exceção decidida:\n${falhas.join('\n')}`).toEqual([])
})

test('o detector acusa a linha de console sobre script que não é a recusa do embutido (P-rev5)', async ({
  page,
  browserName,
}, informacoes) => {
  const onde = `${browserName} ${page.viewportSize()?.width ?? 0} px, linha plantada`
  const url = `${ORIGEM_PUBLICADO}${ENDERECO_FORA_DO_INTERRUPTOR}`
  const medidas = await medirLinhasPlantadas(page, url, onde)
  for (const { nome, acusa, problemas } of medidas) {
    expect(problemas, `${nome}: esperado um problema só`).toHaveLength(1)
    expect(problemas[0], nome).toContain(acusa)
  }
  console.log(
    `[${informacoes.project.name}] linhas plantadas acusadas: ${medidas.length} de ${LINHAS_PLANTADAS.length}`
  )
  expect(medidas).toHaveLength(LINHAS_PLANTADAS.length)
})

test('/qualquer.png não publicado: a 404 do Next centralizada pelos cinco hashes, com o corpo atual (Q10 (b), Q12 (a))', async ({
  page,
  browserName,
}, informacoes) => {
  const largura = page.viewportSize()?.width ?? 0
  const onde = `${browserName} ${largura} px, não publicado ${ENDERECO_FORA_DO_INTERRUPTOR}`
  const url = `${ORIGEM_NAO_PUBLICADO}${ENDERECO_FORA_DO_INTERRUPTOR}`
  const resposta = await page.goto(url, { waitUntil: 'networkidle' })
  const m = await medirNaoPublicada(page, url, onde)
  console.log(
    `[${informacoes.project.name}] ${resposta?.status()} · estilos da 404 do Next aplicados: ${m.estilos} de 5` +
      ` · ${m.centro} · <title> no HTML (${m.bytes} bytes): ${m.titulos}`
  )
  expect(resposta?.status()).toBe(404)
  expect(
    m.problemas,
    `a 404 não publicada fora do corpo fixado:\n${m.problemas.join('\n')}`
  ).toEqual([])
  expect(m.estilos).toBe(5)
})
