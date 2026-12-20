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
