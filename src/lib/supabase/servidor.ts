/*
 * Cliente do Supabase para o SERVIDOR.
 *
 * ESTE E O UNICO ARQUIVO DO PROJETO AUTORIZADO A LER A CHAVE DE SERVICO.
 *
 * A chave de servico IGNORA todas as politicas de acesso. Se ela chegar ao
 * navegador, qualquer pessoa passa a ter acesso total ao banco — e nao ha como
 * despublicar o que ja foi baixado. E o unico item desta feature capaz de dano
 * irreversivel.
 *
 * Quatro barreiras protegem isso, tres automaticas:
 *   1. o nome da variavel nao tem o prefixo NEXT_PUBLIC_, entao o Next nao a expoe;
 *   2. o lint recusa a leitura da variavel em qualquer outro arquivo;
 *   3. um script varre o PACOTE COMPILADO atras do valor e do nome;
 *   4. o .env.example separa segredo de publico.
 *
 * A barreira 3 e a que fecha a porta: as duas primeiras verificam o codigo, ela
 * verifica o artefato. Um valor chega ao navegador sem nenhum arquivo de cliente
 * mencionar a variavel — basta um componente de servidor passa-lo como prop.
 *
 * QUANDO USAR `criarClienteDeServico`
 * So onde a operacao precisa ignorar as politicas: purga de dado pessoal, e
 * preparacao e limpeza dos testes de politica.
 *
 * QUANDO NAO USAR
 * Em leitura ou escrita comum. Para isso existe `criarClienteDeServidor`, que
 * respeita as politicas — e politica que nunca e exercida nao protege ninguem.
 */
import { createClient } from '@supabase/supabase-js'
import type { Database } from './tipos'

function exigir(nome: string, valor: string | undefined): string {
  if (!valor) {
    throw new Error(
      `Falta a variavel de ambiente ${nome}. Copie .env.example para .env e preencha. ` +
        'Ver README, secao "O banco de dados".'
    )
  }
  return valor
}

/** Cliente de servidor que RESPEITA as politicas de acesso. O padrao. */
export function criarClienteDeServidor() {
  const url = exigir('NEXT_PUBLIC_SUPABASE_URL', process.env.NEXT_PUBLIC_SUPABASE_URL)
  const chavePublica = exigir(
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
  return createClient<Database>(url, chavePublica, { auth: { persistSession: false } })
}

/**
 * Cliente do servico de contas SEM SESSAO: nao le nem grava cookie, e nao renova nada. Serve so
 * para pedir o link de troca da senha (change recuperar-a-senha, D4). Para o pedido no `sinal`.
 */
export function criarClienteSemSessao(sinal: AbortSignal) {
  const url = exigir('NEXT_PUBLIC_SUPABASE_URL', process.env.NEXT_PUBLIC_SUPABASE_URL)
  const chavePublica = exigir(
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
  return createClient<Database>(url, chavePublica, {
    auth: { persistSession: false, autoRefreshToken: false, flowType: 'implicit' },
    global: {
      fetch: (endereco, opcoes) => fetch(endereco, { ...opcoes, cache: 'no-store', signal: sinal }),
    },
  })
}

/**
 * Cliente de leitura publica, com a chave publicavel.
 *
 * QUEM GUARDA A RESPOSTA NAO E ELE: e a camada da leitura, em `resposta-guardada.ts`
 * (change banco-sempre-acordado, D2). O `fetch` daqui nao pede cache, para a resposta ter
 * um guardador so.
 *
 * A resposta guardada NAO RESOLVE A PAUSA DO PLANO GRATUITO: ela faz a pausa NAO DERRUBAR
 * O SITE PUBLICO. Com o banco pausado, a pagina mostra a ultima resposta boa; sem
 * nenhuma guardada, mostra o aviso de indisponivel.
 *
 * O que CONTINUA QUEBRADO com o banco pausado, e esta escrito assim no README: o
 * formulario de contato nao grava a mensagem, e o painel nao abre. Os dois
 * exigem o banco vivo, e os dois sao da F25.
 *
 * `retry: false`: a biblioteca repetiria sozinha o 503, o 520 e a falha de rede, com
 * esperas de 1, 2 e 4 s, e a pagina ficaria em branco ate o tempo limite (change
 * inicio-com-agenda-e-noticias, Q1 (c)). Quem decide quando perguntar de novo e a pausa
 * de 30 s, em `pedido-ao-banco.ts`.
 */
export function criarClienteDeLeituraPublica() {
  const url = exigir('NEXT_PUBLIC_SUPABASE_URL', process.env.NEXT_PUBLIC_SUPABASE_URL)
  const chavePublica = exigir(
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
  return createClient<Database>(url, chavePublica, {
    auth: { persistSession: false },
    db: { retry: false },
  })
}

/**
 * Cliente que IGNORA as politicas de acesso. Use apenas para purga e para
 * preparacao e limpeza de teste — nunca no caminho que esta sendo verificado,
 * senao o teste ignora as politicas dos dois lados e nao testa nada.
 */
export function criarClienteDeServico() {
  const url = exigir('NEXT_PUBLIC_SUPABASE_URL', process.env.NEXT_PUBLIC_SUPABASE_URL)
  const chaveDeServico = exigir('SUPABASE_SERVICE_ROLE_KEY', process.env.SUPABASE_SERVICE_ROLE_KEY)
  return createClient<Database>(url, chaveDeServico, { auth: { persistSession: false } })
}
