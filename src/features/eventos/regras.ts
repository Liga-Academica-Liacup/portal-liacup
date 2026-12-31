/*
 * Regra pura dos eventos, sem banco e sem React (Seção 4 dos padrões).
 *
 * O "passado" de um evento é calculado na hora da leitura, a partir de `data_evento`, e
 * nunca por uma marca gravada (comentário da migração 0002). A fronteira é o dia de hoje
 * em Brasília (change leitura-de-noticias-e-eventos, D4, Q2 (a)): o evento do dia fica em
 * próximos até a meia-noite de Brasília, porque a diretoria grava muito evento sem
 * horário.
 */

import type {
  ConferenciaDoQuando,
  ErroDoQuando,
  EventoPublico,
  FimForaDoFormulario,
  LadoDaAgenda,
  QuandoDigitado,
  QuandoGravado,
} from './tipos'

const FUSO_DE_BRASILIA = 'America/Sao_Paulo'

const relogioDeBrasilia = new Intl.DateTimeFormat('en-US', {
  timeZone: FUSO_DE_BRASILIA,
  hourCycle: 'h23',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
})

/** O relógio de parede de Brasília no instante dado, lido como se fosse UTC. */
function paredeEmBrasilia(instante: number): number {
  const partes: Record<string, number> = {}
  for (const { type, value } of relogioDeBrasilia.formatToParts(instante)) {
    partes[type] = Number(value)
  }
  const { year = 0, month = 1, day = 1, hour = 0, minute = 0, second = 0 } = partes
  return Date.UTC(year, month - 1, day, hour, minute, second)
}

/** Quanto o relógio de Brasília está adiante de UTC no instante dado (negativo: atrás). */
const deslocamento = (instante: number) => paredeEmBrasilia(instante) - instante

const DIA_EM_MILISSEGUNDOS = 86_400_000
const diaDaParede = (parede: number) => Math.floor(parede / DIA_EM_MILISSEGUNDOS)

/**
 * O instante da meia-noite de hoje em Brasília, para o `agora` dado.
 *
 * O deslocamento vem da base de fusos do Node, e não de um −3 fixo, para valer também se
 * o horário de verão voltar. No dia em que a meia-noite não existe (o relógio pula de
 * 23h59 para 01h00), o dia começa no primeiro instante que existe.
 */
export function inicioDoDiaEmBrasilia(agora: Date): Date {
  const hoje = diaDaParede(paredeEmBrasilia(agora.getTime()))
  const meiaNoiteNaParede = hoje * DIA_EM_MILISSEGUNDOS

  /* Dois palpites, com o deslocamento de antes e o de depois da meia-noite; vale o
     menor que já cai em hoje. */
  const primeiro = meiaNoiteNaParede - deslocamento(meiaNoiteNaParede)
  const segundo = meiaNoiteNaParede - deslocamento(primeiro)
  const candidatos = [primeiro, segundo].filter(
    (instante) => diaDaParede(paredeEmBrasilia(instante)) === hoje
  )
  return new Date(candidatos.length > 0 ? Math.min(...candidatos) : primeiro)
}

/**
 * O instante de um evento, para comparar e ordenar. O banco aceita `infinity` e `-infinity`,
 * que não são datas para o JavaScript: valem o futuro e o passado sem fim, como lá. Outro valor
 * que não seja um instante conta como futuro, para o evento não sumir; a data dele sai vazia
 * (`quandoDoEvento`).
 */
function instanteDoEvento(dataEvento: string): number {
  const instante = Date.parse(dataEvento)
  if (!Number.isNaN(instante)) return instante
  return dataEvento === '-infinity' ? -Infinity : Infinity
}

/**
 * Separa os eventos pela meia-noite de hoje em Brasília. Recebe a lista como o banco a manda:
 * do futuro para o passado e, na mesma data, pela ordem da diretoria.
 *
 * Os anteriores já vêm na ordem certa. Os próximos vão do mais perto ao mais longe por
 * ORDENAÇÃO, e não invertendo a lista: inverter trocaria a ordem da diretoria entre eventos de
 * mesma data, e a ordenação do JavaScript mantém o empate como veio.
 */
export function separarPeloDia(
  eventos: readonly EventoPublico[],
  agora: Date
): Record<LadoDaAgenda, EventoPublico[]> {
  const fronteira = inicioDoDiaEmBrasilia(agora).getTime()
  const comInstante = eventos.map((evento) => ({
    evento,
    instante: instanteDoEvento(evento.dataEvento),
  }))
  return {
    proximos: comInstante
      .filter(({ instante }) => instante >= fronteira)
      /* Infinito menos infinito é NaN: o `|| 0` faz dele um empate. */
      .sort((a, b) => a.instante - b.instante || 0)
      .map(({ evento }) => evento),
    anteriores: comInstante
      .filter(({ instante }) => instante < fronteira)
      .map(({ evento }) => evento),
  }
}

const ENDERECO_DA_PAGINA = '/eventos'

/**
 * A aba pedida no endereço (`?lista=anteriores`). Valor desconhecido, repetido ou ausente é
 * "Próximos", sem erro (change pagina-eventos, D2).
 */
export function ladoDaBusca(valor: string | readonly string[] | undefined): LadoDaAgenda {
  return valor === 'anteriores' ? 'anteriores' : 'proximos'
}

/** O endereço de uma aba, que é também o do "Tentar de novo" dela. */
export function enderecoDoLado(lado: LadoDaAgenda): string {
  return lado === 'anteriores' ? `${ENDERECO_DA_PAGINA}?lista=anteriores` : ENDERECO_DA_PAGINA
}

/**
 * O link de inscrição que o evento mostra: em "Anteriores" nunca há, mesmo com endereço
 * gravado (change pagina-eventos, Q4 (a)). Vale para o cartão e para a linha da inicial.
 */
export function inscricaoNoLado(evento: EventoPublico, lado: LadoDaAgenda): string | null {
  return lado === 'proximos' ? evento.inscricaoUrl : null
}

const MESES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]

/** A data e a hora de um evento, prontas para o cartão, sempre no relógio de Brasília. */
export type QuandoDoEvento = {
  /** Dia com dois dígitos: "22". */
  dia: string
  /** Mês abreviado, com o ano só se não for o corrente: "AGO" ou "JAN 2027". */
  mes: string
  /** "19h00", ou nulo às 00h00 em ponto. */
  hora: string | null
  /** Para o leitor de tela, sempre com o ano: "22 de agosto de 2026". */
  porExtenso: string
  /** O dia em Brasília, para o `<time>`: "2026-08-22". */
  dataIso: string
}

const doisDigitos = (numero: number) => String(numero).padStart(2, '0')

/**
 * Quando é o evento, no fuso de Brasília em qualquer fuso do servidor (change
 * pagina-eventos, D3).
 *
 * Às 00h00 não há hora: é o que o banco guarda quando a diretoria não informa o horário, e
 * "00h00" seria uma hora falsa. O custo aceito: um evento que comece mesmo à meia-noite
 * fica sem hora. Valor que não é um instante devolve nulo, para um evento com a data
 * estragada não derrubar a página.
 */
export function quandoDoEvento(
  dataEvento: string,
  agora: Date = new Date()
): QuandoDoEvento | null {
  const instante = Date.parse(dataEvento)
  if (Number.isNaN(instante)) return null

  /* A parede de Brasília lida como UTC: por isso só os métodos getUTC*. */
  const parede = new Date(paredeEmBrasilia(instante))
  const ano = parede.getUTCFullYear()
  const anoCorrente = new Date(paredeEmBrasilia(agora.getTime())).getUTCFullYear()
  const dia = parede.getUTCDate()
  const nomeDoMes = MESES[parede.getUTCMonth()] ?? ''
  const abreviado = nomeDoMes.slice(0, 3).toUpperCase()
  const horas = parede.getUTCHours()
  const minutos = parede.getUTCMinutes()

  return {
    dia: doisDigitos(dia),
    mes: ano === anoCorrente ? abreviado : `${abreviado} ${ano}`,
    hora: horas === 0 && minutos === 0 ? null : `${doisDigitos(horas)}h${doisDigitos(minutos)}`,
    porExtenso: `${dia === 1 ? '1º' : dia} de ${nomeDoMes} de ${ano}`,
    dataIso: `${ano}-${doisDigitos(parede.getUTCMonth() + 1)}-${doisDigitos(dia)}`,
  }
}

/**
 * O fim, se ele é certo: há hora de início, e ele vem depois dela, no mesmo dia de Brasília. Senão, nulo. É a única regra
 * do fim: o site só mostra o que passa por ela, e o formulário diz que o resto não cabe nele.
 */
function fimCerto({ data_evento, data_fim }: QuandoGravado): QuandoDoEvento | null {
  if (data_fim === null) return null
  const inicio = quandoDoEvento(data_evento)
  const fim = quandoDoEvento(data_fim)
  if (!inicio?.hora || fim?.dataIso !== inicio.dataIso) return null
  return Date.parse(data_fim) > Date.parse(data_evento) ? fim : null
}

/** O fim como o banco o guarda, ou nulo se ele não é certo. */
export function fimParaMostrar(gravado: QuandoGravado): string | null {
  return fimCerto(gravado) && gravado.data_fim
}

/** As horas de um evento, para a tela e para o leitor de tela. */
export type HorarioDoEvento = {
  /** "19h00 – 21h00", ou só "19h00" quando não há fim certo. */
  visivel: string
  /** "das 19h00 às 21h00", no lugar do travessão, ou só "19h00". */
  porExtenso: string
}

/** O par de `quandoDoEvento` para as horas. Sem hora de início, nulo: não há o que mostrar. */
export function horarioDoEvento({
  dataEvento,
  dataFim,
}: Pick<EventoPublico, 'dataEvento' | 'dataFim'>): HorarioDoEvento | null {
  const inicio = quandoDoEvento(dataEvento)?.hora
  if (!inicio) return null
  const fim = fimCerto({ data_evento: dataEvento, data_fim: dataFim })?.hora
  return fim
    ? { visivel: `${inicio} – ${fim}`, porExtenso: `das ${inicio} às ${fim}` }
    : { visivel: inicio, porExtenso: inicio }
}

/**
 * O instante a gravar em `data_evento`, a partir do dia ("2027-08-22") e da hora ("19:00") de
 * Brasília; nulo se um dos dois não existe (change seguranca-do-painel, D7). É o par de
 * `quandoDoEvento`, que lê de volta o mesmo dia e a mesma hora, em qualquer fuso do servidor.
 *
 * Sem hora, 00h00, que o site mostra sem hora. A hora que o relógio pula no começo do horário de
 * verão não existe, e é recusada; se for a meia-noite, o dia sem hora também é. A hora que se
 * repete no fim dele vale a primeira vez.
 */
export function dataDoEventoParaGravar(dia: string, hora: string | null): string | null {
  const pedido = `${dia}T${hora ?? '00:00'}:00.000Z`
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\.000Z$/.test(pedido)) return null
  /* A parede de Brasília lida como UTC. Dia que não existe vira outro, ou nada: daí a volta. */
  const parede = Date.parse(pedido)
  if (Number.isNaN(parede) || new Date(parede).toISOString() !== pedido) return null

  /* Dois palpites, com o deslocamento da véspera e o do dia seguinte: a mudança do relógio, se
     houver, está entre os dois. Vale o menor que mostra a hora pedida. */
  const candidatos = [-DIA_EM_MILISSEGUNDOS, DIA_EM_MILISSEGUNDOS]
    .map((distancia) => parede - deslocamento(parede + distancia))
    .filter((instante) => paredeEmBrasilia(instante) === parede)
  return candidatos.length > 0 ? new Date(Math.min(...candidatos)).toISOString() : null
}

/* ---------- O PAINEL (change painel-de-eventos, D4 e D5) --------------------------------- */

/** De que lado da agenda o evento está agora, pela mesma fronteira do site. */
export function ladoDoEvento(dataEvento: string, agora: Date): LadoDaAgenda {
  const fronteira = inicioDoDiaEmBrasilia(agora).getTime()
  return instanteDoEvento(dataEvento) >= fronteira ? 'proximos' : 'anteriores'
}

/** "19h00" como o campo de hora a escreve, "19:00". Sem hora, o campo é vazio. */
const paraOCampo = (hora: string | null | undefined) => hora?.replace('h', ':') ?? ''

/**
 * O fim gravado que o formulário não sabe mostrar, ou nulo se não há fim ou se ele cabe nos campos (`fimCerto`). Um fim
 * às 00h00 já é do dia seguinte.
 */
export function fimForaDoFormulario({
  data_evento,
  data_fim,
}: QuandoGravado): FimForaDoFormulario | null {
  if (data_fim === null || fimCerto({ data_evento, data_fim })) return null
  const inicio = quandoDoEvento(data_evento)
  const fim = quandoDoEvento(data_fim)
  /* Com hora de início e no mesmo dia, ele não vem depois dela: o banco recusa, e nenhuma frase o explica. */
  const semFrase = !fim || (inicio?.hora && fim.dataIso === inicio.dataIso)
  return {
    motivo: inicio?.hora ? 'outro-dia' : 'sem-inicio',
    gravado: semFrase ? null : { dia: fim.porExtenso, hora: fim.hora ?? '00h00' },
  }
}

/**
 * O dia e as horas gravados, nos campos do formulário. O evento sem hora tem o início vazio, e não 00:00. O fim que não
 * cabe também vem vazio, e quem o diz é `fimForaDoFormulario`.
 */
export function quandoParaOFormulario(gravado: QuandoGravado): QuandoDigitado {
  const inicio = quandoDoEvento(gravado.data_evento)
  const cabe = gravado.data_fim !== null && fimForaDoFormulario(gravado) === null
  return {
    data: inicio?.dataIso ?? '',
    inicio: paraOCampo(inicio?.hora),
    fim: cabe ? paraOCampo(quandoDoEvento(gravado.data_fim ?? '')?.hora) : '',
  }
}

const SEM_HORA = ['', '00:00']
const ehHora = (texto: string) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(texto)
/* Ao meio-dia, para o dia em que o relógio pula a meia-noite também existir. */
const ehDia = (texto: string) => dataDoEventoParaGravar(texto, '12:00') !== null

/**
 * O dia e as horas digitados viram os instantes a gravar, ou o erro de cada campo (D4). O início vazio e o 00:00 são "sem
 * hora informada". O fim é opcional, no mesmo dia e depois do início.
 *
 * No dia em que a meia-noite não existe, por causa do horário de verão, o evento sem hora é recusado no campo do início:
 * informar uma hora resolve.
 */
export function quandoParaGravar({ data, inicio, fim }: QuandoDigitado): ConferenciaDoQuando {
  const erros: Partial<Record<keyof QuandoDigitado, ErroDoQuando>> = {}
  if (data === '') erros.data = 'obrigatorio'
  else if (!ehDia(data)) erros.data = 'nao-existe'

  if (inicio !== '' && !ehHora(inicio)) erros.inicio = 'nao-existe'
  if (fim !== '' && !ehHora(fim)) erros.fim = 'nao-existe'
  else if (fim !== '' && SEM_HORA.includes(inicio)) erros.inicio = 'fim-sem-inicio'
  if (Object.keys(erros).length > 0) return { aceito: false, erros }

  const data_evento = dataDoEventoParaGravar(data, inicio || null)
  const data_fim = fim === '' ? null : dataDoEventoParaGravar(data, fim)
  if (data_evento === null) erros.inicio = 'nao-existe'
  if (fim !== '' && data_fim === null) erros.fim = 'nao-existe'
  /* As duas na forma única do `toISOString`: a ordem do texto é a do tempo. */
  if (data_evento && data_fim && data_fim <= data_evento) erros.fim = 'fim-antes'
  if (data_evento === null || Object.keys(erros).length > 0) return { aceito: false, erros }
  return { aceito: true, quando: { data_evento, data_fim } }
}

/**
 * O mesmo, ao salvar um evento que já existe. `gravado` é o que o banco tem na versão aberta, lido pelo servidor por
 * `lerQuandoDaVersao`, e nunca o que o formulário diz.
 *
 * Se o fim gravado não cabe no formulário, o fim em branco não o apaga calado: só a caixa "Apagar o fim gravado"
 * (`apagarOFim`) apaga. Uma hora de fim digitada o substitui, com ou sem a caixa. No evento comum, o fim em branco
 * apaga, e a caixa não muda nada.
 */
export function quandoParaSalvar(
  digitado: QuandoDigitado,
  apagarOFim: boolean,
  gravado: QuandoGravado
): ConferenciaDoQuando {
  const conferencia = quandoParaGravar(digitado)
  if (digitado.fim !== '' || apagarOFim || fimForaDoFormulario(gravado) === null) return conferencia
  const outros = conferencia.aceito ? {} : conferencia.erros
  return { aceito: false, erros: { ...outros, fim: 'fim-gravado' } }
}
