/*
 * A CONFERÊNCIA DO CRONOGRAMA E DO LINK (change estado-das-inscricoes, D1, D4 e D5), sem banco e sem React. A mesma serve
 * ao salvar, ao publicar e ao ler. O banco repete a ordem, os anos, a hora e o link (migração 0027).
 */
import { ERROS_DOS_CAMPOS, ROTULOS_DOS_CAMPOS } from './conteudo-do-painel'
import { CAMPOS_DO_CRONOGRAMA, type CampoDoCronograma, type Cronograma } from './tipos'

/** Um valor para cada um dos sete campos. */
export const paraCadaCampo = <T>(valor: (campo: CampoDoCronograma) => T) =>
  Object.fromEntries(CAMPOS_DO_CRONOGRAMA.map((campo) => [campo, valor(campo)])) as Record<
    CampoDoCronograma,
    T
  >

/* O dia que não existe cai: o JavaScript o recusa ou o troca por outro. */
function ehData(valor: string): boolean {
  if (!/^(?:20\d\d|2100)-\d\d-\d\d$/.test(valor)) return false
  const data = new Date(`${valor}T00:00:00.000Z`)
  return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(valor)
}

const FORMA_DA_HORA = /^(?:[01]\d|2[0-3]):[0-5]\d$/

const MAXIMO_DO_LINK = 300
/* A mesma regra da migração 0027. tests/banco/inscricoes-do-painel.test.ts compara as duas. */
const FORMA_DO_LINK =
  /^https:\/\/(?:docs\.google\.com\/forms\/d\/e\/[A-Za-z0-9_-]+\/viewform|forms\.gle\/[A-Za-z0-9_-]+)$/
/* Com mais de uma conta aberta, o Google põe `/u/0` no meio. */
const LINK_DE_EDITAR = /^https:\/\/docs\.google\.com\/forms\/(?:u\/\d+\/)?d\/[A-Za-z0-9_-]+\/edit$/

/** Diz se é o endereço de responder a um formulário do Google, longo ou curto, e nada mais. */
export const ehLinkDoFormulario = (valor: string) =>
  valor.length <= MAXIMO_DO_LINK && FORMA_DO_LINK.test(valor)

/** O que foi digitado, sem os espaços das pontas, e o link sem o que vem depois do `?` ou do `#`. */
export const prepararValores = (digitados: Cronograma): Cronograma =>
  paraCadaCampo((campo) => {
    const valor = digitados[campo].trim()
    return campo === 'formulario' ? valor.replace(/[?#].*$/s, '') : valor
  })

function erroDoCampo(campo: CampoDoCronograma, valor: string): string | null {
  if (valor === '') return ERROS_DOS_CAMPOS.obrigatorio
  if (campo === 'fim_hora') return FORMA_DA_HORA.test(valor) ? null : ERROS_DOS_CAMPOS.hora
  if (campo !== 'formulario') return ehData(valor) ? null : ERROS_DOS_CAMPOS.data
  if (ehLinkDoFormulario(valor)) return null
  return LINK_DE_EDITAR.test(valor) ? ERROS_DOS_CAMPOS.linkDeEditar : ERROS_DOS_CAMPOS.link
}

export type ErrosDoCronograma = Readonly<Record<CampoDoCronograma, string | null>>
type Conferencia =
  | { readonly aceito: true; readonly cronograma: Cronograma }
  | { readonly aceito: false; readonly erros: ErrosDoCronograma }

/** Confere os sete campos juntos, com um erro por campo. Cada data se compara com a anterior que existe. */
export function conferirCronograma(valores: Cronograma): Conferencia {
  const erros = paraCadaCampo((campo) => erroDoCampo(campo, valores[campo]))
  let anterior: CampoDoCronograma | null = null
  for (const campo of CAMPOS_DO_CRONOGRAMA) {
    if (campo === 'fim_hora' || campo === 'formulario' || erros[campo]) continue
    if (anterior && valores[campo] < valores[anterior])
      erros[campo] = ERROS_DOS_CAMPOS.ordem(ROTULOS_DOS_CAMPOS[anterior])
    anterior = campo
  }
  const aceito = Object.values(erros).every((erro) => erro === null)
  return aceito
    ? { aceito, cronograma: paraCadaCampo((campo) => valores[campo]) }
    : { aceito, erros }
}

/** Um dos dois lugares da linha do banco. A hora vem com os segundos, sempre zero. */
export function cronogramaDoLugar(
  lugar: Readonly<Record<CampoDoCronograma, string | null>>
): Cronograma | null | 'nao-confere' {
  if (CAMPOS_DO_CRONOGRAMA.every((campo) => lugar[campo] === null)) return null
  const valores = paraCadaCampo((campo) => lugar[campo] ?? '')
  const conferencia = conferirCronograma({
    ...valores,
    fim_hora: valores.fim_hora.replace(/^(\d\d:\d\d):00$/, '$1'),
  })
  return conferencia.aceito ? conferencia.cronograma : 'nao-confere'
}
