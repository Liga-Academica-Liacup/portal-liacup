/*
 * OS TEXTOS DAS TELAS DE NOTÍCIAS DO PAINEL (change painel-de-noticias): os dos arquivos de conteúdo são os
 * da tabela do D8, copiada aqui à mão. Texto novo entra lá primeiro.
 *
 * O QUE ELE NÃO VÊ: se a cópia daqui é igual à tabela do design.md, que ele não lê; os outros textos da
 * feature `entrada`; e a frase escrita direto numa tela dentro de um atributo ou de uma expressão. O último
 * caso só acha a que está solta entre duas marcas do HTML.
 */
import { globSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { TEXTOS_DA_ENTRADA } from '@/features/entrada/conteudo'
import {
  AVISOS_DA_LISTA,
  AVISOS_DO_FORMULARIO,
  CONTEUDO_DAS_NOTICIAS,
  ERROS_DOS_CAMPOS,
  EXPLICACAO_DA_SITUACAO,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_LISTA,
  TEXTOS_DA_MOLDURA,
  TEXTOS_DO_FORMULARIO,
} from '@/features/noticias/conteudo'
import { ROTULO_DA_CATEGORIA } from '@/features/noticias/regras'

/* A tabela do D8, linha por linha. */
const D8 = [
  /* Protótipo. Os três primeiros são a marca do menu e o exemplo dentro do campo do link. */
  ...['LIACUP', 'Painel', 'https://…'],
  ...['Notícias', 'Nova notícia', 'Título', 'Categoria', 'Link', 'Com link', 'Editar'],
  ...['Sem link · card não clicável', 'Novo item · Notícias', 'Editar Notícias', 'Resumo', 'Data'],
  'Um formulário por seção: os campos carregam o item selecionado.',
  ...['Criando um novo item', 'Editando um item existente', 'Link de redirecionamento (URL)'],
  'Se preenchido, o card leva direto para este endereço.',
  ...['Salvar', 'Cancelar', 'Campo obrigatório.', 'Voltar ao site'],
  'Confira os campos destacados antes de salvar.',
  /* Do site. */
  ...['Notícias da liga', 'Paliativos no geral', 'Tentar de novo', 'Sair', 'Você entrou como'],
  ...['Não conseguimos carregar as notícias agora.', 'Tente de novo em alguns minutos.'],
  /* Novo, na moldura e na lista. */
  ...['Início', 'Abrir menu', 'Fechar menu', 'Situação', 'Rascunho', 'Publicada', 'Arquivada'],
  ...['Abrir', 'Nenhuma notícia ainda.', 'Mostrando as 100 mais novas.'],
  ...['Rascunho salvo.', 'Alterações salvas.'],
  /* Novo, no formulário. */
  ...[
    'Fonte',
    'Setor ou veículo, como Comunicação da UnB. Nunca o nome de uma pessoa.',
    'Salvando',
  ],
  'Ao salvar, a notícia fica como rascunho. Quem visita o site não vê.',
  'Esta notícia está no site. O que você salvar aparece lá em alguns minutos.',
  'Esta notícia está arquivada. Aqui, ela só pode ser lida.',
  /* Novo, nos erros de campo. */
  'Informe um endereço completo, começando com https://.',
  ...['Escolha uma categoria.', 'Informe uma data que existe.'],
  /* Novo, quando não salva. */
  'Não foi possível salvar agora. Tente de novo em alguns minutos.',
  'Não recebemos a confirmação. Olhe a lista antes de tentar de novo: a notícia pode ter sido salva.',
  'Outra pessoa salvou esta notícia antes de você. Nada do que você escreveu foi gravado.',
  'Abrir a versão salva',
  /* Proposto com os prints, à espera do aval. */
  ...['Escolha', '(opcional)', 'Notícia arquivada', 'Voltar à lista'],
]

const textosDe = (valor: unknown): string[] => {
  if (typeof valor === 'string') return [valor]
  if (typeof valor !== 'object' || valor === null) return []
  return Object.values(valor).flatMap(textosDe)
}

it('os dos arquivos de conteúdo são os do D8, sem nenhum a mais nem a menos', () => {
  const { estadosDaLista } = CONTEUDO_DAS_NOTICIAS
  const daqui = textosDe([
    [TEXTOS_DA_MOLDURA, TEXTOS_DA_LISTA, TEXTOS_DO_FORMULARIO, AVISOS_DA_LISTA],
    [ROTULO_DA_SITUACAO, EXPLICACAO_DA_SITUACAO, ROTULO_DA_CATEGORIA],
    [AVISOS_DO_FORMULARIO, ERROS_DOS_CAMPOS],
    [estadosDaLista.indisponivel, estadosDaLista.acoes.tentarDeNovo],
    [TEXTOS_DA_ENTRADA.sair, TEXTOS_DA_ENTRADA.voltar, TEXTOS_DA_ENTRADA.entrouComo],
  ])
  expect([...new Set(daqui)].sort()).toEqual([...D8].sort())
})

it('a contagem e o limite de cada campo dizem o número', () => {
  expect([0, 1, 2, 1234].map(TEXTOS_DA_LISTA.quantas)).toEqual([
    '0 itens nesta seção',
    '1 item nesta seção',
    '2 itens nesta seção',
    '1.234 itens nesta seção',
  ])
  expect(ERROS_DOS_CAMPOS.tamanho(200)).toBe('Use até 200 caracteres.')
})

it('nenhuma tela das notícias escreve frase solta no HTML', () => {
  const telas = [
    ...globSync('src/app/(painel)/**/*.tsx'),
    ...['AcaoDaNoticia', 'CamposDaNoticia', 'CartaoDeSalvar', 'FormularioDaNoticia'].map(
      (nome) => `src/features/noticias/componentes/${nome}.tsx`
    ),
    ...['ListaDoPainel', 'NoticiaArquivada', 'NoticiaForaDoAr', 'TabelaDeNoticias'].map(
      (nome) => `src/features/noticias/componentes/${nome}.tsx`
    ),
  ].filter((arquivo) => !arquivo.endsWith('.test.tsx'))
  expect(telas.length).toBeGreaterThan(12)
  for (const arquivo of telas) {
    const semComentario = readFileSync(arquivo, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    /* Texto solto entre duas marcas do HTML. */
    expect(semComentario.match(/>\s*[A-ZÀ-Ú][a-zà-ú]+[^<>{}=;]*<\//g) ?? [], arquivo).toEqual([])
  }
})
