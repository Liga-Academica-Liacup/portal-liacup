/*
 * O CONTRATO DA ESCRITA (change seguranca-do-painel, D5; LB-32, AS-03): que campo de cada
 * coleção a diretoria grava, de que tipo e até que tamanho. É conferido no servidor, antes de
 * qualquer pedido ao banco. O que não está escrito aqui não se grava.
 *
 * Os limites repetem os do banco, e `contrato-de-escrita.test.ts` compara os dois com as
 * migrações. Nos endereços, a regra daqui é mais estreita: o tamanho (Q7 (a)) e o domínio (change
 * publicar-noticias, D10) não existem lá.
 *
 * FORA DE PROPÓSITO: `corpo`, porque o site não tem página de notícia que o mostre (change
 * painel-de-noticias, Q3), e `publicado`: quem publica ou tira do ar uma notícia é
 * `mudarSituacaoDaNoticia`, em `ciclo-de-vida.ts`, que confere a situação de partida (change
 * imagem-das-noticias, D10), e o evento nasce rascunho e ainda não se publica por aqui (change
 * painel-de-eventos, D3). O endereço de imagem antigo, `imagem_url`, ninguém mais grava: a 0023 o tirou.
 *
 * `foto_arquivo` ESTÁ AQUI E NUNCA SE LÊ DO PEDIDO: quem o sorteia é o servidor. O contrato só confere a
 * forma. Que a foto e a descrição andem juntas é conferido pelo banco, porque a alteração traz só o que
 * mudou, e aqui não se sabe o que já estava lá.
 */
import { enderecoSeguro } from '@/lib/utils/endereco-seguro'
import { ehIdentificador } from '@/lib/utils/identificador'

/** As coleções que se arquivam e se restauram. Só as que têm contrato, abaixo, se alteram. */
export const COLECOES_DE_CONTEUDO = [
  'noticias',
  'eventos',
  'conteudos_educativos',
  'projetos',
  'materiais',
  'leituras',
  'faq',
  'ligantes',
  'docentes',
  'galeria_albuns',
  'galeria_fotos',
] as const

type Campo = {
  /** Aceita nulo, que é "sem valor". O texto vazio não é nulo. */
  opcional: boolean
  /** Criar uma linha sem ele é recusado: o banco não tem valor padrão para pôr no lugar. */
  obrigatorioAoCriar: boolean
  /** Quantos caracteres cabem, nos campos de texto. É daqui que sai o número da mensagem da tela. */
  maximo?: number
  confere: (valor: unknown) => boolean
}

const OPCIONAL = { opcional: true, obrigatorioAoCriar: false }
const OBRIGATORIO = { opcional: false, obrigatorioAoCriar: true }
/** Não aceita nulo, mas o banco tem um valor padrão para quem cria sem dizer. */
const COM_PADRAO = { opcional: false, obrigatorioAoCriar: false }

/**
 * Texto de `minimo` a `maximo` caracteres, contados como o `length` do banco conta: um emoji é
 * um, e no `length` do JavaScript seriam dois. O caractere nulo e meio emoji o banco não guarda.
 */
const texto = (minimo: number, maximo: number) => (valor: unknown) => {
  if (typeof valor !== 'string' || /\0|\p{Surrogate}/u.test(valor)) return false
  const caracteres = [...valor].length
  return caracteres >= minimo && caracteres <= maximo
}

/** O tamanho e a conferência dele, juntos: um não muda sem o outro. */
const ate = (maximo: number, minimo = 1) => ({ maximo, confere: texto(minimo, maximo) })

const TAMANHO_DO_ENDERECO = 2_000
const cabeNoEndereco = texto(1, TAMANHO_DO_ENDERECO)
/** A regra de endereço é a da leitura, em `endereco-seguro.ts`. A do banco (0015) só pede o começo. */
const endereco = (valor: unknown) =>
  cabeNoEndereco(valor) && enderecoSeguro(valor as string) !== null
const ENDERECO: Campo = { ...OPCIONAL, maximo: TAMANHO_DO_ENDERECO, confere: endereco }

/**
 * O instante na forma única do JavaScript, em UTC: "2027-08-22T22:00:00.000Z". Sem fuso, o banco
 * leria no fuso dele. Dia que não existe também cai: o JavaScript o recusa ou o troca por outro.
 */
function instante(valor: unknown): boolean {
  if (typeof valor !== 'string' || !/^(?!0000)\d{4}-/.test(valor)) return false
  const data = new Date(valor)
  return !Number.isNaN(data.getTime()) && data.toISOString() === valor
}

/** Um dia de calendário que existe, sem hora: "2027-08-22". */
const dia = (valor: unknown) => typeof valor === 'string' && instante(`${valor}T00:00:00.000Z`)

/** O `integer` do banco, de 32 bits. */
const inteiro = (valor: unknown) => Number.isInteger(valor) && valor === (valor as number) >> 0

const umDe =
  (...valores: readonly string[]) =>
  (valor: unknown) =>
    (valores as readonly unknown[]).includes(valor)

/** O mesmo que `ate`, e só espaços também não vale: quem lê, ou ouve, não teria o que saber. */
const comAlgoEscrito = (maximo: number) => {
  const cabe = texto(1, maximo)
  return { maximo, confere: (valor: unknown) => cabe(valor) && (valor as string).trim() !== '' }
}

const TITULO: Campo = { ...OBRIGATORIO, ...ate(200) }
const ORDEM: Campo = { ...COM_PADRAO, confere: inteiro }

export const CONTRATOS: Readonly<Record<string, Readonly<Record<string, Campo>>>> = {
  noticias: {
    titulo: TITULO,
    resumo: { ...OPCIONAL, ...ate(500, 0) },
    link_externo: ENDERECO,
    data_noticia: { ...COM_PADRAO, confere: dia },
    /* Os mesmos códigos de `features/noticias/tipos.ts`, que `lib` não pode importar. */
    categoria: { ...OBRIGATORIO, confere: umDe('liga', 'paliativos') },
    /* Setor ou veículo, nunca nome de pessoa: o texto não diz qual é, e quem confere é gente. */
    fonte: { ...OPCIONAL, ...ate(120) },
    foto_arquivo: { ...OPCIONAL, confere: ehIdentificador },
    foto_descricao: { ...OPCIONAL, ...comAlgoEscrito(200) },
    ordem: ORDEM,
  },
  eventos: {
    titulo: TITULO,
    descricao: { ...OPCIONAL, ...ate(2_000) },
    /* Os dois saem de `quandoParaGravar`, em `features/eventos/regras.ts`, que também confere a ordem deles. */
    data_evento: { ...OBRIGATORIO, confere: instante },
    data_fim: { ...OPCIONAL, confere: instante },
    tipo: { ...OPCIONAL, ...comAlgoEscrito(60) },
    local: { ...OPCIONAL, ...ate(200) },
    observacao: { ...OPCIONAL, ...comAlgoEscrito(120) },
    inscricao_url: ENDERECO,
    ordem: ORDEM,
  },
}

type Conferencia =
  | { aceito: true; campos: Record<string, unknown> }
  /** Todos os campos recusados. Nenhum: a coleção não tem contrato, ou não veio campo nenhum. */
  | { aceito: false; recusados: readonly string[] }

type Contrato = Readonly<Record<string, Campo>>

/* `hasOwn`: `constructor` e `__proto__` existem em todo objeto, e não são coleções nem campos. */
const contratoDe = (colecao: string): Contrato | undefined =>
  Object.hasOwn(CONTRATOS, colecao) ? CONTRATOS[colecao] : undefined

const camposDe = (conteudo: unknown) =>
  typeof conteudo === 'object' && conteudo ? Object.entries(conteudo) : []

/** Os campos recebidos que o contrato recusa, na ordem em que vieram. */
function recusadosPor(contrato: Contrato, recebidos: [string, unknown][]): string[] {
  return recebidos
    .filter(([nome, valor]) => {
      const campo = Object.hasOwn(contrato, nome) ? contrato[nome] : undefined
      return !campo || !(valor === null ? campo.opcional : campo.confere(valor))
    })
    .map(([nome]) => nome)
}

/**
 * Confere uma alteração inteira: um campo recusado recusa todos, e o resultado diz cada um deles.
 * Devolve uma cópia só com os campos conferidos, e é ela que vai ao banco, e não o objeto recebido.
 */
export function conferirAlteracao(colecao: string, conteudo: unknown): Conferencia {
  const contrato = contratoDe(colecao)
  const recebidos = camposDe(conteudo)
  if (!contrato || recebidos.length === 0) return { aceito: false, recusados: [] }

  const recusados = recusadosPor(contrato, recebidos)
  if (recusados.length > 0) return { aceito: false, recusados }
  return { aceito: true, campos: Object.fromEntries(recebidos) }
}

/**
 * Confere uma criação: a mesma regra da alteração e, além dela, os campos obrigatórios que faltam.
 * Os recusados saem primeiro, e os que faltam, depois.
 */
export function conferirCriacao(colecao: string, conteudo: unknown): Conferencia {
  const contrato = contratoDe(colecao)
  if (!contrato) return { aceito: false, recusados: [] }

  const recebidos = camposDe(conteudo)
  const vieram = new Set(recebidos.map(([nome]) => nome))
  const faltam = Object.keys(contrato).filter(
    (nome) => contrato[nome]?.obrigatorioAoCriar && !vieram.has(nome)
  )
  const recusados = [...recusadosPor(contrato, recebidos), ...faltam]
  if (recusados.length > 0) return { aceito: false, recusados }
  return { aceito: true, campos: Object.fromEntries(recebidos) }
}

/** Quantos caracteres cabem num campo de texto, para a mensagem da tela dizer o mesmo número. */
export function tamanhoMaximo(colecao: string, campo: string): number | undefined {
  return contratoDe(colecao)?.[campo]?.maximo
}

/** Diz se o nome é o de uma das onze coleções. */
export function ehColecaoDeConteudo(nome: string): boolean {
  return (COLECOES_DE_CONTEUDO as readonly string[]).includes(nome)
}
