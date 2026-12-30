import { afterEach, describe, expect, it, vi } from 'vitest'
import { conferirAlteracao } from '@/lib/supabase/contrato-de-escrita'
import { AVISOS_DO_FORMULARIO } from './conteudo'
import {
  ROTULO_DA_CATEGORIA,
  avisoDaLista,
  categoriaDaBusca,
  conferirFormulario,
  contagemDaLista,
  ehCategoriaDaNoticia,
  ehVersao,
  enderecoDaCategoria,
  estadoDaEdicao,
  estadoDaNoticiaNova,
  formatarDataDaNoticia,
  hojeEmBrasilia,
  linhaDaDataEFonte,
  situacaoDaNoticia,
  valoresDigitados,
} from './regras'
import type { ListaDoPainel, NoticiaDaLista } from './tipos'

/* A regra pura das notícias (change pagina-noticias, D5 e D6). */
afterEach(() => {
  vi.unstubAllEnvs()
})

describe('a data do cartão', () => {
  it.each([
    ['2026-08-10', '10 ago 2026'],
    ['2026-08-02', '02 ago 2026'],
    ['2026-01-01', '01 jan 2026'],
    ['2026-12-31', '31 dez 2026'],
  ])('%s vira %s', (data, esperado) => {
    expect(formatarDataDaNoticia(data)).toBe(esperado)
  })

  it.each(['America/Sao_Paulo', 'Pacific/Honolulu', 'Asia/Tokyo', 'UTC'])(
    'não muda de dia no fuso %s',
    (fuso) => {
      vi.stubEnv('TZ', fuso)
      expect(formatarDataDaNoticia('2026-08-10')).toBe('10 ago 2026')
    }
  )

  it.each(['', '10/08/2026', '2026-13-01', '2026-8-1'])(
    '%j fora do formato volta como veio',
    (d) => {
      expect(formatarDataDaNoticia(d)).toBe(d)
    }
  )

  it('com fonte, "data · fonte"; sem fonte, só a data', () => {
    expect(linhaDaDataEFonte('2026-08-10', 'Diretoria de Comunicação')).toBe(
      '10 ago 2026 · Diretoria de Comunicação'
    )
    expect(linhaDaDataEFonte('2026-08-10', null)).toBe('10 ago 2026')
  })
})

describe('a categoria', () => {
  it('os rótulos provisórios da Q3 (b)', () => {
    expect(ROTULO_DA_CATEGORIA).toEqual({
      liga: 'Notícias da liga',
      paliativos: 'Paliativos no geral',
    })
  })

  it.each([
    ['liga', 'liga'],
    ['paliativos', 'paliativos'],
    ['Liga', undefined],
    ['outra', undefined],
    ['', undefined],
    [undefined, undefined],
  ] as const)('?categoria=%j escolhe %j', (valor, esperado) => {
    expect(categoriaDaBusca(valor)).toBe(esperado)
  })

  it('categoria repetida no endereço é "Todas"', () => {
    expect(categoriaDaBusca(['liga', 'paliativos'])).toBeUndefined()
  })

  it('só os dois códigos são categoria', () => {
    expect(ehCategoriaDaNoticia('liga')).toBe(true)
    expect(ehCategoriaDaNoticia(' liga')).toBe(false)
    expect(ehCategoriaDaNoticia(null)).toBe(false)
  })
})

/* O endereço de cada opção do filtro, e do "Tentar de novo" (rodada 5, D5). */
describe('o endereço da categoria', () => {
  it.each([
    [undefined, '/noticias'],
    ['liga', '/noticias?categoria=liga'],
    ['paliativos', '/noticias?categoria=paliativos'],
  ] as const)('%j leva a %s', (categoria, endereco) => {
    expect(enderecoDaCategoria(categoria)).toBe(endereco)
  })
})

/* O contrato da escrita repete os códigos, porque `lib` não importa de `features`. */
it('o contrato da escrita aceita as categorias da página, e nenhuma outra', () => {
  const codigos = Object.keys(ROTULO_DA_CATEGORIA)
  expect(codigos).toHaveLength(2)
  expect(
    [...codigos, 'outra'].filter((categoria) => conferirAlteracao('noticias', { categoria }).aceito)
  ).toEqual(codigos)
})

/* ---------- O painel (change painel-de-noticias, D3 e D8) ------------------------------- */

const CERTOS = {
  titulo: 'Título',
  categoria: 'liga',
  resumo: 'Resumo',
  data_noticia: '2031-06-10',
  fonte: 'Comunicação da UnB',
  link_externo: 'https://exemplo.org/a',
}
const SEM_ERRO = Object.fromEntries(Object.keys(CERTOS).map((campo) => [campo, null]))

describe('o que vai ao banco', () => {
  it('os seis campos, sem os espaços das pontas', () => {
    const comEspacos = Object.fromEntries(
      Object.entries(CERTOS).map(([campo, valor]) => [campo, ` \n${valor}\t `])
    ) as typeof CERTOS
    expect(conferirFormulario(comEspacos)).toEqual({ aceito: true, conteudo: CERTOS })
  })

  it('a fonte e o link vazios, ou só com espaços, viram nulo', () => {
    for (const vazio of ['', '   '])
      expect(conferirFormulario({ ...CERTOS, fonte: vazio, link_externo: vazio })).toEqual({
        aceito: true,
        conteudo: { ...CERTOS, fonte: null, link_externo: null },
      })
  })

  it('só os seis saem do pedido, e um arquivo no lugar do texto é vazio', () => {
    const formulario = new FormData()
    for (const [campo, valor] of Object.entries({ ...CERTOS, publicado: 'true', id: 'x' }))
      formulario.set(campo, valor)
    expect(valoresDigitados(formulario)).toEqual(CERTOS)
    formulario.set('titulo', new Blob(['x']), 'x.txt')
    expect(valoresDigitados(formulario)).toEqual({ ...CERTOS, titulo: '' })
  })

  it('a quebra de linha que o navegador envia dobrada conta um caractere, como na tela', () => {
    const resumo = 'x\n'.repeat(249) + 'xx'
    expect(resumo).toHaveLength(500)
    expect(
      conferirFormulario({ ...CERTOS, resumo: resumo.replaceAll('\n', '\r\n') })
    ).toMatchObject({ aceito: true, conteudo: { resumo } })
  })
})

describe('o erro de cada campo', () => {
  it.each([
    ['titulo', '', 'Campo obrigatório.'],
    ['titulo', '   ', 'Campo obrigatório.'],
    ['titulo', 'x'.repeat(201), 'Use até 200 caracteres.'],
    ['resumo', '', 'Campo obrigatório.'],
    ['resumo', ' \r\n ', 'Campo obrigatório.'],
    ['resumo', 'x'.repeat(501), 'Use até 500 caracteres.'],
    ['fonte', 'x'.repeat(121), 'Use até 120 caracteres.'],
    ['link_externo', 'https://'.padEnd(2_001, 'x'), 'Use até 2.000 caracteres.'],
    ['link_externo', 'http://exemplo.org', 'Informe um endereço completo, começando com https://.'],
    [
      'link_externo',
      'javascript:alert(1)',
      'Informe um endereço completo, começando com https://.',
    ],
    ['categoria', '', 'Escolha uma categoria.'],
    ['categoria', 'outra', 'Escolha uma categoria.'],
    ['data_noticia', '', 'Campo obrigatório.'],
    ['data_noticia', '2031-02-30', 'Informe uma data que existe.'],
    ['data_noticia', '10/06/2031', 'Informe uma data que existe.'],
  ])('%s = %j: só ele, com a frase', (campo, valor, frase) => {
    expect(conferirFormulario({ ...CERTOS, [campo]: valor })).toEqual({
      aceito: false,
      erros: { ...SEM_ERRO, [campo]: frase },
    })
  })

  it.each([
    ['titulo', 'x'.repeat(200)],
    ['resumo', 'x'.repeat(500)],
    ['fonte', 'x'.repeat(120)],
    ['link_externo', 'https://'.padEnd(2_000, 'x')],
    ['data_noticia', '2032-02-29'],
  ])('%s no limite passa', (campo, valor) => {
    expect(conferirFormulario({ ...CERTOS, [campo]: valor }).aceito).toBe(true)
  })
})

it('as frases de quando não salva são as do design, uma para cada aviso', () => {
  const naoSalvou = 'Não foi possível salvar agora. Tente de novo em alguns minutos.'
  expect(AVISOS_DO_FORMULARIO).toEqual({
    invalida: 'Confira os campos destacados antes de salvar.',
    conflito:
      'Outra pessoa salvou esta notícia antes de você. Nada do que você escreveu foi gravado.',
    'sem-confirmacao':
      'Não recebemos a confirmação. Olhe a lista antes de tentar de novo: a notícia pode ter sido salva.',
    indisponivel: naoSalvou,
    recusada: naoSalvou,
    'sem-origem': naoSalvou,
  })
})

describe('o dia de hoje em Brasília', () => {
  it.each([
    /* 22h00 de 31 de dezembro em Brasília: em UTC, já é 1º de janeiro. */
    ['2027-01-01T01:00:00Z', '2026-12-31'],
    ['2027-01-01T02:59:59Z', '2026-12-31'],
    ['2027-01-01T03:00:00Z', '2027-01-01'],
    /* No horário de verão de 2018, Brasília estava duas horas atrás de UTC. */
    ['2018-12-01T02:00:00Z', '2018-12-01'],
  ])('%s é %s, em qualquer fuso do servidor', (instante, dia) => {
    for (const fuso of ['UTC', 'Asia/Tokyo', 'Pacific/Honolulu']) {
      vi.stubEnv('TZ', fuso)
      expect(hojeEmBrasilia(new Date(instante)), fuso).toBe(dia)
    }
  })
})

it('o começo do formulário: vazio, com a data de hoje; ou com a notícia aberta', () => {
  expect(estadoDaNoticiaNova('2026-12-31')).toEqual({
    valores: {
      titulo: '',
      categoria: '',
      resumo: '',
      data_noticia: '2026-12-31',
      fonte: '',
      link_externo: '',
    },
    versao: '',
    erros: SEM_ERRO,
    aviso: null,
  })
  const noticia = { id: 'x', valores: CERTOS, situacao: 'rascunho', versao: 'v' } as const
  expect(estadoDaEdicao(noticia)).toEqual({
    valores: CERTOS,
    versao: 'v',
    erros: SEM_ERRO,
    aviso: null,
  })
})

it.each([
  [false, false, 'rascunho'],
  [true, false, 'publicada'],
  [true, true, 'arquivada'],
  [false, true, 'arquivada'],
])('publicado %j e arquivado %j: %s', (publicado, arquivado, situacao) => {
  expect(situacaoDaNoticia({ publicado, arquivado })).toBe(situacao)
})

it('o aviso da lista vem de uma lista fechada', () => {
  expect(avisoDaLista('rascunho-salvo')).toBe('rascunho-salvo')
  expect(avisoDaLista('alteracoes-salvas')).toBe('alteracoes-salvas')
  for (const outro of [
    '',
    'Rascunho-salvo',
    'toString',
    '<b>oi</b>',
    undefined,
    ['rascunho-salvo'],
  ])
    expect(avisoDaLista(outro)).toBeNull()
})

it('a versão tem a forma da data do banco', () => {
  for (const certa of ['2031-06-10T12:00:00+00:00', '2031-06-10T12:00:00.123456+00:00'])
    expect(ehVersao(certa), certa).toBe(true)
  for (const outra of ['', 'now', 'infinity', '2031-06-10', '2031-06-10T12:00:00', null, 7])
    expect(ehVersao(outra), String(outra)).toBe(false)
})

describe('a contagem embaixo do título da lista', () => {
  const NOTICIA: NoticiaDaLista = {
    id: '1',
    titulo: 'Uma notícia',
    categoria: null,
    fonte: null,
    temLink: false,
    situacao: 'rascunho',
  }
  const comItens = (quantos: number, total = quantos): ListaDoPainel => ({
    situacao: 'disponivel',
    itens: Array.from({ length: quantos }, () => NOTICIA),
    total,
  })
  it.each([
    ['de nenhuma', comItens(0), '0 itens nesta seção'],
    ['de uma', comItens(1), '1 item nesta seção'],
    ['de todas as que aparecem', comItens(100), '100 itens nesta seção'],
    [
      'de mais do que aparece',
      comItens(100, 101),
      '101 itens nesta seção · Mostrando as 100 mais novas.',
    ],
    ['do que não se leu', { situacao: 'indisponivel' } as const, undefined],
  ])('%s', (_, lista, frase) => {
    expect(contagemDaLista(lista)).toBe(frase)
  })
})
