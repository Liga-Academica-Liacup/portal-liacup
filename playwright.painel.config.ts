import { join } from 'node:path'
import { defineConfig, devices } from '@playwright/test'
import { NOME as NOME_DA_CHAVE_DE_SERVICO, lerValorDeProva } from './tests/valor-de-prova.mjs'

/*
 * A SUÍTE DO PAINEL, contra contas de verdade (change entrar-no-painel, D6). É outra configuração
 * porque o e2e de sempre roda com o painel desligado e com o banco falso, que não tem contas.
 *
 * Só roda por `npm run test:painel` ou `npm run test:painel:local`: são eles que recusam produção,
 * compilam a cópia do site, contam as contas antes e depois e apagam o que sobrar. Os testes são
 * os `tests/painel/*.painel.ts`: com esse nome, nem o Vitest nem o e2e os pegam.
 *
 * NADA DO QUE SE DIGITA FICA GRAVADO: sem rastro, vídeo, print nem relatório em arquivo, e sem o
 * texto da tela que o Playwright grava quando um teste falha.
 */
process.env.PLAYWRIGHT_NO_COPY_PROMPT = '1'

const PASTA = process.env.SUITE_DO_PAINEL_PASTA
const PRIMEIRA_PORTA = Number(process.env.SUITE_DO_PAINEL_PORTA)
if (!PASTA || !PRIMEIRA_PORTA)
  throw new Error('A suíte do painel só roda por `npm run test:painel` ou `test:painel:local`.')

/** O que os servidores escrevem, para os testes conferirem que nada pessoal foi parar lá. */
export const registroDe = (nome: string) => join(PASTA, `registro-${nome}.txt`)

/*
 * OS DOIS ENDEREÇOS (change painel-em-subdominio, D1 e D9): o mesmo servidor é o painel em
 * `painel.localhost` e o site em `localhost`. O navegador acha os dois sozinho; quem pede de fora dele
 * passa por tests/pedido-fora-do-navegador.ts.
 */
const servidor = (nome: string, posicao: number, variaveis: Record<string, string>) => ({
  nome,
  /** O endereço do painel. */
  origem: `http://painel.localhost:${PRIMEIRA_PORTA + posicao}`,
  origemDoSite: `http://localhost:${PRIMEIRA_PORTA + posicao}`,
  porta: PRIMEIRA_PORTA + posicao,
  variaveis: {
    SITE_PUBLICADO: 'true',
    PAINEL_PUBLICADO: 'true',
    R2_PUBLICADA: 'false',
    NEXT_PUBLIC_SUPABASE_URL: process.env.SUPABASE_TESTE_URL ?? '',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.SUPABASE_TESTE_ANON_KEY ?? '',
    SAL_DO_RESUMO_DE_ORIGEM: process.env.SAL_DO_RESUMO_DE_ORIGEM ?? '',
    ...variaveis,
  },
})

/** O painel no ar, como vai ser em produção. */
export const NO_AR = servidor('no-ar', 0, {})
/** Sem o sal, a contagem de tentativas não funciona. */
export const SEM_SAL = servidor('sem-sal', 1, { SAL_DO_RESUMO_DE_ORIGEM: '' })
/** O painel ligado, com o site não publicado, que vence. */
export const NAO_PUBLICADO = servidor('nao-publicado', 2, { SITE_PUBLICADO: 'false' })
/** Fala com o Supabase por um intermediário que o teste derruba (tests/painel/intermediario.ts). */
export const PORTA_DO_INTERMEDIARIO = PRIMEIRA_PORTA + 4
export const QUE_CAI = servidor('que-cai', 3, {
  NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${PORTA_DO_INTERMEDIARIO}`,
})
/** Como uma prévia da Vercel, onde o site e o painel têm o mesmo endereço, seja ele qual for. */
export const PREVIA = {
  ...servidor('previa', 5, { VERCEL_ENV: 'preview' }),
  origem: `http://previa.localhost:${PRIMEIRA_PORTA + 5}`,
}
/*
 * OS DOIS COM AS PÁGINAS DA R2 LIGADAS (change painel-de-noticias, D6). Depois de salvar, o Next busca a
 * lista por dentro, no lado do site. Só aqui `/noticias` do site responde: nos outros ela é 404, e o
 * teste ficaria verde sem provar que a página mostrada é a do painel.
 */
export const R2_LIGADA = servidor('r2-ligada', 6, { R2_PUBLICADA: 'true' })
export const PREVIA_COM_R2 = {
  ...servidor('previa-com-r2', 7, { VERCEL_ENV: 'preview', R2_PUBLICADA: 'true' }),
  origem: `http://previa.localhost:${PRIMEIRA_PORTA + 7}`,
}
export const SERVIDORES = [NO_AR, SEM_SAL, NAO_PUBLICADO, QUE_CAI, PREVIA, R2_LIGADA, PREVIA_COM_R2]

/** Os servidores não recebem a chave de serviço, e sim o valor de prova, que não é segredo. */
const EM_TODOS = {
  [NOME_DA_CHAVE_DE_SERVICO]: lerValorDeProva(),
  SUPABASE_TESTE_SERVICE_ROLE_KEY: '',
  NODE_OPTIONS: '--import ./tests/e2e/valor-no-servidor.mjs',
}

const DO_IPHONE = '**/navegadores.painel.ts'
/* Mede tempo, ou enche a contagem até o teto (change recuperar-a-senha, 4.2). Roda depois de todos:
   a máquina ocupada mudaria o tempo, e o teto apagaria as linhas de outro teste. */
const SOZINHOS = '**/*.sozinho.painel.ts'

export default defineConfig({
  testDir: './tests/painel',
  testMatch: '**/*.painel.ts',
  outputDir: join(PASTA, 'resultados'),
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  /* Sem nova tentativa: recusa que só às vezes acontece é defeito. */
  retries: 0,
  /* Os testes esperam rede, e não processador: cabem mais que a metade dos núcleos. */
  workers: process.env.CI ? 4 : 8,
  /* No projeto de teste, um teste espera a vez dele para entrar (tests/painel/apoio.ts). */
  timeout: process.env.SUPABASE_TESTE_URL?.startsWith('https:') ? 300_000 : 30_000,
  globalTimeout: 600_000,
  reporter: [['list']],
  use: { baseURL: NO_AR.origem, trace: 'off', video: 'off', screenshot: 'off' },
  projects: [
    {
      name: 'painel-chromium',
      testIgnore: [DO_IPHONE, SOZINHOS],
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } },
    },
    /* O motor do iPhone. */
    {
      name: 'painel-webkit-390',
      testMatch: DO_IPHONE,
      /* O WebKit ocupa o processador: com oito de uma vez, cada teste levava o triplo do tempo. */
      workers: 3,
      use: { ...devices['iPhone 14'] },
    },
    {
      name: 'painel-sozinho',
      testMatch: SOZINHOS,
      workers: 1,
      dependencies: ['painel-chromium', 'painel-webkit-390'],
    },
  ],
  webServer: SERVIDORES.map(({ nome, origemDoSite, porta, variaveis }) => ({
    name: nome,
    command: `node tests/painel/iniciar-site.mjs ${nome} ${porta}`,
    /* Quem pergunta se subiu é o Node, que não acha `painel.localhost` em toda máquina. */
    url: `${origemDoSite}/robots.txt`,
    env: { ...variaveis, ...EM_TODOS },
    stdout: 'pipe' as const,
    reuseExistingServer: false,
    timeout: 60_000,
  })),
})
