import { expect, it } from 'vitest'
import {
  AVISOS_DO_EDITAL,
  ERRO_DO_NUMERO,
  ERROS_DO_ARQUIVO,
  FORA_DO_AR,
  FRASE_DO_DOWNLOAD_FORA,
  nomeDoEdital,
  TEXTOS_DA_CONFIRMACAO,
  TEXTOS_DA_TELA,
  TEXTOS_DO_ENVIO,
  TEXTOS_NO_SITE,
} from './conteudo'

/* A tabela do D9 da change edital-como-arquivo, escrita aqui de novo: os textos esperam o aval do Gabriel. */
it('no site e no download', () => {
  expect(TEXTOS_NO_SITE.botao).toBe('Baixar o edital (PDF)')
  expect(TEXTOS_NO_SITE.linha('02/2026', '1,2 MB', 'para-consulta')).toBe(
    'Edital 02/2026, para consulta · 1,2 MB'
  )
  expect(TEXTOS_NO_SITE.linha('02/2026', '1,2 MB', 'inscricoes-abertas')).toBe(
    'Edital 02/2026 · 1,2 MB'
  )
  expect(TEXTOS_NO_SITE.nomeAcessivel('02/2026', '1,2 MB')).toBe(
    'Baixar o edital (PDF): Edital 02/2026, 1,2 MB'
  )
  expect(TEXTOS_NO_SITE.indisponivel).toBe(
    'Não foi possível conferir agora se há um edital para baixar.'
  )
  expect(FRASE_DO_DOWNLOAD_FORA).toBe(
    'Não foi possível baixar o edital agora. Tente de novo em alguns minutos.'
  )
})

it('na tela do painel', () => {
  const { enviar, noSite, aEspera, ...comuns } = TEXTOS_DA_TELA
  expect(comuns).toEqual({
    titulo: 'Processo seletivo',
    subtitulo: 'O edital, o cronograma e as inscrições que o site mostra.',
    baixar: 'Baixar o PDF',
  })
  expect(enviar).toEqual({
    titulo: 'Enviar um edital',
    numero: 'Número do edital',
    ajudaDoNumero: 'Dois números, a barra e o ano, como 02/2026.',
    arquivo: 'Escolher o PDF',
    ajudaDoArquivo:
      'Até 3,5 MB, sem senha. O arquivo vai para o site como está: confira se ele não traz telefone, e-mail pessoal ou documento de alguém. O nome de quem fez o arquivo pode ir junto, nas propriedades dele.',
    botao: 'Enviar e revisar',
    nota: 'Nada vai ao site agora: a próxima tela mostra como fica.',
    comUmAEspera: 'O arquivo novo entra no lugar do que está à espera.',
  })
  expect(nomeDoEdital('02/2026')).toBe('Edital 02/2026')
  expect({ ...noSite, dados: noSite.dados('1,2 MB') }).toEqual({
    titulo: 'No site',
    vazio: 'Nenhum edital no site.',
    dados: 'PDF, 1,2 MB',
    tirarDoAr: 'Tirar do ar',
  })
  expect({ ...aEspera, dados: aEspera.dados('900 KB') }).toEqual({
    titulo: 'À espera',
    dados: 'PDF, 900 KB. Ainda não está no site.',
    revisar: 'Revisar e publicar',
    descartar: 'Descartar',
  })
})

it('nas três confirmações', () => {
  const { publicar } = TEXTOS_DA_CONFIRMACAO
  expect({
    ...publicar,
    noLugarDe: publicar.noLugarDe('02/2026'),
    baixarOQueSai: publicar.baixarOQueSai('02/2026'),
    inscricoes: publicar.inscricoes({ estado: 'fechado' }),
  }).toEqual({
    pergunta: 'Publicar este edital?',
    voceVai: 'Você vai publicar',
    efeito:
      'Ele passa a aparecer na página do processo seletivo, para qualquer pessoa, assim. Toque no botão para conferir o arquivo:',
    noLugarDe:
      'Ele entra no lugar do Edital 02/2026, que é apagado do portal. Guarde uma cópia, se precisar dele.',
    baixarOQueSai: 'Baixar o Edital 02/2026',
    inscricoes:
      'A página continua dizendo que as inscrições estão fechadas. Este passo não abre inscrição.',
    cancelar: 'Cancelar',
    botao: 'Publicar',
  })
  expect(TEXTOS_DA_CONFIRMACAO['tirar-do-ar']).toEqual({
    pergunta: 'Tirar este edital do ar?',
    voceVai: 'Você vai tirar do ar',
    efeito:
      'Ele sai da página do processo seletivo, e o arquivo é apagado do portal. Não há volta: guarde uma cópia, se precisar dele.',
    limite:
      'Pelo endereço antigo, o arquivo ainda pode abrir por cerca de 2 minutos. Quem já baixou continua com a cópia.',
    baixar: 'Baixar o PDF',
    cancelar: 'Cancelar',
    botao: 'Tirar do ar',
  })
  expect(TEXTOS_DA_CONFIRMACAO.descartar).toEqual({
    pergunta: 'Descartar este edital?',
    voceVai: 'Você vai descartar',
    efeito:
      'O arquivo é apagado do portal, e não há volta. Ele não chegou ao site, e o site não muda.',
    cancelar: 'Cancelar',
    botao: 'Descartar',
  })
})

it('nos avisos e nos erros', () => {
  expect(AVISOS_DO_EDITAL).toEqual({
    publicado: 'Edital publicado.',
    'publicado-sem-apagar':
      'Edital publicado. O arquivo do anterior ainda não foi apagado. O site não o oferece mais, e o portal tenta de novo na próxima mudança do edital, a partir de amanhã. Se ele traz dado de alguém, avise quem cuida do portal.',
    'fora-do-ar': 'Edital fora do ar. O arquivo foi apagado.',
    'fora-do-ar-sem-apagar':
      'Edital fora do ar. O arquivo ainda não foi apagado. O site não o oferece mais, e o portal tenta de novo na próxima mudança do edital, a partir de amanhã. Se ele traz dado de alguém, avise quem cuida do portal.',
    descartado: 'Edital descartado.',
    'descartado-sem-apagar':
      'Edital descartado. O arquivo ainda não foi apagado. Ele não chegou ao site, e o portal tenta de novo na próxima mudança do edital, a partir de amanhã. Se ele traz dado de alguém, avise quem cuida do portal.',
    'nao-feito': 'Não foi possível fazer isso agora. Tente de novo em alguns minutos.',
    'sem-confirmacao':
      'Não recebemos a confirmação. Confira a situação do edital antes de tentar de novo.',
    'mudou-antes':
      'O edital mudou depois que você abriu a tela, e este pedido não fez nada. Confira como está agora.',
    'nao-vale': 'Este passo não vale agora. Confira como está o edital.',
  })
  expect(ERRO_DO_NUMERO).toBe('Informe o número assim: 02/2026.')
  expect(ERROS_DO_ARQUIVO).toEqual({
    'sem-arquivo': 'Escolha o PDF do edital.',
    vazio: 'Este arquivo está vazio. Escolha outro.',
    'grande-demais':
      'Este arquivo passa de 3,5 MB. Salve o PDF de novo com qualidade menor, ou a partir do texto em vez do documento escaneado.',
    'nao-e-pdf': 'Este arquivo não é um PDF, mesmo que o nome termine em .pdf.',
    cortado: 'Este PDF está incompleto. Baixe ou salve o arquivo de novo e envie outra vez.',
    'com-protecao': 'Este PDF tem senha ou proteção. Salve uma cópia sem ela e envie outra vez.',
    'com-programa':
      'Este PDF tem um programa, um formulário ou um arquivo dentro. Salve uma cópia simples, só com as páginas, e envie outra vez.',
  })
})

/* A tabela do D9 da change estado-das-inscricoes. */
it('como estão as inscrições, na confirmação de publicar', () => {
  const { inscricoes } = TEXTOS_DA_CONFIRMACAO.publicar
  const ate = { fim: '2026-08-21' }
  expect([
    inscricoes({ estado: 'marcado', datas: { inicio: '2026-08-14' } }),
    inscricoes({ estado: 'aberto', datas: ate }),
    inscricoes({ estado: 'encerrado', datas: ate }),
    inscricoes({ estado: 'indisponivel' }),
  ]).toEqual([
    'As inscrições abrem sozinhas em 14/08/2026. Este passo não muda isso.',
    'A página está com as inscrições abertas até 21/08/2026. Este passo não muda isso.',
    'As inscrições terminaram em 21/08/2026. Este passo não abre inscrição.',
    'Não foi possível conferir agora como estão as inscrições. Este passo não muda isso.',
  ])
})

/* Frases que o painel e o site já usam. Só a de `invalida` é desta tela. */
it('no que a tabela não previu', () => {
  expect(FORA_DO_AR).toEqual({
    titulo: 'Não foi possível conferir agora se há um edital para baixar.',
    texto: 'Tente de novo em alguns minutos.',
    tentarDeNovo: 'Tentar de novo',
  })
  expect(TEXTOS_DO_ENVIO).toEqual({
    enviando: 'Salvando',
    escolherDeNovo: 'Escolha o PDF do edital.',
    avisos: {
      invalida: 'Confira os campos destacados antes de enviar.',
      recusada: 'Não foi possível fazer isso agora. Tente de novo em alguns minutos.',
      'sem-confirmacao':
        'Não recebemos a confirmação. Confira a situação do edital antes de tentar de novo.',
    },
  })
})
