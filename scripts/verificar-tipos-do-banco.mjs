#!/usr/bin/env node
/*
 * T017 — impede que os tipos versionados divirjam do banco em silêncio.
 *
 * Regera os tipos a partir do esquema e compara com `src/lib/supabase/tipos.ts`. Se
 * diferirem, falha mostrando o que cada lado tem. Sem este passo, "os tipos estão
 * atualizados" é promessa: o arquivo continua compilando depois que alguém altera o
 * banco, só que descrevendo um esquema que não existe mais (FR-005).
 *
 * TRÊS SAÍDAS, como o verificador de RLS, e pelo mesmo motivo (RP-12):
 *   1. NAO VERIFICADO — não deu para regerar, ou para comparar. Sai com erro, com
 *      `linhas comparadas: 0` e a linha `causa:`.
 *   2. DIVERGENTE — regerou e o versionado está diferente. Sai com erro, dizendo
 *      quantas linhas só o banco tem e quantas só o versionado tem.
 *   3. VERIFICADO — regerou e bate, com o número de linhas comparadas.
 *
 * COM `--gravar` (o `npm run banco:tipos`), regera do projeto de PRODUCAO, pelo
 * identificador fixo, e escreve o arquivo versionado só se a regeração deu certo. Não usa
 * o projeto a que a CLI desta máquina está ligada, que é o de teste
 * (papeis-da-diretoria-no-banco-2).
 *
 * Este arquivo só lê o endereço do projeto, chama a ferramenta, lê o arquivo
 * versionado e imprime. A causa da falha, o mascaramento e a comparação por conteúdo
 * estão em ./verificar-tipos-do-banco/funcoes.mjs, que o teste usa com respostas
 * simuladas (change banco-acordado-e-tipos, D3 e D4).
 *
 * O identificador do projeto NÃO é segredo: vem da NEXT_PUBLIC_SUPABASE_URL, que já
 * vai para o navegador. No CI ele chega pela variável de ambiente; na máquina de quem
 * desenvolve, pelo .env. Nenhum segredo é lido por este script — a autenticação é o
 * token da CLI, que a ferramenta lê sozinha. No CI, a SUPABASE_ACCESS_TOKEN; na máquina,
 * ver README, "O token da CLI do Supabase": o dos agentes não alcança a produção.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { IDENTIFICADOR_DE_PRODUCAO } from './projetos-do-banco/funcoes.mjs'
import { doAmbienteOuDoArquivo } from './arquivo-de-variaveis/funcoes.mjs'
import {
  ARQUIVO_VERSIONADO,
  conferir,
  gravar,
  naoVerificado,
  OUTRA_CAUSA,
  semEndereco,
} from './verificar-tipos-do-banco/funcoes.mjs'

const VARIAVEL = 'NEXT_PUBLIC_SUPABASE_URL'

/*
 * Ambiente primeiro (é assim que o CI passa o valor), .env depois, pelo leitor único
 * (LB-21). Devolve { ref, falta }: com falta (o nome também no .env.local, ou a linha
 * ambígua), a conferência termina NAO VERIFICADO, sem chamar a ferramenta.
 */
function referencia() {
  const { valor, falta } = doAmbienteOuDoArquivo(VARIAVEL, { raiz: process.cwd() })
  if (falta !== null) return { ref: null, falta }
  return { ref: /^https:\/\/([a-z0-9]{20})\.supabase\.co\/?$/.exec(valor)?.[1] ?? null, falta }
}

/*
 * Chama a ferramenta. Devolve { falhou, texto }: os tipos, quando deu certo, ou o que
 * ela escreveu, quando falhou. A CLI escreve o erro na saída de erro ou, em JSON, na
 * saída padrão: as duas vão juntas. A mensagem do Node só entra quando o processo não
 * terminou sozinho, ou quando a ferramenta não escreveu nada.
 */
function regerar(ref) {
  try {
    const tipos = execFileSync(
      'npx',
      ['supabase', 'gen', 'types', 'typescript', '--project-id', ref],
      {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
        shell: true,
        maxBuffer: 32 * 1024 * 1024,
      }
    )
    return { falhou: false, texto: tipos }
  } catch (erro) {
    const escrito = [erro.stderr, erro.stdout].filter(Boolean).join('\n')
    const doNode = String(erro.message ?? '')
    if (typeof erro.status !== 'number') return { falhou: true, texto: `${doNode}\n${escrito}` }
    return { falhou: true, texto: escrito.trim() === '' ? doNode : escrito }
  }
}

// O texto do arquivo versionado, ou null quando ele não existe.
function lerVersionado() {
  try {
    return readFileSync(ARQUIVO_VERSIONADO, 'utf8')
  } catch {
    return null
  }
}

function conferirOVersionado() {
  const { ref, falta } = referencia()
  if (falta !== null) return naoVerificado({ causa: OUTRA_CAUSA.ENDERECO, motivo: [falta] })
  return ref === null
    ? semEndereco(VARIAVEL)
    : conferir({ ref, regeracao: regerar(ref), versionado: lerVersionado() })
}

const resultado = process.argv.includes('--gravar')
  ? gravar({
      ref: IDENTIFICADOR_DE_PRODUCAO,
      regeracao: regerar(IDENTIFICADOR_DE_PRODUCAO),
      escrever: (texto) => writeFileSync(ARQUIVO_VERSIONADO, texto, 'utf8'),
    })
  : conferirOVersionado()

for (const linha of resultado.saida) console.log(linha)
for (const linha of resultado.erro) console.error(linha)
process.exitCode = resultado.codigo
