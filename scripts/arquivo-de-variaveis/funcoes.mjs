/*
 * O LEITOR ÚNICO DO ARQUIVO DE VARIÁVEIS (change papeis-da-diretoria-no-banco-3, D1; LB-21;
 * Q2 (c) do Portão 1).
 *
 * Todo script do projeto que lê o `.env` lê por aqui. Antes eram cinco leituras diferentes,
 * e nenhuma dava o valor que o site dá para o mesmo texto: aspas simples, comentário no fim
 * da linha e `export` saíam errados, e a busca da chave no build procurava o texto errado.
 *
 * AS REGRAS SÃO AS DO SITE. O site lê o arquivo pelo carregador do Next (`@next/env`
 * 16.4.6, que embute o dotenv 16.3.1 e o dotenv-expand 10.0.0). A expressão de LINHA,
 * abaixo, é a do dotenv 16.3.1, letra por letra, e o tratamento do valor também. Este
 * arquivo não importa o carregador porque roda sem dependência nenhuma: a barreira da chave
 * roda no CI com o `node` direto, sem instalar nada. Quem confere que os dois dão o mesmo
 * valor é tests/barreiras/arquivo-de-variaveis.test.mjs, que passa a mesma tabela de casos
 * pelos dois.
 *
 * ONDE O LEITOR É MAIS ESTRITO QUE O SITE, e recusa em vez de escolher:
 *   - linha repetida: o site fica com a última; aqui, falta;
 *   - valor com `$`: o site o troca pelo valor de outra variável; aqui, falta.
 *
 * Q2 (c): os scripts leem só o `.env`. Se um dos outros arquivos que o site lê ANTES do
 * `.env` (o `.env.local` e os de ambiente) traz o nome pedido, o site usaria outro valor,
 * e o script termina como não verificado, nomeando a variável e os dois arquivos, e nunca
 * o valor. Quando o valor vem do ambiente do processo, nenhum arquivo é lido: no site o
 * ambiente também vence todos os arquivos.
 *
 * A CHAVE SECRETA FORA DO LUGAR (change seguranca-do-painel, D1). Num arquivo de variáveis
 * fica a chave secreta do projeto de teste, e chavesForaDoLugar() acha qualquer outra.
 * Destas, separarAceita() tira a única que o Gabriel aceitou manter: a CHAVE_ACEITA, uma vez
 * só. Servem aos comandos de produção, que a ignoram, e ao conferir-ambiente-local, que só a
 * aceita com a linha dela no registro da change.
 *
 * Só `node:fs` e `node:path`. Nenhuma função imprime: quem chama diz o resultado.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export const ARQUIVO = '.env'

// Os que o site lê antes do `.env`, no `next dev` e no `next build`, e que venceriam ele.
export const OUTROS_ARQUIVOS = [
  '.env.development.local',
  '.env.production.local',
  '.env.local',
  '.env.development',
  '.env.production',
]

// A expressão de linha do dotenv 16.3.1, a que o `@next/env` 16.4.6 embute.
const LINHA =
  /(?:^|^)\s*(?:export\s+)?([\w.-]+)(?:\s*=\s*?|:\s+?)(\s*'(?:\\'|[^'])*'|\s*"(?:\\"|[^"])*"|\s*`(?:\\`|[^`])*`|[^#\r\n]+)?\s*(?:#.*)?(?:$|$)/gm

/*
 * Todas as atribuições do texto, na ordem, com o valor como o site o deixa antes de trocar
 * os `$`. Uma lista, e não um objeto: a linha repetida tem de aparecer duas vezes.
 */
export function interpretar(texto) {
  const lidas = []
  const normalizado = String(texto ?? '').replace(/\r\n?/gm, '\n')
  for (const [, nome, bruto = ''] of normalizado.matchAll(LINHA)) {
    let valor = bruto.trim()
    const aspa = valor[0]
    valor = valor.replace(/^(['"`])([\s\S]*)\1$/gm, '$2')
    if (aspa === '"') valor = valor.replace(/\\n/g, '\n').replace(/\\r/g, '\r')
    lidas.push({ nome, valor })
  }
  return lidas
}

// Os valores das linhas desse nome, na ordem. Vazia quando o nome não aparece.
export const valoresDe = (texto, nome) =>
  interpretar(texto)
    .filter((lida) => lida.nome === nome)
    .map((lida) => lida.valor)

/*
 * O valor de um nome no texto do `.env`. Devolve { valor, falta }: `valor` é '' quando o
 * nome não aparece, e null quando há falta. `outros` são os outros arquivos que o site lê,
 * como [{ arquivo, texto }]. A falta nunca cita o valor.
 */
export function valorDoArquivo({ textoDoEnv, outros = [], nome }) {
  const noOutro = outros.find(({ texto }) => valoresDe(texto, nome).length > 0)
  if (noOutro !== undefined) {
    return {
      valor: null,
      falta:
        `${nome} aparece no ${noOutro.arquivo}, e o script lê só o ${ARQUIVO} ` +
        `(o site usaria o do ${noOutro.arquivo}). Deixe a linha só no ${ARQUIVO}.`,
    }
  }
  const valores = valoresDe(textoDoEnv, nome)
  if (valores.length > 1) {
    return { valor: null, falta: `${nome} aparece em mais de uma linha do ${ARQUIVO}.` }
  }
  const [valor = ''] = valores
  if (valor.includes('$')) {
    return {
      valor: null,
      falta:
        `${nome} tem um $ no ${ARQUIVO}, que o site troca pelo valor de outra variável. ` +
        'O script não adivinha o resultado.',
    }
  }
  return { valor, falta: null }
}

// O nome da chave secreta do projeto de teste, que fica no arquivo sem precisar de aceite.
export const CHAVE_DE_TESTE = 'SUPABASE_TESTE_SERVICE_ROLE_KEY'

// A de produção, no único nome e no único arquivo do aceite do Gabriel (design D1).
export const CHAVE_ACEITA = { nome: 'SUPABASE_SERVICE_ROLE_KEY', arquivo: ARQUIVO }

// O miolo de um JWT (papel e projeto), ou null. Serve só para comparar; nunca é impresso.
export function mioloDoJwt(chave) {
  const miolo = /^eyJ[A-Za-z0-9_-]+\.([A-Za-z0-9_-]+)\.[A-Za-z0-9_-]+$/.exec(chave)?.[1]
  if (miolo === undefined) return null
  try {
    const lido = JSON.parse(Buffer.from(miolo, 'base64url').toString('utf8'))
    return typeof lido === 'object' ? lido : null
  } catch {
    return null
  }
}

/*
 * As duas formas de chave secreta, e o nome em que cada uma pode ficar: a nova, e a de
 * serviço antiga, que é um JWT com o papel de serviço (a pública antiga tem outro papel).
 */
const FORMAS_DE_SECRETA = [
  { expressao: /sb_secret_[A-Za-z0-9_-]{10,}/g, vale: () => true, podeEm: CHAVE_DE_TESTE },
  {
    expressao: /eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g,
    vale: (trecho) => mioloDoJwt(trecho)?.role === 'service_role',
    podeEm: `${CHAVE_DE_TESTE}_ANTIGA`,
  },
]
const secretasEm = (texto, { expressao, vale }) =>
  [...texto.matchAll(expressao)].filter(([t]) => vale(t))

// O nome da linha, comentada ou não. Sem nome, ou com uma chave no lugar dele: o número.
function nomeDaLinha(linha, numero) {
  const nome = /^[\s#\uFEFF]*(?:export\s+)?([A-Za-z_][\w.-]*)\s*[=:]/.exec(linha)?.[1]
  const temChave = FORMAS_DE_SECRETA.some((forma) => secretasEm(nome ?? '', forma).length > 0)
  return nome === undefined || temChave ? `linha ${numero}` : nome
}

/*
 * As chaves secretas de `arquivos` ([{ arquivo, texto }]) que não são a de teste no lugar
 * dela, uma por chave, como [{ nome, arquivo }], sem o valor. Lê o texto cru, linha por
 * linha, e não os valores: a linha comentada, a repetida e a chave no meio de outro texto
 * também a deixam na máquina.
 * LIMITE: a de produção colada na linha da de teste tem a mesma forma, e não é vista.
 */
export function chavesForaDoLugar(arquivos) {
  const achadas = []
  for (const { arquivo, texto } of arquivos) {
    texto.split(/\r\n?|\n/).forEach((linha, posicao) => {
      const nome = nomeDaLinha(linha, posicao + 1)
      for (const forma of FORMAS_DE_SECRETA) {
        const podem = nome === forma.podeEm ? 1 : 0
        secretasEm(linha, forma)
          .slice(podem)
          .forEach(() => achadas.push({ nome, arquivo }))
      }
    })
  }
  return achadas
}

/*
 * Separa das `achadas` a do aceite. Devolve { aceita, fora }: `aceita` é null quando ela não
 * está lá, e também quando aparece mais de uma vez, porque o aceite é de uma chave só.
 */
export function separarAceita(achadas) {
  const noLugar = achadas.filter(
    ({ nome, arquivo }) => nome === CHAVE_ACEITA.nome && arquivo === CHAVE_ACEITA.arquivo
  )
  if (noLugar.length !== 1) return { aceita: null, fora: achadas }
  return { aceita: noLugar[0], fora: achadas.filter((achada) => achada !== noLugar[0]) }
}

export const descreverForaDoLugar = ({ nome, arquivo }) =>
  `${nome}, no ${arquivo}, tem forma de chave secreta. Num arquivo de variáveis só ficam a ` +
  `do projeto de teste, na linha dela, e a ${CHAVE_ACEITA.nome}, no ${CHAVE_ACEITA.arquivo}, ` +
  'uma vez só e com o aceite no registro da change.'

// O texto de um arquivo, ou null quando ele não existe ou não se lê.
function lerTexto(caminho) {
  try {
    return readFileSync(caminho, 'utf8')
  } catch {
    return null
  }
}

/*
 * O texto do `.env` da pasta ('' quando ele não existe) e os outros arquivos do site que
 * existem nela, como [{ arquivo, texto }].
 */
export function lerArquivos(raiz) {
  const outros = []
  for (const arquivo of OUTROS_ARQUIVOS) {
    const texto = lerTexto(join(raiz, arquivo))
    if (texto !== null) outros.push({ arquivo, texto })
  }
  return { textoDoEnv: lerTexto(join(raiz, ARQUIVO)) ?? '', outros }
}

/*
 * Ambiente do processo primeiro, como no site e no CI; o `.env` da pasta depois. Devolve
 * { valor, origem, falta }: `origem` é 'ambiente', '.env' ou null (não achou).
 */
export function doAmbienteOuDoArquivo(nome, { raiz, ambiente = process.env }) {
  if (ambiente[nome]) return { valor: ambiente[nome], origem: 'ambiente', falta: null }
  const { valor, falta } = valorDoArquivo({ ...lerArquivos(raiz), nome })
  if (falta !== null) return { valor: null, origem: null, falta }
  return { valor, origem: valor === '' ? null : ARQUIVO, falta: null }
}
