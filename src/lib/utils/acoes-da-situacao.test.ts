import { expect, it } from 'vitest'
import { ACOES_DA_SITUACAO, avisoDaMudanca } from './acoes-da-situacao'
import { avisoDoEndereco } from './painel-publicado'

/* Change publicar-eventos, D7. As frases são conferidas nos testes de cada seção. */
it('o aviso de cada ação e de cada falha, e as duas seções o mostram', () => {
  const vistos = ACOES_DA_SITUACAO.map((acao) => [acao, avisoDaMudanca(acao, { ok: true })])
  expect(vistos).toEqual([
    ['publicar', 'publicada'],
    ['tirar-do-ar', 'fora-do-ar'],
    ['arquivar', 'arquivada'],
    ['restaurar', 'restaurada'],
  ])
  const FALHAS = [
    ['conflito', 'mudou-antes'],
    ['recusada', 'nao-feito'],
    ['invalida', 'nao-feito'],
    /* O banco pode ter gravado: o aviso não diz que nada foi feito. */
    ['indisponivel', 'sem-confirmacao'],
  ] as const
  for (const acao of ACOES_DA_SITUACAO)
    for (const [motivo, aviso] of FALHAS)
      expect(avisoDaMudanca(acao, { ok: false, motivo }), `${acao}, ${motivo}`).toBe(aviso)
  for (const [, aviso] of [...vistos, ...FALHAS])
    for (const secao of ['noticias', 'eventos'] as const)
      expect(avisoDoEndereco(secao, aviso)).toBe(aviso)
})
