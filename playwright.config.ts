import { randomBytes } from 'node:crypto'
import { defineConfig, devices } from '@playwright/test'
import {
  ORIGEM_DO_BANCO_FALSO,
  VARIAVEIS_DO_BANCO_FALSO,
} from './tests/e2e/banco-falso/constantes.mjs'
import { NOME as NOME_DA_CHAVE_DE_SERVICO, lerValorDeProva } from './tests/valor-de-prova.mjs'

/*
 * As sete larguras vem do item C1 do docs/checklist-validacao.md e do FR-015.
 * Cada uma vira um projeto proprio, para que a saida diga QUAL largura falhou.
 */
export const LARGURAS = [360, 390, 430, 480, 768, 1024, 1280] as const

/*
 * Os dois modos do interruptor "em construcao" (src/proxy.ts), um servidor
 * para cada. A 3000 e o `baseURL`: fica PUBLICADA para que os specs da raiz e
 * da vitrine rodem sem nenhuma mudanca. A 3001 fica NAO publicada, que e o que
 * a producao mostra ate a R1. O spec do interruptor importa as duas origens.
 */
export const ORIGEM_PUBLICADO = 'http://localhost:3000'
export const ORIGEM_NAO_PUBLICADO = 'http://localhost:3001'

/*
 * O terceiro servidor: site publicado E R2 ligada, para o e2e de /noticias (change
 * pagina-noticias, tarefa 3.5; design.md D11). Ele lê o banco falso do e2e
 * (tests/e2e/banco-falso/), e nunca um projeto do Supabase. A 3002 fica livre para o
 * scripts/prints-do-site.mjs.
 */
export const ORIGEM_R2_LIGADA = 'http://localhost:3003'

/*
 * O site NÃO publicado com a R2 LIGADA (change pagina-eventos, tarefa 3.6): o
 * SITE_PUBLICADO vence, e este servidor tem de responder igual ao da 3001. Quem confere é
 * o regra-a-r1-identica.spec.ts.
 */
export const ORIGEM_NAO_PUBLICADO_R2_LIGADA = 'http://localhost:3004'

/*
 * Os estados da página que dependem do banco (vazio, categoria vazia, indisponível) trocam
 * o modo do banco falso, que é um só para todos os testes. Por isso eles rodam num projeto
 * próprio, DEPOIS dos sete projetos das larguras (dependencies), e nunca ao mesmo tempo
 * que outro teste que lê /noticias. O spec mede as sete larguras por dentro.
 */
const SPEC_DOS_ESTADOS = '**/noticias-estados.spec.ts'

/*
 * Os estados de /eventos, o sinal de espera e a contagem de consultas com a R2 desligada (change
 * pagina-eventos, 3.4 a 3.7) e os estados da inicial com a R2 (change inicio-com-agenda-e-noticias,
 * 3.3) usam o mesmo banco falso, e por isso rodam depois do projeto acima, e não junto dele.
 */
const SPEC_DOS_EVENTOS_EM_SERIE = '**/eventos-estados.spec.ts'

/*
 * O banco lento, mudo ou fora (change banco-sempre-acordado, D7): as visitas juntas, a pausa depois
 * de uma falha e, num site à parte com cópia do build, a resposta guardada. É o último de todos:
 * no fim, o banco falso responde 200, que o site guarda, e nenhum outro teste pode estar lendo.
 */
const SPEC_DO_BANCO_COM_FALHA = '**/banco-com-falha.spec.ts'

/*
 * O motor de todo navegador do iPhone e o WebKit, e nao o Chromium (Q1 (c) da
 * homologacao-r1, design.md, D4). Ele roda em duas larguras so, 390 e 1280, e
 * so no spec dele: os outros specs continuam medindo as sete LARGURAS no
 * Chromium, e quem conta "em quantas larguras" (o menu-por-teclado.spec.ts)
 * continua contando 7. Por isso o LARGURAS nao muda, e os projetos do Chromium
 * ignoram este spec.
 */
const SPEC_DO_WEBKIT = '**/navegadores.spec.ts'

/*
 * O painel desligado (change entrar-no-painel, D6), no endereço do site e no dele (change
 * painel-em-subdominio, D9): são dois specs. Uma largura basta, porque eles só medem respostas.
 * O painel ligado tem a própria suíte: playwright.painel.config.ts.
 */
const SPEC_DO_PAINEL_DESLIGADO = '**/painel-desligado*.spec.ts'
const LARGURA_DO_PAINEL_DESLIGADO = 1280

/*
 * O que os quatro servidores do site recebem a mais (change seguranca-do-painel, D7): no lugar da
 * chave de serviço, o valor de prova do ci.yml, que não é segredo, e o arquivo que responde se
 * ele chegou ao processo. O valor do processo vence o do `.env`: nenhum destes servidores recebe
 * a chave de quem roda. Quem procura o valor é o chave-e-origem-nas-respostas.spec.ts.
 */
const EM_TODOS = {
  [NOME_DA_CHAVE_DE_SERVICO]: lerValorDeProva(),
  NODE_OPTIONS: [process.env.NODE_OPTIONS, '--import ./tests/e2e/valor-no-servidor.mjs']
    .filter(Boolean)
    .join(' '),
  /*
   * O painel desligado, dito, e não ausente: o `.env` de quem roda pode ligá-lo. E o sal da contagem,
   * sorteado: sem ele, uma ação que passasse pelo interruptor pararia antes de pedir qualquer coisa
   * ao banco, e o painel-desligado.spec.ts contaria 0 pedidos sem ter provado nada.
   */
  PAINEL_PUBLICADO: 'false',
  SAL_DO_RESUMO_DE_ORIGEM: randomBytes(32).toString('base64url'),
}

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL: ORIGEM_PUBLICADO,
    trace: 'on-first-retry',
  },
  projects: [
    ...LARGURAS.map((largura) => ({
      name: `largura-${largura}`,
      testIgnore: [
        SPEC_DO_WEBKIT,
        SPEC_DOS_ESTADOS,
        SPEC_DOS_EVENTOS_EM_SERIE,
        SPEC_DO_BANCO_COM_FALHA,
        ...(largura === LARGURA_DO_PAINEL_DESLIGADO ? [] : [SPEC_DO_PAINEL_DESLIGADO]),
      ],
      use: { ...devices['Desktop Chrome'], viewport: { width: largura, height: 900 } },
    })),
    {
      name: 'noticias-estados',
      testMatch: SPEC_DOS_ESTADOS,
      /* Os do WebKit também leem o banco falso, e só valem com ele no modo normal. */
      dependencies: [
        ...LARGURAS.map((largura) => `largura-${largura}`),
        'webkit-390',
        'webkit-1280',
      ],
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } },
    },
    {
      name: 'eventos-estados',
      testMatch: SPEC_DOS_EVENTOS_EM_SERIE,
      dependencies: ['noticias-estados'],
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } },
    },
    {
      name: 'banco-com-falha',
      testMatch: SPEC_DO_BANCO_COM_FALHA,
      dependencies: ['eventos-estados'],
      use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 900 } },
    },
    /*
     * 390 px pelo dispositivo de iPhone do Playwright: viewport de celular, toque
     * e escala de tela do aparelho, e nao so a largura. O iPhone 14 e um dos que
     * tem exatamente 390 px de largura.
     */
    {
      name: 'webkit-390',
      testMatch: SPEC_DO_WEBKIT,
      use: { ...devices['iPhone 14'] },
    },
    /* 1280 px pelo Safari de computador, com a mesma altura dos projetos do Chromium. */
    {
      name: 'webkit-1280',
      testMatch: SPEC_DO_WEBKIT,
      use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 900 } },
    },
  ],
  /*
   * Roda contra a versao COMPILADA, nunca contra o servidor de desenvolvimento:
   * em modo dev nao ha minificacao nem otimizacao de imagem, e o numero que sai
   * nao descreve o que o visitante recebe.
   *
   * Uma compilacao so, o banco falso e quatro servidores do site. O Playwright sobe a lista NA
   * ORDEM e espera cada um responder antes do proximo: o da 3000 compila e inicia, e os
   * outros so iniciam, com a compilacao dele. O modo e lido quando o
   * servidor inicia, nao quando compila (design.md, D5).
   *
   * `false` explicito, e nao variavel ausente, na 3001: o `next start` le o
   * `.env.local` de quem roda, e quem tiver `SITE_PUBLICADO=true` ali veria a
   * 3001 publicada. O valor do processo vence o do arquivo.
   *
   * `R2_PUBLICADA: 'false'` nos dois, pelo mesmo motivo (change pagina-noticias, D11):
   * a R2 desligada e o que a regra A confere, e quem tiver `R2_PUBLICADA=true` no `.env`
   * para ver a pagina de Noticias nao pode muda-lo. O servidor com a R2 ligada, para o
   * e2e de /noticias, e o quarto da lista (`r2-ligada-3003`, tarefa 3.5).
   *
   * O BANCO DO BUILD (change pagina-noticias, 3.5): o Next escreve o valor de toda variavel
   * NEXT_PUBLIC_ no codigo compilado. Por isso o build do e2e recebe o endereco e a chave do
   * banco falso (tests/e2e/banco-falso/constantes.mjs), e nao os do `.env` de quem roda:
   * nenhum servidor do e2e le um projeto do Supabase. O banco falso sobe primeiro.
   *
   * `stdout: 'pipe'` deixa a saida do build e do start aparecer no terminal,
   * para que se possa contar quantas vezes a compilacao rodou.
   */
  webServer: [
    {
      name: 'banco-falso',
      command: 'node tests/e2e/banco-falso/servidor.mjs',
      url: `${ORIGEM_DO_BANCO_FALSO}/__estado`,
      stdout: 'pipe',
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      name: 'publicado-3000',
      command: 'npm run build && npm run start',
      url: ORIGEM_PUBLICADO,
      env: {
        ...VARIAVEIS_DO_BANCO_FALSO,
        ...EM_TODOS,
        SITE_PUBLICADO: 'true',
        R2_PUBLICADA: 'false',
      },
      stdout: 'pipe',
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
    {
      name: 'nao-publicado-3001',
      command: 'npm run start -- -p 3001',
      url: ORIGEM_NAO_PUBLICADO,
      env: {
        ...VARIAVEIS_DO_BANCO_FALSO,
        ...EM_TODOS,
        SITE_PUBLICADO: 'false',
        R2_PUBLICADA: 'false',
      },
      stdout: 'pipe',
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
    {
      /* Confere o build antes de iniciar: com projeto do Supabase nele, nao inicia. */
      name: 'r2-ligada-3003',
      command: 'node tests/e2e/banco-falso/iniciar-site-com-r2.mjs 3003',
      url: ORIGEM_R2_LIGADA,
      /* As outras variáveis, o próprio script as põe. */
      env: EM_TODOS,
      stdout: 'pipe',
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
    {
      name: 'nao-publicado-r2-ligada-3004',
      command: 'npm run start -- -p 3004',
      url: ORIGEM_NAO_PUBLICADO_R2_LIGADA,
      env: {
        ...VARIAVEIS_DO_BANCO_FALSO,
        ...EM_TODOS,
        SITE_PUBLICADO: 'false',
        R2_PUBLICADA: 'true',
      },
      stdout: 'pipe',
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
  ],
})
