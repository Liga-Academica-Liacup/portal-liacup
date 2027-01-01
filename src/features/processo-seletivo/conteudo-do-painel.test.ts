/* Os textos das inscrições no painel são os da tabela do D9 da change estado-das-inscricoes, copiada aqui à mão. Esperam o aval do Gabriel. */
import { globSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import {
  AVISOS_AO_SALVAR,
  AVISOS_DAS_INSCRICOES,
  ERROS_DOS_CAMPOS,
  FORA_DO_AR,
  ROTULOS_DOS_CAMPOS,
  TEXTOS_DA_CONFIRMACAO,
  TEXTOS_DA_SECAO,
} from './conteudo-do-painel'

const D9 = [
  ...['Cronograma e inscrições', 'No site', 'Rascunho', 'Salvar e revisar', 'Salvando'],
  'Você está vendo o rascunho salvo. Ele ainda não está no site.',
  'Você está vendo o que já está no site. Nada novo foi salvo.',
  'Você está vendo as datas do processo que terminou. O site não as mostra mais.',
  'Ainda não há nada salvo nem no site.',
  ...['Início das inscrições', 'Fim das inscrições', 'Hora do fim', 'Início das entrevistas'],
  ...['Fim das entrevistas', 'Resultado definitivo', 'Link do formulário'],
  'No horário de Brasília. Até 23h59 vale até o fim desse minuto.',
  'No Google Formulários, toque em Enviar, escolha o link e copie. Ele começa com https://docs.google.com/forms/d/e/ ou https://forms.gle/.',
  'Nada vai ao site agora: a próxima tela mostra como fica.',
  'Revisar e publicar',
  'Nenhum cronograma no site.',
  'Inscrições marcadas: abrem em 14/08/2026.',
  'Inscrições abertas até 21/08/2026, 23h59.',
  'Inscrições encerradas em 21/08/2026. O cronograma fica até 31/08/2026.',
  'Processo terminado: o site não mostra mais o cronograma.',
  'Não foi possível conferir agora como estão as inscrições.',
  ...['Tente de novo em alguns minutos.', 'Tentar de novo'],
  ...['Publicar este cronograma?', 'Você vai publicar', 'o cronograma e as inscrições'],
  'As inscrições ficam abertas e fecham sozinhas em 21/08/2026, às 23h59.',
  'As inscrições abrem sozinhas em 14/08/2026 e fecham em 21/08/2026, às 23h59.',
  'O prazo já passou: a página mostra só o cronograma, com as inscrições fechadas.',
  'As datas aparecem assim:',
  'Toque em "Fazer inscrição" para conferir se é o formulário certo e se ele aceita respostas.',
  'Testar o formulário (abre em nova aba)',
  'Abra e confira se é o formulário certo e se ele aceita respostas.',
  'O edital que está no site é o 02/2026. Confira se é o deste processo.',
  'Não há edital no site. Você pode publicar assim, mas quem visita não terá o que ler antes de se inscrever.',
  'Não foi possível conferir agora se há um edital no site.',
  'No fim do prazo, feche também o formulário no Google: quem já estava com a página ou o formulário aberto ainda pode enviar.',
  ...['Cancelar', 'Publicar', 'Tirar o cronograma do ar?', 'Você vai tirar do ar', 'Tirar do ar'],
  'As inscrições ficam fechadas, e as datas e o link saem do portal. Para usá-los de novo, será preciso preencher outra vez.',
  'Para encerrar antes e manter o cronograma, cancele e mude o fim das inscrições.',
  'Cronograma publicado.',
  'Cronograma fora do ar. As inscrições estão fechadas.',
  'Não foi possível fazer isso agora. Tente de novo em alguns minutos.',
  'Não recebemos a confirmação. Confira como está o cronograma antes de tentar de novo.',
  'O cronograma mudou depois que você abriu a tela, e este pedido não fez nada. Confira como está agora.',
  'Este passo não vale agora. Confira como está o cronograma.',
  'Confira os campos destacados antes de salvar.',
  ...['Campo obrigatório.', 'Informe uma data que existe.', 'Informe a hora assim: 23:59.'],
  'Esta data não pode ser antes de: Início das inscrições.',
  'O dia do resultado já passou. Confira as datas antes de publicar.',
  'Use o link de um formulário do Google, que começa com https://docs.google.com/forms/d/e/ ou https://forms.gle/.',
  'Este é o endereço de editar o formulário. No Google Formulários, toque em Enviar e copie o link dali.',
]

/* O que cada frase recebe. */
const [INICIO, FIM, HORA, RESULTADO] = ['14/08/2026', '21/08/2026', '23h59', '31/08/2026']
const textosDe = (valor: unknown): string[] => {
  if (typeof valor === 'string') return [valor]
  return Object.values(valor as object).flatMap(textosDe)
}

it('são os do D9, sem nenhum a mais nem a menos', () => {
  const { noSite, ...daSecao } = TEXTOS_DA_SECAO
  const { publicar, ...confirmacao } = TEXTOS_DA_CONFIRMACAO
  const { efeito, edital } = publicar
  const daqui = textosDe([
    [daSecao, confirmacao, ROTULOS_DOS_CAMPOS, FORA_DO_AR, AVISOS_AO_SALVAR, AVISOS_DAS_INSCRICOES],
    {
      ...noSite,
      marcado: noSite.marcado(INICIO),
      aberto: noSite.aberto(FIM, HORA),
      encerrado: noSite.encerrado(FIM, RESULTADO),
    },
    {
      ...publicar,
      efeito: [
        efeito.aberto(INICIO, FIM, HORA),
        efeito.marcado(INICIO, FIM, HORA),
        efeito.encerrado(),
      ],
      edital: { ...edital, 'com-edital': edital['com-edital']('02/2026') },
    },
    { ...ERROS_DOS_CAMPOS, ordem: ERROS_DOS_CAMPOS.ordem(ROTULOS_DOS_CAMPOS.inicio) },
  ])
  expect([...new Set(daqui)].sort()).toEqual([...D9].sort())
})

/* A regra de src/app/(painel)/textos-do-painel.test.ts só vê a frase que começa por palavra de duas letras ou mais. */
it('nenhum componente escreve no HTML frase solta que comece por "A", "O" ou "É"', () => {
  const soltas = (codigo: string) =>
    codigo.replace(/\/\*[\s\S]*?\*\//g, '').match(/>\s*[A-ZÀ-Ú]\s[^<>{}=;]*<\//g) ?? []
  expect(soltas('<p>\n  A página fica assim:\n</p>')).toHaveLength(1)
  const telas = globSync('src/features/processo-seletivo/componentes/*.tsx').filter(
    (arquivo) => !arquivo.endsWith('.test.tsx')
  )
  expect(telas.length).toBeGreaterThan(10)
  for (const arquivo of telas) expect(soltas(readFileSync(arquivo, 'utf8')), arquivo).toEqual([])
})
