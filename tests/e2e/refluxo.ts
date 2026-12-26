/*
 * AS TRÊS MEDIDAS DO REFLUXO: rolagem horizontal, texto cortado e sobreposição. O que cada uma é, e
 * o que fica de fora, está no topo do reflow.spec.ts.
 *
 * Não é spec. Usam este arquivo o reflow.spec.ts, nas páginas públicas, e a suíte do painel
 * (tests/painel/telas.painel.ts), nas duas telas dele.
 */
import type { Page } from '@playwright/test'

/* Folga de 1 px nas três medidas, pelo D5: arredondamento de subpixel não é defeito. */
export const FOLGA = 1

export type Medida = {
  scrollWidth: number
  clientWidth: number
  /* Com o menu aberto, a rolagem horizontal dentro do próprio menu. */
  rolagemDoEscopo: { seletor: string; scrollWidth: number; clientWidth: number } | null
  passamDaJanela: string[]
  textos: number
  pares: number
  deFora: { soParaLeitorDeTela: number; ariaHidden: number; naoExibido: number }
  cortes: string[]
  /* Ancestrais que escondem o excesso e transbordam sem que o texto passe da caixa deles. */
  escondemSemCortar: string[]
  sobreposicoes: { par: string; descricao: string }[]
}

/*
 * As três medidas dentro de `escopo`. Roda na página: tudo o que usa precisa
 * estar dentro da função, porque o Playwright a serializa.
 */
export async function medir(page: Page, escopo: string): Promise<Medida> {
  return page.evaluate(
    ({ escopo, folga }) => {
      function seletor(elemento: Element): string {
        const partes: string[] = []
        let atual: Element | null = elemento
        while (atual && atual !== document.body && partes.length < 4) {
          let parte = atual.tagName.toLowerCase()
          if (atual.id) {
            partes.unshift(`${parte}#${atual.id}`)
            break
          }
          if (atual.classList[0]) parte += `.${atual.classList[0]}`
          const pai: Element | null = atual.parentElement
          if (pai) {
            const iguais = Array.from(pai.children).filter(
              (filho) => filho.tagName === atual!.tagName
            )
            if (iguais.length > 1) parte += `:nth-of-type(${iguais.indexOf(atual) + 1})`
          }
          partes.unshift(parte)
          atual = pai
        }
        return partes.join(' > ')
      }
      function trecho(texto: string): string {
        const limpo = texto.replace(/\s+/g, ' ').trim()
        return limpo.length > 40 ? `${limpo.slice(0, 40)}…` : limpo
      }
      function soParaLeitorDeTela(elemento: Element): boolean {
        for (let atual: Element | null = elemento; atual; atual = atual.parentElement) {
          const caixa = atual.getBoundingClientRect()
          const estilo = window.getComputedStyle(atual)
          const recortado =
            (estilo.clipPath !== 'none' && /inset\(50%\)/.test(estilo.clipPath)) ||
            /rect\(0(px)?,? 0(px)?,? 0(px)?,? 0(px)?\)/.test(estilo.clip)
          if ((caixa.width <= 1 && caixa.height <= 1) || recortado) return true
        }
        return false
      }

      const raiz = document.documentElement
      const larguraDaJanela = raiz.clientWidth
      const base = document.querySelector(escopo)
      if (!base) throw new Error(`escopo ${escopo} não encontrado`)

      /*
       * Rolagem e, se houver, os elementos mais internos que passam da janela,
       * procurados no documento inteiro: a rolagem é da página, e com o menu
       * aberto o culpado continua sendo nomeado.
       */
      const passam = Array.from(document.body.querySelectorAll('*')).filter((elemento) => {
        const caixa = elemento.getBoundingClientRect()
        return caixa.width > 0 && (caixa.right > larguraDaJanela + folga || caixa.left < -folga)
      })
      const passamDaJanela = passam
        .filter(
          (elemento) => !passam.some((outro) => outro !== elemento && elemento.contains(outro))
        )
        .map(seletor)

      /* Os textos folha: elementos com nó de texto próprio não vazio. */
      const naoSaoTexto = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE'])
      const deFora = { soParaLeitorDeTela: 0, ariaHidden: 0, naoExibido: 0 }
      const medidos: { elemento: Element; linhas: DOMRect[]; texto: string }[] = []
      const candidatos = [base, ...Array.from(base.querySelectorAll('*'))]
      for (const elemento of candidatos) {
        if (naoSaoTexto.has(elemento.tagName)) continue
        const nos = Array.from(elemento.childNodes).filter(
          (no) => no.nodeType === Node.TEXT_NODE && (no.textContent ?? '').trim() !== ''
        )
        if (nos.length === 0) continue
        if (elemento.closest('[aria-hidden="true"]')) {
          deFora.ariaHidden += 1
          continue
        }
        if (!elemento.checkVisibility({ checkVisibilityCSS: true })) {
          deFora.naoExibido += 1
          continue
        }
        if (soParaLeitorDeTela(elemento)) {
          deFora.soParaLeitorDeTela += 1
          continue
        }
        const linhas: DOMRect[] = []
        for (const no of nos) {
          const intervalo = document.createRange()
          intervalo.selectNodeContents(no)
          for (const caixa of Array.from(intervalo.getClientRects())) {
            if (caixa.width > 0 && caixa.height > 0) linhas.push(caixa)
          }
        }
        if (linhas.length === 0) {
          deFora.naoExibido += 1
          continue
        }
        medidos.push({ elemento, linhas, texto: nos.map((no) => no.textContent ?? '').join(' ') })
      }

      /*
       * Texto cortado. O ancestral que esconde e transborda só corta o texto se
       * o texto passa da caixa dele; os que transbordam por outra coisa (uma
       * decoração, por exemplo) são contados à parte, e não em silêncio.
       */
      const cortes: string[] = []
      const escondemSemCortar = new Set<string>()
      for (const { elemento, linhas, texto } of medidos) {
        const nome = `${seletor(elemento)} "${trecho(texto)}"`
        const esquerda = Math.min(...linhas.map((linha) => linha.left))
        const direita = Math.max(...linhas.map((linha) => linha.right))
        const topo = Math.min(...linhas.map((linha) => linha.top))
        const fundo = Math.max(...linhas.map((linha) => linha.bottom))
        let cortado = false
        for (
          let atual: Element | null = elemento;
          atual && atual !== raiz;
          atual = atual.parentElement
        ) {
          const estilo = window.getComputedStyle(atual)
          const escondeX = estilo.overflowX === 'hidden' || estilo.overflowX === 'clip'
          const escondeY = estilo.overflowY === 'hidden' || estilo.overflowY === 'clip'
          const transbordaX = atual.scrollWidth > atual.clientWidth + folga
          const transbordaY = atual.scrollHeight > atual.clientHeight + folga
          const reticencias = estilo.textOverflow === 'ellipsis' && transbordaX
          const limiteDeLinhas =
            (estilo.getPropertyValue('-webkit-line-clamp') || 'none') !== 'none' && transbordaY
          const caixa = atual.getBoundingClientRect()
          const dentroX = {
            esquerda: caixa.left + atual.clientLeft,
            direita: caixa.left + atual.clientLeft + atual.clientWidth,
          }
          const dentroY = {
            topo: caixa.top + atual.clientTop,
            fundo: caixa.top + atual.clientTop + atual.clientHeight,
          }
          const textoPassaX =
            esquerda < dentroX.esquerda - folga || direita > dentroX.direita + folga
          const textoPassaY = topo < dentroY.topo - folga || fundo > dentroY.fundo + folga
          const motivo = reticencias
            ? 'reticências'
            : limiteDeLinhas
              ? 'limite de linhas'
              : escondeX && transbordaX && textoPassaX
                ? `overflow-x ${estilo.overflowX}, ${atual.scrollWidth} > ${atual.clientWidth} px`
                : escondeY && transbordaY && textoPassaY
                  ? `overflow-y ${estilo.overflowY}, ${atual.scrollHeight} > ${atual.clientHeight} px`
                  : null
          if (motivo) {
            cortes.push(`${nome}: cortado por ${seletor(atual)} (${motivo})`)
            cortado = true
            break
          }
          if ((escondeX && transbordaX) || (escondeY && transbordaY))
            escondemSemCortar.add(seletor(atual))
        }
        /* Sem ancestral que corte, o texto que sai da janela também é cortado (a rolagem não o pega se o corpo esconde o excesso). */
        if (!cortado && (esquerda < -folga || direita > larguraDaJanela + folga)) {
          cortes.push(
            `${nome}: o texto sai da janela (de ${Math.round(esquerda)} a ${Math.round(direita)} px,` +
              ` janela de ${larguraDaJanela} px)`
          )
        }
      }

      /* Sobreposição: pares de textos, um sem conter o outro. */
      let pares = 0
      const sobreposicoes: { par: string; descricao: string }[] = []
      for (let i = 0; i < medidos.length; i += 1) {
        for (let j = i + 1; j < medidos.length; j += 1) {
          const a = medidos[i]!
          const b = medidos[j]!
          if (a.elemento.contains(b.elemento) || b.elemento.contains(a.elemento)) continue
          pares += 1
          let achou: string | null = null
          for (const la of a.linhas) {
            for (const lb of b.linhas) {
              const x = Math.min(la.right, lb.right) - Math.max(la.left, lb.left)
              const y = Math.min(la.bottom, lb.bottom) - Math.max(la.top, lb.top)
              if (x > folga && y > folga) {
                achou = `${Math.round(x * 10) / 10} × ${Math.round(y * 10) / 10} px`
                break
              }
            }
            if (achou) break
          }
          if (achou) {
            const par = `${seletor(a.elemento)} + ${seletor(b.elemento)}`
            sobreposicoes.push({
              par,
              descricao: `"${trecho(a.texto)}" e "${trecho(b.texto)}" (${par}) se cruzam em ${achou}`,
            })
          }
        }
      }

      return {
        scrollWidth: raiz.scrollWidth,
        clientWidth: larguraDaJanela,
        rolagemDoEscopo:
          base === document.body
            ? null
            : {
                seletor: seletor(base),
                scrollWidth: base.scrollWidth,
                clientWidth: base.clientWidth,
              },
        passamDaJanela,
        textos: medidos.length,
        pares,
        deFora,
        cortes,
        escondemSemCortar: Array.from(escondemSemCortar),
        sobreposicoes,
      }
    },
    { escopo, folga: FOLGA }
  )
}

/* Espera as fontes e as animações finitas da página (as infinitas não terminam). */
export async function esperarAssentar(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      document
        .getAnimations()
        .filter((animacao) => animacao.effect?.getTiming().iterations !== Infinity)
        .map((animacao) => animacao.finished.catch(() => undefined))
    )
  })
}
