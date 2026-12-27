/*
 * O CONTRATO DA ESCRITA (change seguranca-do-painel, D5; LB-32, AS-03): que campo de cada
 * coleção a diretoria grava, de que tipo e até que tamanho. É conferido no servidor, antes de
 * qualquer pedido ao banco. O que não está escrito aqui não se grava.
 *
 * Os limites repetem os do banco, e `contrato-de-escrita.test.ts` compara os dois com as
 * migrações. Só o tamanho dos endereços não existe lá (Q7 (a)).
 *
 * FORA DE PROPÓSITO, até a change `painel-de-noticias`: `corpo`, que não tem limite no banco, e
 * `imagem_url`, que ainda será decidida.
 */
import { enderecoSeguro } from '@/lib/utils/endereco-seguro'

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

const TAMANHO_DO_ENDERECO = 2_000
const cabeNoEndereco = texto(1, TAMANHO_DO_ENDERECO)
/** A regra de endereço é a da leitura e do banco (0015): começa com `https://`. */
const endereco = (valor: unknown) =>
  cabeNoEndereco(valor) && enderecoSeguro(valor as string) !== null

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

const logico = (valor: unknown) => typeof valor === 'boolean'

/** O `integer` do banco, de 32 bits. */
const inteiro = (valor: unknown) => Number.isInteger(valor) && valor === (valor as number) >> 0

const umDe =
  (...valores: readonly string[]) =>
  (valor: unknown) =>
    (valores as readonly unknown[]).includes(valor)

const TITULO: Campo = { ...OBRIGATORIO, confere: texto(1, 200) }
const ORDEM: Campo = { ...COM_PADRAO, confere: inteiro }
const PUBLICADO: Campo = { ...COM_PADRAO, confere: logico }

export const CONTRATOS: Readonly<Record<string, Readonly<Record<string, Campo>>>> = {
  noticias: {
    titulo: TITULO,
    resumo: { ...OPCIONAL, confere: texto(0, 500) },
    link_externo: { ...OPCIONAL, confere: endereco },
    data_noticia: { ...COM_PADRAO, confere: dia },
    /* Os mesmos códigos de `features/noticias/tipos.ts`, que `lib` não pode importar. */
    categoria: { ...OBRIGATORIO, confere: umDe('liga', 'paliativos') },
    /* Setor ou veículo, nunca nome de pessoa: o texto não diz qual é, e quem confere é gente. */
    fonte: { ...OPCIONAL, confere: texto(1, 120) },
    ordem: ORDEM,
    publicado: PUBLICADO,
  },
  eventos: {
    titulo: TITULO,
    descricao: { ...OPCIONAL, confere: texto(1, 2_000) },
    /* Sai de `dataDoEventoParaGravar`, em `features/eventos/regras.ts`. */
    data_evento: { ...OBRIGATORIO, confere: instante },
    local: { ...OPCIONAL, confere: texto(1, 200) },
    inscricao_url: { ...OPCIONAL, confere: endereco },
    ordem: ORDEM,
    publicado: PUBLICADO,
  },
}

type Conferencia =
  | { aceito: true; campos: Record<string, unknown> }
  /** `campo` nulo: a coleção não tem contrato, ou não veio campo nenhum. */
  | { aceito: false; campo: string | null }

/**
 * Confere uma alteração inteira: um campo recusado recusa todos. Devolve uma cópia só com os
 * campos conferidos, e é ela que vai ao banco, e não o objeto recebido.
 */
export function conferirAlteracao(colecao: string, conteudo: unknown): Conferencia {
  const contrato = Object.hasOwn(CONTRATOS, colecao) ? CONTRATOS[colecao] : undefined
  const recebidos = typeof conteudo === 'object' && conteudo ? Object.entries(conteudo) : []
  if (!contrato || recebidos.length === 0) return { aceito: false, campo: null }

  for (const [nome, valor] of recebidos) {
    /* `hasOwn`: `constructor` e `__proto__` existem em todo objeto, e não são campos. */
    const campo = Object.hasOwn(contrato, nome) ? contrato[nome] : undefined
    const aceito = campo && (valor === null ? campo.opcional : campo.confere(valor))
    if (!aceito) return { aceito: false, campo: nome }
  }
  return { aceito: true, campos: Object.fromEntries(recebidos) }
}

/** Diz se o nome é o de uma das onze coleções. */
export function ehColecaoDeConteudo(nome: string): boolean {
  return (COLECOES_DE_CONTEUDO as readonly string[]).includes(nome)
}
