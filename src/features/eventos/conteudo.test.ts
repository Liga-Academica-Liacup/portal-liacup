import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { montarMetadados } from '@/lib/utils/metadados'
import * as conteudo from './conteudo'
import { CONTEUDO_DOS_EVENTOS } from './conteudo'

/* Os textos provisórios da página (Q3 (a) e Q5 (a) do Portão 1 da pagina-eventos). */
describe('os textos da página de Eventos', () => {
  it('são os aprovados no Portão 1, literais', () => {
    expect(CONTEUDO_DOS_EVENTOS).toEqual({
      sobretitulo: 'Eventos',
      titulo: 'Agenda da Liga',
      abas: {
        rotulo: 'Escolher entre próximos e anteriores',
        proximos: 'Próximos',
        anteriores: 'Anteriores',
      },
      blocoDaInicial: {
        sobretitulo: 'Agenda',
        titulo: 'Próximos eventos',
        tituloSemProximos: 'Últimos eventos',
        apoio:
          'Roda de conversa, Cine Paliativo, ações na Semana Universitária da UnB e discussões de artigos.',
        verAgenda: 'Ver agenda completa',
      },
      inscricao: 'Inscrição prévia',
      abreEmNovaAba: '(abre em nova aba)',
      estadosDaLista: {
        semProximos: {
          titulo: 'Nosso próximo encontro está sendo preparado.',
          texto: 'Enquanto isso, acompanhe a Liga no Instagram @liacup.unb.',
        },
        semAnteriores: {
          titulo: 'Nenhum evento anterior por aqui ainda.',
          texto: 'Os encontros da Liga que já aconteceram vão aparecer aqui.',
        },
        indisponivel: {
          titulo: 'Não conseguimos carregar os eventos agora.',
          texto: 'Tente de novo em alguns minutos.',
        },
        acoes: {
          instagram: 'Acompanhar no Instagram',
          verProximos: 'Ver os próximos eventos',
          tentarDeNovo: 'Tentar de novo',
        },
      },
    })
  })

  /* Lê o documento da liga: palavra trocada aqui ou lá deixa o teste vermelho. */
  it('o apoio e a frase sem eventos são os do conteudo-institucional.md §2.0, letra por letra', () => {
    const documento = readFileSync(
      join(process.cwd(), 'docs/conteudo-institucional.md'),
      'utf8'
    ).normalize('NFC')
    const secao = documento.split(/^### /m).find((parte) => parte.startsWith('2.0 '))
    const agenda = secao?.split('**Agenda, bloco "Próximos eventos"')[1] ?? ''
    const apoio = /^- Texto de apoio, da revisão da liga: "([^"]+)"/m.exec(agenda)?.[1]
    const semEventos = /^> (.+?)\r?$/m.exec(agenda)?.[1]
    expect(CONTEUDO_DOS_EVENTOS.blocoDaInicial.apoio).toBe(apoio)
    const { titulo, texto } = CONTEUDO_DOS_EVENTOS.estadosDaLista.semProximos
    expect(`${titulo} ${texto}`).toBe(semEventos)
  })

  it('o que a página entrega ao buscador', () => {
    const metadados = montarMetadados('/eventos')
    expect(metadados.title).toEqual({ absolute: 'Eventos · LIACUP' })
    expect(metadados.description).toBe(
      'Roda de conversa, Cine Paliativo, ações na Semana Universitária da UnB e discussões de artigos.'
    )
    expect(metadados.alternates?.canonical).toBe('/eventos')
  })
})

/* A tabela do D9 da change painel-de-eventos, copiada à mão, com os textos comuns às notícias que estas telas já usam. */
const DO_PAINEL = [
  ...['Eventos', 'Novo evento', 'Evento', 'Quando', 'Data', 'Local', 'Próximos', 'Anteriores'],
  ...['Título', 'Tipo', 'Descrição', 'Observação'],
  ...['Novo item · Eventos', 'Editar Eventos', 'Evento arquivado'],
  ...['Hora de início', 'Hora de fim', 'Link de inscrição (URL)'],
  'Por exemplo, Roda de conversa ou Cine Paliativo.',
  'Sem hora, o site mostra só o dia. 00h00 vale como sem hora informada.',
  'No mesmo dia do início. Se o evento dura mais de um dia, crie um evento para cada dia.',
  'Pode ter o nome de quem vai falar no evento. Nunca telefone nem dado de paciente.',
  'Uma linha curta, como Aberto ao público.',
  'Se preenchido, o site mostra o link de inscrição enquanto o evento não passa.',
  'Sem hora informada',
  'Informe uma hora que existe.',
  'O fim precisa ser depois do início, no mesmo dia. Mude a hora ou deixe o fim em branco.',
  'Informe a hora de início ou apague a de fim.',
  'O fim gravado é 23 de agosto de 2027, às 12h00, e este formulário só guarda o fim no mesmo dia do início. Informe outra hora de fim ou marque a caixa para apagar.',
  'Há um fim gravado, 22 de agosto de 2027, às 21h00, e nenhuma hora de início. Informe as duas horas ou marque a caixa para apagar o fim.',
  'Há um fim gravado que esta tela não consegue mostrar. Informe a hora de fim ou marque a caixa para apagar.',
  /* O começo da de cima, sozinho no arquivado. */
  'Há um fim gravado que esta tela não consegue mostrar.',
  'Apagar o fim gravado',
  ...['Rascunho', 'Publicado', 'Arquivado'],
  'Ao salvar, o evento fica como rascunho. Quem visita o site não vê.',
  'Este evento está no site. Ao salvar, a mudança vale para lá também, mas pode demorar a aparecer.',
  'Este evento está arquivado. Aqui, ele só pode ser lido.',
  ...['Nenhum evento ainda.', 'Nenhum evento encontrado.'],
  'Mude o texto ou a situação, ou veja todos.',
  ...['Ver todos os eventos', 'Mostrando os 100 de data mais distante no futuro.'],
  'Este evento mudou depois que você o abriu, e este envio não foi gravado. Se você já tinha tentado salvar, a mudança pode ser a sua.',
  'Não recebemos a confirmação. Olhe a lista antes de tentar de novo: o evento pode ter sido salvo.',
  /* Os das notícias, sem mudança. */
  ...['Campo obrigatório.', 'Informe uma data que existe.'],
  'Informe um endereço completo, começando com https://.',
  'Confira os campos destacados antes de salvar.',
  'Não recebemos a confirmação. A mudança pode ter sido salva: abra a versão salva antes de tentar de novo.',
  'Não foi possível salvar agora. Tente de novo em alguns minutos.',
  'Escreva mais do título para achar os outros.',
  ...['Rascunho salvo.', 'Alterações salvas.'],
  ...['Situação', 'Todas', 'Editar', 'Abrir', 'Buscar…', 'Buscar pelo título', 'Buscar'],
  'Um formulário por seção: os campos carregam o item selecionado.',
  ...['Criando um novo item', 'Editando um item existente', 'https://…', '(opcional)'],
  ...['Salvar', 'Salvando', 'Cancelar', 'Abrir a versão salva', 'Voltar à lista'],
  /* Do site. */
  'Não conseguimos carregar os eventos agora.',
  ...['Tente de novo em alguns minutos.', 'Tentar de novo'],
]

const textosDe = (valor: unknown): string[] => {
  if (typeof valor === 'string') return [valor]
  if (typeof valor !== 'object' || valor === null) return []
  return Object.values(valor).flatMap(textosDe)
}

it('os textos do painel são os do D9, sem nenhum a mais nem a menos', () => {
  /* O arquivo inteiro, menos os do site: texto novo entra sozinho. */
  const doPainel = Object.entries(conteudo).filter(([nome]) => nome !== 'CONTEUDO_DOS_EVENTOS')
  const { fraseDoFimGravado } = conteudo
  const frases = [
    fraseDoFimGravado({
      motivo: 'outro-dia',
      gravado: { dia: '23 de agosto de 2027', hora: '12h00' },
    }),
    fraseDoFimGravado({
      motivo: 'sem-inicio',
      gravado: { dia: '22 de agosto de 2027', hora: '21h00' },
    }),
    fraseDoFimGravado({ motivo: 'sem-inicio', gravado: null }),
  ]
  const daqui = [...textosDe(doPainel.map(([, valor]) => valor)), ...frases]
  expect([...new Set(daqui)].sort()).toEqual([...new Set(DO_PAINEL)].sort())
})
