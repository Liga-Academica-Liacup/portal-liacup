/*
 * Medidas comuns aos specs da R2 ligada: noticias.spec.ts e noticias-estados.spec.ts (change
 * pagina-noticias, tarefa 3.5), eventos.spec.ts e eventos-estados.spec.ts (change
 * pagina-eventos, tarefas 3.4 a 3.7), e os da inicial, inicial-com-a-r2.spec.ts e
 * inicial-estados.ts (change inicio-com-agenda-e-noticias, tarefas 3.1 a 3.3).
 *
 * Não é spec: o Playwright só roda arquivos `*.spec.ts`. O limiar e as etiquetas do axe
 * vêm de ./apoio.ts, num lugar só.
 */
import AxeBuilder from '@axe-core/playwright'
import type { Locator, Page } from '@playwright/test'
import { ORIGEM_DO_BANCO_FALSO, PORTA_DO_RELOGIO } from './banco-falso/constantes.mjs'
import { ALVO_MINIMO, FONTE_MINIMA_DE_CAMPO, TAGS_DO_AXE } from './apoio'

export type ModoDoBancoFalso =
  | 'normal'
  | 'vazio'
  | 'categoria-vazia'
  | 'sem-proximos'
  | 'sem-anteriores'
  | 'indisponivel'
  | 'lento'
  | 'um-evento'
  | 'dois-eventos'
  | 'uma-noticia'
  | 'tres-noticias'
  | 'muitos'
  | 'eventos-fora'
  | 'noticias-fora'
  | 'lento-curto'
  | 'mudo'
  | 'um-anterior'
  | 'tres-anteriores'
  | 'muitos-anteriores'
  | 'sem-proximos-fora'
  | 'sem-proximos-lento'
  | 'sem-proximos-mudo'
  | 'guardavel'
  | 'muitas-noticias'
  | 'eventos-completos'
  | 'eventos-no-maximo'

type PorTabela = { noticias: number; eventos: number }

export type EstadoDoBancoFalso = {
  modo: ModoDoBancoFalso
  consultas: number
  recusadas: number
  desconhecidas: number
  /** Os pedidos ao serviço de contas e à contagem de tentativas de entrar. */
  contas: number
  /** As consultas entendidas ou não, por tabela. */
  porTabela: PorTabela
  /** As consultas que já acabaram: a resposta saiu inteira, ou quem pediu desistiu antes. */
  terminadas: PorTabela
  canceladas: PorTabela
  /** As terminadas com sucesso, 200 ou 203. */
  comItens: PorTabela
  /** Quantos milissegundos durou a última consulta que acabou. */
  ultimaDuracao: PorTabela
  /** Os pedidos de foto ao armazenamento, e quantos levaram a foto. */
  fotos: { pedidas: number; abertas: number }
}

export async function lerBancoFalso(): Promise<EstadoDoBancoFalso> {
  const resposta = await fetch(`${ORIGEM_DO_BANCO_FALSO}/__estado`)
  return (await resposta.json()) as EstadoDoBancoFalso
}

/* A pausa da camada depois de uma falha é de 30 s (change banco-sempre-acordado, D1). */
const PASSA_DA_PAUSA = 31_000

async function acertarRelogio(porta: number, caminho: string): Promise<void> {
  const resposta = await fetch(`http://127.0.0.1:${porta}/__${caminho}`, { method: 'POST' })
  if (!resposta.ok) throw new Error(`o relógio de teste recusou ${caminho}: ${resposta.status}`)
}

/** Adianta o relógio da pausa e da validade de um site do e2e. A data dele não muda. */
export const adiantarRelogio = (ms: number, porta: number = PORTA_DO_RELOGIO) =>
  acertarRelogio(porta, `adiantar/${Math.round(ms)}`)

/** Põe a data de um site do e2e a tantos milissegundos da de verdade. */
export const mudarData = (ms: number, porta: number) =>
  acertarRelogio(porta, `data/${Math.round(ms)}`)

/** Depois de uma falha, a próxima visita à 3003 volta a perguntar ao banco. */
export const passarDaPausa = () => adiantarRelogio(PASSA_DA_PAUSA)

/** Espera acabar toda consulta que o banco falso ainda tem aberta. */
export async function esperarConsultas(): Promise<EstadoDoBancoFalso> {
  const limite = performance.now() + 8_000
  for (;;) {
    const estado = await lerBancoFalso()
    const { porTabela, terminadas, canceladas } = estado
    const abertas = (['noticias', 'eventos'] as const).reduce(
      (soma, nome) => soma + porTabela[nome] - terminadas[nome] - canceladas[nome],
      0
    )
    /* A folga é para o site receber o fim da consulta que o banco acabou de fechar. */
    await new Promise((pronto) => setTimeout(pronto, 50))
    if (abertas === 0) return estado
    if (performance.now() > limite) throw new Error(`${abertas} consultas abertas há mais de 8 s`)
  }
}

/**
 * Troca o modo do banco falso e deixa o site da 3003 limpo: nenhuma consulta do modo anterior em
 * curso, e nenhuma lista em pausa. Com `naPausa`, só troca o modo: quem estava em pausa continua.
 */
export async function trocarModo(
  modo: ModoDoBancoFalso,
  { naPausa = false } = {}
): Promise<EstadoDoBancoFalso> {
  if (!naPausa) {
    await esperarConsultas()
    await passarDaPausa()
  }
  const resposta = await fetch(`${ORIGEM_DO_BANCO_FALSO}/__modo/${modo}`, { method: 'POST' })
  if (!resposta.ok) throw new Error(`o banco falso recusou o modo ${modo}: ${resposta.status}`)
  return (await resposta.json()) as EstadoDoBancoFalso
}

export async function violacoesDoAxe(page: Page, incluir?: string): Promise<string[]> {
  const construtor = new AxeBuilder({ page }).withTags(TAGS_DO_AXE)
  const resultado = await (incluir ? construtor.include(incluir) : construtor).analyze()
  return resultado.violations.map(
    (violacao) => `${violacao.id} (${violacao.nodes.length} elementos): ${violacao.help}`
  )
}

/* Rolagem horizontal da página inteira: o que passa da largura da janela. */
export async function rolagemHorizontal(page: Page): Promise<{ texto: string; rola: boolean }> {
  const medida = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  return {
    texto: `scrollWidth ${medida.scrollWidth} / clientWidth ${medida.clientWidth}`,
    rola: medida.scrollWidth > medida.clientWidth,
  }
}

/*
 * Todo alvo visível dentro de `escopo`, com a medida. Escondido (display none, visibility
 * hidden, opacidade zero ou sem caixa) não é alvo de ninguém e não entra. Devolve quantos
 * mediu e a descrição dos que ficam abaixo do mínimo (ou campo com fonte pequena).
 */
export async function medirAlvos(
  page: Page,
  escopo = 'body'
): Promise<{ medidos: number; abaixo: string[] }> {
  return page.evaluate(
    ({ escopo, minimo, fonteMinima }) => {
      const seletor =
        'a[href], button, input, select, textarea, summary, [role="button"], [tabindex]:not([tabindex="-1"])'
      const raiz = document.querySelector(escopo)
      if (!raiz) return { medidos: 0, abaixo: [`escopo ${escopo} não encontrado`] }
      let medidos = 0
      const abaixo: string[] = []
      for (const elemento of Array.from(raiz.querySelectorAll<HTMLElement>(seletor))) {
        const visivel = elemento.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
        const caixa = elemento.getBoundingClientRect()
        if (!visivel || caixa.width === 0 || caixa.height === 0) continue
        medidos += 1
        const nome = (elemento.getAttribute('aria-label') ?? elemento.textContent ?? '').trim()
        const descricao =
          `<${elemento.tagName.toLowerCase()}> "${nome.slice(0, 40)}" ` +
          `${Math.round(caixa.width * 100) / 100}x${Math.round(caixa.height * 100) / 100}`
        if (caixa.width < minimo || caixa.height < minimo)
          abaixo.push(`alvo abaixo de ${minimo} px: ${descricao}`)
        if (
          elemento.matches('input, select, textarea') &&
          parseFloat(getComputedStyle(elemento).fontSize) < fonteMinima
        )
          abaixo.push(`campo com fonte abaixo de ${fonteMinima} px: ${descricao}`)
      }
      return { medidos, abaixo }
    },
    { escopo, minimo: ALVO_MINIMO, fonteMinima: FONTE_MINIMA_DE_CAMPO }
  )
}

/* Quantos elementos de nível 1 de título a página tem (h1 ou role heading level 1). */
export async function titulosDeNivelUm(page: Page): Promise<number> {
  return page.getByRole('heading', { level: 1 }).count()
}

/* O nome acessível calculado pelo Playwright, lido da árvore de acessibilidade. */
export async function nomeAcessivel(link: Locator): Promise<string> {
  const arvore = await link.ariaSnapshot()
  const achado = /^- link "((?:[^"\\]|\\.)*)"/.exec(arvore.trim())
  return achado?.[1]?.replace(/\\"/g, '"') ?? ''
}

/* O contorno do elemento focado, e o mesmo elemento só com o ponteiro em cima. */
export async function contorno(alvo: Locator): Promise<string> {
  return alvo.evaluate((elemento) => {
    const estilo = getComputedStyle(elemento)
    return estilo.outlineStyle === 'none' || parseFloat(estilo.outlineWidth) === 0
      ? 'sem contorno'
      : `${estilo.outlineStyle} ${estilo.outlineWidth} ${estilo.outlineColor}`
  })
}

/* Tab do começo da página até `alvo` ter o foco. Devolve quantas teclas, ou null. */
export async function tabAte(page: Page, alvo: Locator, limite = 80): Promise<number | null> {
  await page.mouse.move(0, 0)
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  for (let tecla = 1; tecla <= limite; tecla += 1) {
    await page.keyboard.press('Tab')
    if (await alvo.evaluate((elemento) => elemento === document.activeElement)) return tecla
  }
  return null
}

/* O que um estado sem cartão (vazio, sem resultado, indisponível) diz e oferece. */
export type MensagemEsperada = {
  titulo: string
  apoio: string
  acoes: ReadonlyArray<{ nome: string; href: string; novaAba: boolean }>
}

/* O título, a frase e as ações do estado, dentro do <main>. Devolve os problemas. */
export async function conferirMensagem(page: Page, estado: MensagemEsperada): Promise<string[]> {
  const problemas: string[] = []
  const main = page.getByRole('main')
  const titulos = await main.getByRole('heading', { level: 2 }).allInnerTexts()
  if (titulos.length !== 1 || titulos[0]?.trim() !== estado.titulo)
    problemas.push(`títulos de nível 2 [${titulos.join(' | ')}], e não só "${estado.titulo}"`)
  if (!(await main.getByText(estado.apoio, { exact: true }).isVisible()))
    problemas.push(`sem a frase de apoio "${estado.apoio}"`)
  const regiao = main.getByRole('status')
  if ((await regiao.count()) !== 1)
    problemas.push(`${await regiao.count()} regiões status, e não 1`)
  else if (!(await regiao.innerText()).includes(estado.titulo))
    problemas.push('o título do estado fora da região status')
  if ((await main.getByRole('alert').count()) !== 0) problemas.push('o estado usa role="alert"')
  for (const acao of estado.acoes) {
    const link = main.getByRole('link', { name: acao.nome, exact: true })
    if ((await link.count()) !== 1) {
      problemas.push(`a ação "${acao.nome}" aparece ${await link.count()} vez(es), e não 1`)
      continue
    }
    const href = await link.getAttribute('href')
    if (href !== acao.href) problemas.push(`"${acao.nome}" leva a ${href}, e não a ${acao.href}`)
    const alvo = await link.getAttribute('target')
    const rel = (await link.getAttribute('rel')) ?? ''
    if (acao.novaAba && (alvo !== '_blank' || rel !== 'noopener noreferrer'))
      problemas.push(`"${acao.nome}": target "${alvo}" e rel "${rel}"`)
    if (!acao.novaAba && alvo !== null) problemas.push(`"${acao.nome}" abre em outra aba`)
  }
  return problemas
}
