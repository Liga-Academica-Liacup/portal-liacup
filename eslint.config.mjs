import { readdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import proximoCoreWebVitals from 'eslint-config-next/core-web-vitals'
import proximoTypescript from 'eslint-config-next/typescript'
import jsxA11y from 'eslint-plugin-jsx-a11y'

const raiz = dirname(fileURLToPath(import.meta.url))

/*
 * O eslint-config-next 16 ja e config flat nativa e registra os plugins `import`
 * e `jsx-a11y`. Por isso nao usamos FlatCompat, que exigiria @eslint/eslintrc —
 * uma dependencia transitiva usada como direta, que e justamente o que a tabela
 * de dependencias do plan.md nao admite. Os dois plugins seguem declarados no
 * package.json porque usamos as regras deles diretamente aqui embaixo.
 */

/*
 * ZONAS GERADAS — a parte que nao pode apodrecer.
 *
 * A regra "uma feature nunca importa de outra" precisa de uma zona por feature.
 * Escrever essas zonas a mao significa que criar features/eventos e esquecer de
 * registra-la deixa o buraco aberto, com o CI verde. Entao lemos os diretorios
 * de src/features/ agora, em tempo de carga, e emitimos uma zona por feature.
 * Feature nova nasce protegida, sem ninguem lembrar de nada.
 */
function zonasEntreFeatures() {
  const base = join(raiz, 'src', 'features')
  if (!existsSync(base)) return []
  return readdirSync(base, { withFileTypes: true })
    .filter((entrada) => entrada.isDirectory())
    .map((entrada) => ({
      target: `./src/features/${entrada.name}`,
      from: './src/features',
      except: [`./${entrada.name}`],
      message:
        `A feature "${entrada.name}" nao pode importar de outra feature. ` +
        'Duas features que precisam conversar conversam pela rota que as compoe, em src/app/. ' +
        'Ver docs/PADROES-DE-CODIGO.md, secao 1.',
    }))
}

const zonasFixas = [
  {
    target: './src/componentes/ui',
    from: './src/features',
    message:
      'componentes/ui nao pode importar de features. A camada base nao conhece dominio: ' +
      'ela recebe props e desenha. Ver docs/PADROES-DE-CODIGO.md, secao 1.',
  },
  {
    target: './src/componentes/ui',
    from: './src/lib/supabase',
    message: 'componentes/ui nao pode falar com o banco. Quem fala e features/<dominio>/dados.ts.',
  },
  {
    target: './src/componentes/ui',
    from: './src/app',
    message: 'componentes/ui nao pode conhecer rota. Ver docs/PADROES-DE-CODIGO.md, secao 1.',
  },
  {
    target: './src/componentes/padroes',
    from: './src/features',
    message: 'componentes/padroes nao pode importar de features.',
  },
  {
    target: './src/componentes/padroes',
    from: './src/lib/supabase',
    message: 'componentes/padroes nao pode falar com o banco.',
  },
  {
    target: './src/componentes/layout',
    from: './src/features',
    message:
      'componentes/layout nao pode importar de features. Um cabecalho nao conhece noticia: ' +
      'quem compoe e a rota, que passa por props. Ver docs/PADROES-DE-CODIGO.md, secao 1.',
  },
  {
    target: './src/componentes/layout',
    from: './src/lib/supabase',
    message:
      'componentes/layout nao pode falar com o banco. Quem fala e features/<dominio>/dados.ts.',
  },
  {
    target: './src/componentes/layout',
    from: './src/app',
    message: 'componentes/layout nao pode conhecer rota. Ver docs/PADROES-DE-CODIGO.md, secao 1.',
  },
  {
    target: './src/lib',
    from: './src/features',
    message:
      'lib nao pode importar de features. Camada de apoio que conhece quem apoia deixa de ser apoio. ' +
      'Ver docs/PADROES-DE-CODIGO.md, secao 1.',
  },
  {
    target: './src/lib',
    from: './src/componentes',
    message: 'lib nao pode importar de componentes.',
  },
  {
    target: './src/lib',
    from: './src/app',
    message: 'lib nao pode importar de app.',
  },
]

/*
 * Os seletores da barreira 2 da chave de servico, um por forma de leitura. Ficam em
 * constantes porque a excecao de tests/ (mais abaixo) repete os dois primeiros: no
 * ESLint, o bloco que vem depois troca a lista inteira de seletores da regra.
 */
const LEITURA_DIRETA_DA_CHAVE = {
  selector:
    "MemberExpression[object.object.name='process'][object.property.name='env']" +
    "[property.name='SUPABASE_SERVICE_ROLE_KEY']",
  message:
    'So src/lib/supabase/servidor.ts pode ler a chave de servico. Ela ignora todas as ' +
    'politicas de acesso, e no navegador nao ha como despublicar o que ja foi baixado. ' +
    'Para leitura e escrita comuns existe criarClienteDeServidor(), que respeita as ' +
    'politicas. Ver docs/PADROES-DE-CODIGO.md, secao 8.1, RP-09.',
}

// O TemplateElement pega o nome entre crases, num template sem expressao (achado A1 do
// guardiao, papeis-da-diretoria-no-banco-3), como a regra do modulo do processo, abaixo.
const NOME_DA_CHAVE_EM_TEXTO = {
  selector:
    "Literal[value='SUPABASE_SERVICE_ROLE_KEY'], " +
    "TemplateElement[value.cooked='SUPABASE_SERVICE_ROLE_KEY']",
  message:
    'O NOME da chave de servico tambem so aparece em src/lib/supabase/servidor.ts. ' +
    'Ler a variavel por nome montado em texto contorna a regra acima sem contornar o ' +
    'risco. Ver docs/PADROES-DE-CODIGO.md, secao 8.1, RP-09.',
}

/*
 * LB-11 (papeis-da-diretoria-no-banco-3, D3). As duas regras acima nao pegavam
 * `const { SUPABASE_SERVICE_ROLE_KEY } = process.env` nem `const e = process.env`
 * seguido de `e.SUPABASE_SERVICE_ROLE_KEY`. Esta recusa todo uso de `process.env`
 * que nao seja o objeto de uma leitura de membro (`process.env.X`, `process.env['X']`):
 * a desestruturacao, a copia para outro nome, o ambiente inteiro como argumento, o
 * espalhamento e o `in`. Limite dito: `process.env[nome]`, com o nome montado numa
 * variavel, continua passando; quem pega o vazamento e a barreira 3.
 */
const AMBIENTE_FORA_DE_LEITURA_DE_MEMBRO = {
  selector:
    "MemberExpression[object.name='process'][property.name='env']" +
    ':not(MemberExpression > MemberExpression.object)',
  message:
    'Leia o ambiente so por membro, como process.env.NOME. Desestruturar process.env ou ' +
    'guarda-lo noutro nome tira a leitura da vista da regra que protege a chave de ' +
    'servico. Ver docs/PADROES-DE-CODIGO.md, secao 8.1, RP-09.',
}

/*
 * O mesmo achado, um nivel acima (papeis-da-diretoria-no-banco-3, 3.4): a regra de cima
 * olha `process.env`, e `const { env } = process` ou `const p = process; p.env.X` nao
 * tem `process.env` escrito. Esta recusa todo uso do identificador `process` que nao
 * seja o objeto de uma leitura de membro (`process.env`, `process.exit()`,
 * `process.cwd()` passam). Ficam de fora so os lugares em que `process` e nome de
 * propriedade, e nao a variavel: `obj.process` e a chave `{ process: 1 }`.
 */
const PROCESSO_FORA_DE_LEITURA_DE_MEMBRO = {
  selector:
    "Identifier[name='process']" +
    ':not(MemberExpression > Identifier.object)' +
    ':not(MemberExpression[computed=false] > Identifier.property)' +
    ':not(Property[computed=false] > Identifier.key)',
  message: AMBIENTE_FORA_DE_LEITURA_DE_MEMBRO.message,
}

/*
 * Rodada 2 do revisor (papeis-da-diretoria-no-banco-3, D3): os caminhos ate o ambiente
 * que nao escrevem `process.env` nem o identificador `process` solto. Mesma mensagem.
 *
 * - leitura computada do processo: `process['env']`, e `process['env'].X` tambem;
 *   `process.env['X']` continua passando, porque o objeto ali e `process.env`;
 * - o modulo pelo nome, `process` ou `node:process`, em texto: pega de uma vez o
 *   `import ... from`, o `export ... from`, o `require()`, o `import()` e
 *   `globalThis['process']`. Falso positivo aceito: o texto "process" sozinho;
 * - o processo pelo objeto global: `globalThis.process`, `global.process`;
 * - a desestruturacao da chave `process`: `const { process: p } = globalThis`.
 */
const PROCESSO_POR_LEITURA_COMPUTADA = {
  selector: "MemberExpression[object.name='process'][computed=true]",
  message: AMBIENTE_FORA_DE_LEITURA_DE_MEMBRO.message,
}

const MODULO_DO_PROCESSO_EM_TEXTO = {
  selector: 'Literal[value=/^(node:)?process$/], TemplateElement[value.cooked=/^(node:)?process$/]',
  message: AMBIENTE_FORA_DE_LEITURA_DE_MEMBRO.message,
}

const PROCESSO_PELO_OBJETO_GLOBAL = {
  selector:
    "MemberExpression[property.name='process'][object.name=/^(globalThis|global|window|self)$/]",
  message: AMBIENTE_FORA_DE_LEITURA_DE_MEMBRO.message,
}

const PROCESSO_DESESTRUTURADO = {
  selector: "ObjectPattern > Property[computed=false][key.name='process']",
  message: AMBIENTE_FORA_DE_LEITURA_DE_MEMBRO.message,
}

// As da rodada 2 valem tambem em tests/: medido em 20/12/2026, nao pegam nada la.
const FORMAS_DA_RODADA_2 = [
  PROCESSO_POR_LEITURA_COMPUTADA,
  MODULO_DO_PROCESSO_EM_TEXTO,
  PROCESSO_PELO_OBJETO_GLOBAL,
  PROCESSO_DESESTRUTURADO,
]

const configuracao = [
  {
    ignores: [
      'node_modules/**',
      '.next/**',
      'out/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      '.lighthouseci/**',
      'liacup.css',
      'next-env.d.ts',
    ],
  },
  ...proximoCoreWebVitals,
  ...proximoTypescript,
  {
    // O plugin ja vem registrado pelo config do Next; aqui so subimos o conjunto
    // de regras para o recomendado completo (Principio II da constitution).
    rules: { ...jsxA11y.configs.recommended.rules },
  },
  {
    rules: {
      'import/no-restricted-paths': [
        'error',
        { basePath: raiz, zones: [...zonasFixas, ...zonasEntreFeatures()] },
      ],
    },
  },

  /*
   * BARREIRA 2 DA CHAVE DE SERVICO (F02 T031).
   *
   * A chave de servico ignora TODAS as politicas de acesso. Se chegar ao
   * navegador, qualquer pessoa passa a ter acesso total ao banco — e nao ha como
   * despublicar o que ja foi baixado. E o unico item desta feature capaz de dano
   * irreversivel.
   *
   * Esta regra recusa a variavel em qualquer arquivo, e o alivio vem logo abaixo
   * para o unico autorizado. Escrita nesta ordem de proposito: um arquivo novo
   * nasce proibido. A lista de excecoes e que precisa crescer conscientemente,
   * nunca a lista de proibicoes.
   *
   * ELA VERIFICA O CODIGO, E POR ISSO NAO BASTA. Um valor chega ao navegador sem
   * nenhum arquivo de cliente mencionar a variavel: basta um componente de
   * servidor passa-lo como prop. Quem pega esse caso e a barreira 3, que varre o
   * pacote compilado — o artefato, nao o codigo.
   */
  {
    rules: {
      'no-restricted-syntax': [
        'error',
        LEITURA_DIRETA_DA_CHAVE,
        NOME_DA_CHAVE_EM_TEXTO,
        AMBIENTE_FORA_DE_LEITURA_DE_MEMBRO,
        PROCESSO_FORA_DE_LEITURA_DE_MEMBRO,
        ...FORMAS_DA_RODADA_2,
      ],
    },
  },
  {
    /*
     * O UNICO arquivo autorizado. Se esta lista ganhar um segundo caminho de
     * src/, a barreira 2 deixou de valer a pena — e a conversa e sobre por que,
     * nao sobre acrescentar a linha.
     */
    files: ['src/lib/supabase/servidor.ts'],
    rules: { 'no-restricted-syntax': 'off' },
  },
  {
    /*
     * Os scripts de linha de comando rodam no Node, nunca sao empacotados e
     * nunca chegam a navegador nenhum: a purga precisa da chave para ignorar as
     * politicas, e o verificador da barreira 3 precisa do nome para procura-lo
     * no pacote. Esta excecao nao abre a porta que a barreira fecha.
     */
    files: ['scripts/**'],
    rules: { 'no-restricted-syntax': 'off' },
  },
  {
    /*
     * tests/ fica fora so das regras do LB-11, e continua com as duas primeiras.
     * Motivo (papeis-da-diretoria-no-banco-3, D3): teste nunca e empacotado nem
     * chega a navegador nenhum, e os testes das barreiras conferem o ambiente por
     * nome (`nome in process.env`) e copiam o ambiente para o processo filho
     * (`{ ...process.env }`). Medido em 20/12/2026: sem esta excecao, a regra pega
     * 2 arquivos de tests/, sem fechar risco nenhum. As formas da rodada 2 continuam
     * valendo aqui: nenhuma delas pega arquivo de tests/.
     */
    files: ['tests/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        LEITURA_DIRETA_DA_CHAVE,
        NOME_DA_CHAVE_EM_TEXTO,
        ...FORMAS_DA_RODADA_2,
      ],
    },
  },
]

export default configuracao
