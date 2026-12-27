/*
 * CHAMAR UMA AÇÃO DO PAINEL SEM PASSAR PELA TELA (change entrar-no-painel, 4.1 e 4.2).
 *
 * Uma ação de servidor atende por POST em qualquer endereço do site: quem tem o identificador dela a
 * chama direto. Usam este arquivo o e2e, com o painel desligado, e a suíte do painel, com ele no ar,
 * que prova que o pedido montado aqui funciona de fato.
 *
 * O IDENTIFICADOR VEM DO BUILD, na lista que o próprio Next escreve: ação nova entra sozinha.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { APIRequestContext, APIResponse } from '@playwright/test'

export type Acao = { readonly id: string; readonly nome: string; readonly arquivo: string }

/** Todas as ações de servidor do site compilado em `raiz`. */
export function acoesDoBuild(raiz: string): Acao[] {
  const lista = JSON.parse(
    readFileSync(join(raiz, '.next', 'server', 'server-reference-manifest.json'), 'utf8')
  ) as { node: Record<string, { exportedName?: string; filename?: string }> }
  return Object.entries(lista.node).map(([id, { exportedName, filename }]) => ({
    id,
    nome: exportedName ?? 'sem nome',
    arquivo: filename ?? 'sem arquivo',
  }))
}

/** A ação de um nome, ou falha. */
export function acaoDoBuild(raiz: string, nome: string): Acao {
  const achadas = acoesDoBuild(raiz).filter((acao) => acao.nome === nome)
  if (achadas.length !== 1 || !achadas[0])
    throw new Error(`o build tem ${achadas.length} ações com o nome "${nome}", e não 1`)
  return achadas[0]
}

/** As duas formas em que o navegador chama uma ação: com JavaScript e pelo formulário puro. */
export const FORMAS_DE_CHAMAR = ['com JavaScript', 'pelo formulário'] as const
export type FormaDeChamar = (typeof FORMAS_DE_CHAMAR)[number]

const ESTADO_VAZIO = { email: '', erros: { email: null, senha: null }, aviso: null }

/** Chama a ação em `endereco`, com os campos dados, sem seguir redirecionamento. */
export function chamarAcao(
  request: APIRequestContext,
  endereco: string,
  { id }: Pick<Acao, 'id'>,
  forma: FormaDeChamar,
  campos: Record<string, string>,
  headers: Record<string, string> = {}
): Promise<APIResponse> {
  const origem = new URL(endereco).origin
  /* Um FormData, e não um objeto: a ordem das partes conta, e o "0" tem de ser a última. */
  const partes = new FormData()
  if (forma === 'com JavaScript') {
    for (const [nome, valor] of Object.entries(campos)) partes.append(`_1_${nome}`, valor)
    partes.append('0', JSON.stringify([ESTADO_VAZIO, '$K1']))
  } else {
    partes.append('$ACTION_REF_1', '')
    partes.append('$ACTION_1:0', JSON.stringify({ id, bound: '$@1' }))
    partes.append('$ACTION_1:1', JSON.stringify([ESTADO_VAZIO]))
    for (const [nome, valor] of Object.entries(campos)) partes.append(nome, valor)
  }
  const daForma: Record<string, string> =
    forma === 'com JavaScript'
      ? { Accept: 'text/x-component', 'Next-Action': id }
      : { Accept: 'text/html' }
  return request.post(endereco, {
    maxRedirects: 0,
    headers: { ...daForma, Origin: origem, ...headers },
    multipart: partes,
  })
}
