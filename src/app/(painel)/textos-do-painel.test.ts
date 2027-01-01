/*
 * OS TEXTOS DA MOLDURA E DAS TELAS DE NOTÍCIAS DO PAINEL: os dos arquivos de conteúdo são os da tabela do D8 da change
 * painel-de-noticias, os da do D9 da publicar-noticias e os da do D9 da imagem-das-noticias, copiadas aqui à mão. Texto novo entra lá primeiro.
 * Os da moldura estão em ./textos-da-moldura.ts, e nenhuma feature os escreve de volta. Os das telas de eventos são
 * comparados com o D9 da painel-de-eventos em features/eventos/conteudo.test.ts.
 *
 * O QUE ELE NÃO VÊ: se a cópia daqui é igual às tabelas dos design.md, que ele não lê; os outros textos da
 * feature `entrada`; e a frase escrita numa tela dentro de uma condição, de uma soma ou de uma variável do próprio
 * componente, ou num atributo que não seja aria-label, title, alt ou placeholder.
 */
import { globSync, readFileSync } from 'node:fs'
import ts from 'typescript'
import { expect, it } from 'vitest'
import { TEXTOS_DA_ENTRADA } from '@/features/entrada/conteudo'
import {
  AVISOS_DA_LISTA,
  AVISOS_DO_FORMULARIO,
  CONTEUDO_DAS_NOTICIAS,
  EFEITO_DO_PASSO,
  ERROS_DA_FOTO,
  ERROS_DOS_CAMPOS,
  EXPLICACAO_DA_SITUACAO,
  PASSO_QUE_NAO_VALE,
  ROTULO_DA_ACAO,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_BUSCA,
  TEXTOS_DA_CONFIRMACAO,
  TEXTOS_DA_FOTO,
  TEXTOS_DA_LISTA,
  TEXTOS_DO_FORMULARIO,
} from '@/features/noticias/conteudo'
import { ROTULO_DA_CATEGORIA } from '@/features/noticias/regras'
import { AVISO_SEM_CONTA } from '@/lib/utils/aviso-sem-conta'
import { TEXTOS_DA_MOLDURA } from './textos-da-moldura'

/* A tabela do D8, linha por linha, sem as três frases que o D9 trocou. */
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
  'Esta notícia está arquivada. Aqui, ela só pode ser lida.',
  /* Novo, nos erros de campo. */
  'Informe um endereço completo, começando com https://.',
  ...['Escolha uma categoria.', 'Informe uma data que existe.'],
  /* Novo, quando não salva. */
  'Não foi possível salvar agora. Tente de novo em alguns minutos.',
  'Não recebemos a confirmação. Olhe a lista antes de tentar de novo: a notícia pode ter sido salva.',
  'Abrir a versão salva',
  /* Proposto com os prints, à espera do aval. */
  ...['Escolha', '(opcional)', 'Notícia arquivada', 'Voltar à lista'],
]

/* A tabela do D9 da publicar-noticias, linha por linha, sem os que já estão acima. */
const D9 = [
  /* Protótipo e site. */
  ...['Buscar…', 'Todas', 'Ver todas as notícias', '(abre em nova aba)'],
  /* Ações. */
  ...['Publicar', 'Tirar do ar', 'Arquivar', 'Restaurar'],
  /* Busca. O aviso sobre nome de pessoa saiu da tela (Gabriel, 30/12/2026). */
  ...['Buscar pelo título', 'Buscar'],
  'Escreva mais do título para achar as outras.',
  ...['Nenhuma notícia encontrada.', 'Mude o texto ou a situação, ou veja todas.'],
  /* Confirmação: os títulos, o que vem antes do título da notícia e o efeito. */
  ...['Publicar esta notícia?', 'Tirar esta notícia do ar?', 'Arquivar esta notícia?'],
  ...['Você vai publicar', 'Você vai tirar do ar', 'Você vai arquivar'],
  'Ela passa a aparecer no site, para qualquer pessoa, como neste cartão. Depois, dá para tirar do ar.',
  'Ela sai do site e volta a ser rascunho. Quem está com a página aberta ainda a vê até recarregar, e cópias já feitas, como as de buscadores, não mudam.',
  'Ela sai do site e fica guardada nas arquivadas. Quem está com a página aberta ainda a vê até recarregar. Dá para restaurar, e ela volta como rascunho.',
  'Ela fica guardada nas arquivadas. Dá para restaurar, e ela volta como rascunho.',
  'Este passo não vale para ela agora. A situação desta notícia é:',
  /* Avisos na lista: deu certo e não deu. */
  'Notícia publicada. Confira no site, recarregando a página.',
  'Notícia fora do ar: ela voltou a ser rascunho. Confira no site, recarregando a página.',
  'Notícia arquivada. Ela não aparece no site.',
  'Notícia restaurada como rascunho.',
  'Não recebemos a confirmação. Confira a situação da notícia antes de tentar de novo.',
  'Esta notícia mudou depois que você a abriu, e este pedido não fez nada. Confira a situação dela antes de tentar de novo.',
  'Não foi possível fazer isso agora. Tente de novo em alguns minutos.',
  /* Formulário, com as duas da Q5. */
  'Revisar e publicar',
  '“Revisar e publicar” salva o rascunho e mostra como ele fica no site, antes de ir ao ar.',
  'Não recebemos a confirmação. A mudança pode ter sido salva: abra a versão salva antes de tentar de novo.',
  'Esta notícia mudou depois que você a abriu, e este envio não foi gravado. Se você já tinha tentado salvar, a mudança pode ser a sua.',
  'Esta notícia está no site. Ao salvar, a mudança vai para lá. Quem está com a página aberta só a vê depois de recarregar.',
]

/* A tabela do D9 da imagem-das-noticias, linha por linha. A do tamanho está no teste de baixo. */
const DA_FOTO = [
  ...['Imagem', 'Descrição da imagem', 'Escolher foto', 'Trocar a foto'],
  'JPG, PNG ou WebP. Se houver foto, a descrição é obrigatória.',
  'A foto pode ter até 3,5 MB. Com um arquivo maior que isso, a página pode perder o que você escreveu.',
  'Conte o que se vê, para quem não vê a foto: as pessoas, o lugar e o que acontece. Não escreva nomes. Exemplo: Estudantes conversam em roda numa sala de aula.',
  ...['Tirar a foto', 'Ao salvar, ela é apagada e não dá para recuperar.'],
  'Prévia da foto escolhida',
  'Este arquivo não é uma foto JPG, PNG ou WebP.',
  'Não conseguimos abrir esta foto. Escolha outra.',
  'Esta foto é grande demais. Escolha uma menor.',
  'Esta imagem tem movimento. Escolha uma foto parada.',
  ...['Descreva a foto.', 'Escolha a foto ou apague a descrição.'],
  'Escolha a foto de novo: o navegador não a guardou.',
  'Não foi possível guardar a foto agora, e nada foi salvo. Tente de novo em alguns minutos.',
]

/* A do D9 da painel-de-eventos, no que é das duas seções: o menu, o aviso e o da foto da notícia. */
const DOS_EVENTOS = [
  'Eventos',
  'Não foi possível conferir a sua conta agora, e nada foi salvo. O que você escreveu continua aqui: tente de novo em alguns minutos.',
  'Não usar esta foto',
]

/* Do D8 da edital-como-arquivo, só o item do menu. Os outros são comparados em features/edital/conteudo.test.ts. */
const DO_EDITAL = ['Processo seletivo']

const textosDe = (valor: unknown): string[] => {
  if (typeof valor === 'string') return [valor]
  if (typeof valor !== 'object' || valor === null) return []
  return Object.values(valor).flatMap(textosDe)
}

it('os dos arquivos de conteúdo são os do D8 e os dos dois D9, sem nenhum a mais nem a menos', () => {
  const { estadosDaLista, filtro, abreEmNovaAba } = CONTEUDO_DAS_NOTICIAS
  const daqui = textosDe([
    [TEXTOS_DA_MOLDURA, TEXTOS_DA_LISTA, TEXTOS_DO_FORMULARIO, AVISOS_DA_LISTA],
    [ROTULO_DA_SITUACAO, EXPLICACAO_DA_SITUACAO, ROTULO_DA_CATEGORIA, ROTULO_DA_ACAO],
    [TEXTOS_DA_BUSCA, TEXTOS_DA_CONFIRMACAO, EFEITO_DO_PASSO, PASSO_QUE_NAO_VALE],
    [AVISOS_DO_FORMULARIO, AVISO_SEM_CONTA, ERROS_DOS_CAMPOS],
    [TEXTOS_DA_FOTO, ERROS_DA_FOTO],
    [estadosDaLista.indisponivel, estadosDaLista.acoes.tentarDeNovo],
    [estadosDaLista.acoes.verTodas, filtro.todas, abreEmNovaAba],
    [TEXTOS_DA_ENTRADA.sair, TEXTOS_DA_ENTRADA.voltar, TEXTOS_DA_ENTRADA.entrouComo],
  ])
  expect([...new Set(daqui)].sort()).toEqual(
    [...D8, ...D9, ...DA_FOTO, ...DOS_EVENTOS, ...DO_EDITAL].sort()
  )
})

it('a contagem e o limite de cada campo dizem o número', () => {
  expect([0, 1, 2, 1234].map(TEXTOS_DA_LISTA.quantas)).toEqual([
    '0 itens nesta seção',
    '1 item nesta seção',
    '2 itens nesta seção',
    '1.234 itens nesta seção',
  ])
  expect([0, 1, 2, 1234].map(TEXTOS_DA_LISTA.encontradas)).toEqual([
    '0 itens encontrados',
    '1 item encontrado',
    '2 itens encontrados',
    '1.234 itens encontrados',
  ])
  expect(ERROS_DOS_CAMPOS.tamanho(200)).toBe('Use até 200 caracteres.')
})

const ATRIBUTOS_LIDOS = ['aria-label', 'title', 'alt', 'placeholder']

/* O que está escrito à mão num texto ou num modelo de texto, sem as variáveis dele. */
const escritoEm = (valor: ts.Expression): string => {
  if (ts.isStringLiteralLike(valor)) return valor.text
  if (!ts.isTemplateExpression(valor)) return ''
  return [valor.head, ...valor.templateSpans.map((parte) => parte.literal)]
    .map((parte) => parte.text)
    .join(' ')
}

/* As frases que uma tela escreve direto no HTML: texto do JSX, {'frase'} e os quatro atributos. Sem letra não é frase. */
const frasesSoltas = (codigo: string): string[] => {
  const achadas: string[] = []
  const visitar = (no: ts.Node): void => {
    let escrito = ''
    if (ts.isJsxText(no)) escrito = no.text
    else if (ts.isJsxExpression(no) && no.expression && !ts.isJsxAttribute(no.parent))
      escrito = escritoEm(no.expression)
    else if (ts.isJsxAttribute(no) && ATRIBUTOS_LIDOS.includes(no.name.getText())) {
      const valor = no.initializer
      const expressao = valor && ts.isJsxExpression(valor) ? valor.expression : valor
      escrito = expressao ? escritoEm(expressao) : ''
    }
    if (/\p{L}/u.test(escrito)) achadas.push(no.getText().trim().replace(/\s+/g, ' '))
    ts.forEachChild(no, visitar)
  }
  visitar(ts.createSourceFile('tela.tsx', codigo, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX))
  return achadas
}

it('o achador vê a frase solta em cada forma, e deixa passar o que não tem letra', () => {
  const formas: [string, string[]][] = [
    ['<p>Frase solta</p>', ['Frase solta']],
    ['<p>\n  O edital\n  saiu\n</p>', ['O edital saiu']],
    ['<p>frase solta</p>', ['frase solta']],
    ['<p>Faltam {dias} dias</p>', ['Faltam', 'dias']],
    ['<p>Abra <strong>o link</strong> agora</p>', ['Abra', 'o link', 'agora']],
    ['<p>Abra o link<br />e confira</p>', ['Abra o link', 'e confira']],
    ['<p>Abra; confira</p>', ['Abra; confira']],
    ['<p>Link = formulário</p>', ['Link = formulário']],
    ["<p>{'Frase solta'}</p>", ["{'Frase solta'}"]],
    ['<p>{`Faltam ${dias}`}</p>', ['{`Faltam ${dias}`}']],
    ['<p>{`${dias} dias`}</p>', ['{`${dias} dias`}']],
    ['<nav aria-label="Seções" />', ['aria-label="Seções"']],
    ['<a title="Abrir" />', ['title="Abrir"']],
    ['<img alt="Foto" />', ['alt="Foto"']],
    ['<input placeholder="Buscar" />', ['placeholder="Buscar"']],
    ["<a title={'Abrir'} />", ["title={'Abrir'}"]],
    ['<a title={`Abrir ${nome}`} />', ['title={`Abrir ${nome}`}']],
    /* Daqui para baixo, o que passa. */
    ["<p>{textos.x}{' '}{`${textos.x} `}</p>", []],
    ['<p>{`${dia}/${mes}`} · 2026</p>', []],
    ['<img alt="" title={textos.x} aria-label={`${a}: ${b}`} placeholder="…" />', []],
    ['<p className="texto" id={`campo-${id}`}>{/* Comentário. */}</p>', []],
  ]
  expect(formas.map(([trecho]) => [trecho, frasesSoltas(trecho)])).toEqual(formas)
})

it('nenhuma tela do painel escreve frase solta no HTML', () => {
  /* As pastas inteiras, e não uma lista: componente novo entra sozinho. */
  const telas = [
    'src/app/(painel)/**/*.tsx',
    'src/componentes/padroes/*.tsx',
    'src/features/noticias/componentes/*.tsx',
    'src/features/eventos/componentes/*.tsx',
    'src/features/edital/componentes/*.tsx',
    'src/features/processo-seletivo/componentes/*.tsx',
  ]
    .flatMap((onde) => globSync(onde))
    .filter((arquivo) => !arquivo.endsWith('.test.tsx'))
  expect(telas.length).toBeGreaterThan(25)
  /* Cada frase achada, com o arquivo dela. */
  const achadas = telas.flatMap((arquivo) =>
    frasesSoltas(readFileSync(arquivo, 'utf8')).map(
      (frase) => `${arquivo.replaceAll('\\', '/')}: ${frase}`
    )
  )
  expect(achadas).toEqual([])
})

/* Os da moldura valem para todas as seções (change painel-de-eventos, D2). O nome de uma seção é também o título da
   lista dela, e por isso fica de fora. */
it('nenhuma feature escreve de volta um texto da moldura', () => {
  const secoes: readonly string[] = [
    TEXTOS_DA_MOLDURA.noticias,
    TEXTOS_DA_MOLDURA.eventos,
    TEXTOS_DA_MOLDURA['processo-seletivo'],
  ]
  const textos = Object.values(TEXTOS_DA_MOLDURA).filter((texto) => !secoes.includes(texto))
  expect(textos).toHaveLength(5)
  const arquivos = globSync('src/features/**/*.{ts,tsx}').filter((a) => !/\.test\.tsx?$/.test(a))
  expect(arquivos.length).toBeGreaterThan(100)
  const achados = arquivos.flatMap((arquivo) => {
    const codigo = readFileSync(arquivo, 'utf8')
    const escritos = textos.filter((texto) =>
      [`'${texto}'`, `"${texto}"`, `\`${texto}\``, `>${texto}<`].some((forma) =>
        codigo.includes(forma)
      )
    )
    const nome = codigo.includes('TEXTOS_DA_MOLDURA') ? ['TEXTOS_DA_MOLDURA'] : []
    return [...escritos, ...nome].map((oQue) => `${arquivo.replaceAll('\\', '/')}: ${oQue}`)
  })
  expect(achados).toEqual([])
})
