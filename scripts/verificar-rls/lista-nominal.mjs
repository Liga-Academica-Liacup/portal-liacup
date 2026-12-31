/*
 * A LISTA NOMINAL DO BANCO (change papeis-da-diretoria-no-banco-2, D7; -3, D4): tudo o que
 * os esquemas expostos pela API, o esquema privado e o armazenamento devem ter, e nada além. O
 * scripts/verificar-rls.mjs a compara com o catálogo, e falha pelo que sobra e pelo que
 * falta.
 *
 * MIGRAÇÃO QUE MUDA TABELA, FUNÇÃO, POLÍTICA, CONCESSÃO OU BALDE MUDA ESTE ARQUIVO NO MESMO
 * DIFF. É ele que deixa a mudança de acesso visível para quem revisa. Um teste em
 * tests/barreiras/ compara as colunas daqui com as das migrações.
 *
 * As condições das políticas estão como o Postgres as escreve de volta, e não como a
 * migração as escreveu. Cada fato é { tipo, objeto, papel, detalhe }, na forma que o
 * supabase/verificacoes/catalogo-de-acesso.sql devolve.
 */

/*
 * Os esquemas que a API expõe, e o privado (-3, D4). A lista exposta é a do `[api] schemas`
 * do supabase/config.toml, e um teste exige que as duas sejam iguais. O banco não guarda a
 * lista que a hospedagem expõe (medida M3 da -3), então um esquema exposto só pelo painel
 * não é visto aqui: o limite está no SEGURANCA.md §3. A consulta,
 * supabase/verificacoes/catalogo-de-acesso.sql, lê estes mesmos esquemas, e outro teste
 * confere.
 */
export const ESQUEMAS_EXPOSTOS = ['public', 'graphql_public']
export const ESQUEMA_PRIVADO = 'privado'

// As colunas que o público lê em cada coleção. `autor_id` não está em nenhuma (LB-30).
const DE_TODAS = ['id', 'publicado', 'arquivado', 'criado_em', 'alterado_em', 'ordem']
export const COLUNAS_DO_PUBLICO = {
  noticias: [
    ...DE_TODAS,
    'titulo',
    'resumo',
    'corpo',
    'imagem_url',
    'link_externo',
    'data_noticia',
    // pagina-noticias, 0017.
    'categoria',
    'fonte',
    // imagem-das-noticias, 0023.
    'foto_arquivo',
    'foto_descricao',
  ],
  eventos: [
    ...DE_TODAS,
    'titulo',
    'descricao',
    'data_evento',
    'local',
    'inscricao_url',
    // painel-de-eventos, 0024.
    'tipo',
    'data_fim',
    'observacao',
  ],
  conteudos_educativos: [...DE_TODAS, 'titulo', 'descricao', 'formato', 'link'],
  projetos: [...DE_TODAS, 'titulo', 'descricao', 'eixo'],
  materiais: [...DE_TODAS, 'titulo', 'descricao', 'arquivo_url', 'tipo'],
  leituras: [...DE_TODAS, 'titulo', 'autoria', 'referencia', 'link'],
  faq: [...DE_TODAS, 'pergunta', 'resposta'],
  ligantes: [...DE_TODAS, 'nome', 'cargo', 'curso', 'foto_url', 'eh_diretoria'],
  docentes: [...DE_TODAS, 'nome', 'titulacao', 'formacao', 'foto_url'],
  galeria_albuns: [...DE_TODAS, 'titulo', 'descricao', 'data_album', 'capa_url'],
  galeria_fotos: [...DE_TODAS, 'album_id', 'arquivo_url', 'legenda'],
}
export const COLECOES = Object.keys(COLUNAS_DO_PUBLICO)

/*
 * As colunas que a diretoria grava em cada coleção, ao criar e ao alterar: as que o público
 * lê, menos as que o banco preenche (seguranca-do-painel, D3, 0018). `autor_id`, a quarta
 * coluna do banco, já não está na lista do público.
 *
 * `noticias.imagem_url` ficou sem uso: a 0023 tirou a escrita dela, e a publicar-eventos a apaga.
 */
const DO_BANCO = ['id', 'criado_em', 'alterado_em']
export const SEM_ESCRITA_DA_DIRETORIA = { noticias: ['imagem_url'] }
export const COLUNAS_DA_DIRETORIA = Object.fromEntries(
  COLECOES.map((tabela) => [
    tabela,
    COLUNAS_DO_PUBLICO[tabela].filter(
      (coluna) => !DO_BANCO.includes(coluna) && !SEM_ESCRITA_DA_DIRETORIA[tabela]?.includes(coluna)
    ),
  ])
)

/*
 * Tabela sem política precisa estar aqui, com o motivo. Sem esta lista, o verificador
 * teria de aceitar qualquer tabela sem política.
 */
export const SEM_POLITICA_POR_DECISAO = new Map([
  [
    'public.controle_de_origem',
    'so a chave de servico escreve e le; nem a diretoria ve (FR-026, migracao 0011)',
  ],
  [
    'public.prova_da_contagem',
    'so a contagem de tentativas a le, e so a chave de servico a escreve; guarda o resumo da ' +
      'prova de cada ambiente do site (recuperar-a-senha, migracao 0020)',
  ],
])

/*
 * Política que alcança conta autenticada (`authenticated` ou PUBLIC) sem exigir
 * privado.abre_o_banco() precisa estar aqui, com o motivo: constar na lista nominal não
 * basta. A chave é a política inteira, 'objeto | papel | detalhe', para a exceção cair
 * quando a condição mudar. Hoje não há nenhuma.
 */
export const SEM_EXIGIR_PAPEL_POR_DECISAO = new Map()

/*
 * Visão, visão materializada ou função de um esquema exposto que a API alcança sem passar
 * pelas políticas precisa estar aqui, com o motivo (-3, D5): visão comum com os direitos
 * do dono, visão materializada que anon ou authenticated leem, e função com o poder do
 * dono que eles executam. A chave é o objeto, como o catálogo o escreve. Constar na lista
 * nominal não basta.
 *
 * A primeira é a contagem de tentativas (entrar-no-painel, D5; Q4 (a)): o site a chama com a
 * chave pública, e as tabelas que ela usa não têm política nenhuma. Desde a recuperar-a-senha
 * (Q1 (a), migração 0020), ela só atende quem manda a prova de que é o site.
 *
 * A função graphql_public.graphql(...) da plataforma não entra: nos dois
 * bancos medidos (local e teste, M2 da -3) ela roda com os direitos de quem chama, então a
 * Q6 do Portão 1 caiu.
 */
const CONTAR_TENTATIVA =
  'public.contar_tentativa(prova text, tipo text, endereco_resumido text, email_resumido text)'
export const ABERTOS_A_API_POR_DECISAO = new Map([
  [
    CONTAR_TENTATIVA,
    'o site conta as tentativas de entrar, recuperar e trocar a senha com a chave publica; sem a ' +
      'prova derivada do sal ela recusa antes de contar, e so responde se pode (Q4 (a) da ' +
      'entrar-no-painel, Q1 (a) da recuperar-a-senha, migracao 0020)',
  ],
])

const fato = (tipo, objeto, papel, detalhe) => ({ tipo, objeto, papel, detalhe })
const privilegios = (objeto, papel, nomes) =>
  nomes.map((nome) => fato('privilegio', objeto, papel, nome))

const ABRE_O_BANCO = '( SELECT privado.abre_o_banco() AS abre_o_banco)'
const PUBLICADO = '(publicado AND (NOT arquivado))'
const politica = (tabela, papel, operacao, using, check) =>
  fato(
    'politica',
    `public.${tabela}`,
    papel,
    `${operacao} permissive using ${using} check ${check}`
  )

// A chave de serviço ignora a segurança por linha, e a 0016 não mexeu nela.
const TUDO = [
  'SELECT',
  'INSERT',
  'UPDATE',
  'DELETE',
  'TRUNCATE',
  'REFERENCES',
  'TRIGGER',
  'MAINTAIN',
]
const TABELAS = [...COLECOES, 'mensagens', 'controle_de_origem', 'prova_da_contagem']
const FUNCOES_DE_GATILHO = [
  'public.tocar_alterado_em()',
  'public.descer_arquivamento_para_as_fotos()',
]

/*
 * O md5 do corpo de cada função, o texto entre os `$$` da migração, com as quebras em LF.
 * Sem ele, trocar o corpo de privado.abre_o_banco() abriria o banco com o verificador
 * verde. Quando uma migração muda a função de propósito, o valor novo é o que o teste "o
 * corpo das funções", de tests/barreiras/migracoes-de-acesso.test.mjs, calcula da migração
 * e mostra ao falhar. Não copie o valor que o verificador achou num projeto hospedado: ele
 * pode ser justamente a troca indevida.
 */
const CORPO = {
  'public.tocar_alterado_em()': 'c8105891d95007743618cfd335f62262',
  'public.descer_arquivamento_para_as_fotos()': 'da29858727d54a98dea3511d347aa77c',
  [CONTAR_TENTATIVA]: 'f503eb0570ad1824e41e75ccb3278004',
  'privado.abre_o_banco()': '6b48e7bfefdd0fefd6c9cec53faae975',
}
const funcao = (nome, poder) =>
  fato('funcao', nome, '', `${poder}, search_path="", corpo md5 ${CORPO[nome]}`)

/*
 * A função da plataforma no graphql_public, como medida no banco local e no projeto de
 * teste (M2 da -3): dono supabase_admin, direitos de quem chama, sem search_path fixo, e o
 * mesmo corpo nos dois, que só responde "pg_graphql extension is not enabled". Ligar o
 * GraphQL troca esse corpo, e o verificador falha pelo corpo e pela regra do D6. Nenhuma
 * migração a criou: se a plataforma mudar a função, a mudança aparece aqui como diferença,
 * e vira change. O graphql_public de produção não foi lido nesta change.
 */
const FUNCAO_DO_GRAPHQL =
  'graphql_public.graphql("operationName" text, query text, variables jsonb, extensions jsonb)'

/*
 * O armazenamento (imagem-das-noticias, D1, migração 0023): um balde, privado, e as quatro regras
 * dele. Cada regra diz a operação: sem isso, quem lê também assina um endereço que continua abrindo
 * depois de a notícia sair do ar. Conta sem papel não tem regra nenhuma, e não há regra de alterar.
 */
const NO_BALDE = "(bucket_id = 'fotos-das-noticias'::text)"
const NOME_EM_UUID = "(name ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'::text)"
const LER = ['object.get_authenticated', 'object.get_authenticated_info']
const APAGAR = ['object.delete', 'object.delete_many']
const nasOperacoes = (...nomes) =>
  `storage.allow_any_operation(ARRAY[${nomes.map((nome) => `'${nome}'::text`).join(', ')}])`
const existeNoticia = (condicao) => `(EXISTS ( SELECT 1 FROM noticias noticia WHERE ${condicao}))`
const USA_O_ARQUIVO = '((noticia.foto_arquivo)::text = objects.name)'
const daDiretoria = (operacoes, ...mais) =>
  `(${[NO_BALDE, NOME_EM_UUID, nasOperacoes(...operacoes), ABRE_O_BANCO, ...mais].join(' AND ')})`
const regra = (nome, papel, operacao, using, check) =>
  fato(
    'regra',
    `storage.objects "${nome}"`,
    papel,
    `${operacao} permissive using ${using} check ${check}`
  )
const ARMAZENAMENTO = [
  fato('balde', 'fotos-das-noticias', '', 'privado, ate 1048576 bytes, so image/webp'),
  regra(
    'publico abre a foto da noticia publicada',
    'anon',
    'SELECT',
    `(${NO_BALDE} AND ${nasOperacoes(...LER)} AND ` +
      existeNoticia(`(${USA_O_ARQUIVO} AND noticia.publicado AND (NOT noticia.arquivado))`) +
      ')',
    '-'
  ),
  regra(
    'diretoria abre e lista as fotos',
    'authenticated',
    'SELECT',
    daDiretoria([...LER, 'object.list', ...APAGAR]),
    '-'
  ),
  regra('diretoria envia foto', 'authenticated', 'INSERT', '-', daDiretoria(['object.upload'])),
  regra(
    'diretoria apaga foto que nenhuma noticia usa',
    'authenticated',
    'DELETE',
    daDiretoria(APAGAR, `(NOT ${existeNoticia(USA_O_ARQUIVO)})`),
    '-'
  ),
]

export const LISTA_NOMINAL = [
  ...TABELAS.map((tabela) => fato('tabela', `public.${tabela}`, '', 'rls ativo')),

  // Nenhuma visão.

  ...FUNCOES_DE_GATILHO.map((nome) => funcao(nome, 'security invoker')),
  funcao('privado.abre_o_banco()', 'security definer'),
  funcao(CONTAR_TENTATIVA, 'security definer'),
  fato(
    'funcao',
    FUNCAO_DO_GRAPHQL,
    '',
    'security invoker, corpo md5 4b822d188772a248642fbe43342f9f17'
  ),

  ...COLECOES.flatMap((tabela) => [
    politica(tabela, 'anon', 'SELECT', PUBLICADO, '-'),
    politica(tabela, 'authenticated', 'SELECT', ABRE_O_BANCO, '-'),
    politica(tabela, 'authenticated', 'INSERT', '-', ABRE_O_BANCO),
    politica(tabela, 'authenticated', 'UPDATE', ABRE_O_BANCO, ABRE_O_BANCO),
  ]),
  politica('mensagens', 'anon', 'INSERT', '-', 'true'),
  politica('mensagens', 'authenticated', 'SELECT', ABRE_O_BANCO, '-'),
  politica('mensagens', 'authenticated', 'UPDATE', ABRE_O_BANCO, ABRE_O_BANCO),

  ...COLECOES.flatMap((tabela) =>
    COLUNAS_DO_PUBLICO[tabela].flatMap((coluna) =>
      privilegios(`public.${tabela}.${coluna}`, 'anon', ['SELECT'])
    )
  ),
  ...privilegios('public.mensagens', 'anon', ['INSERT']),
  ...[...COLECOES, 'mensagens'].flatMap((tabela) =>
    privilegios(`public.${tabela}`, 'authenticated', ['SELECT'])
  ),
  ...COLECOES.flatMap((tabela) =>
    COLUNAS_DA_DIRETORIA[tabela].flatMap((coluna) =>
      privilegios(`public.${tabela}.${coluna}`, 'authenticated', ['INSERT', 'UPDATE'])
    )
  ),
  // Da mensagem recebida, só a situação muda.
  ...privilegios('public.mensagens.situacao', 'authenticated', ['UPDATE']),
  ...TABELAS.filter((tabela) => tabela !== 'prova_da_contagem').flatMap((tabela) =>
    privilegios(`public.${tabela}`, 'service_role', TUDO)
  ),
  // A da prova nasceu com o mínimo: o script lê, registra e apaga, e nunca altera.
  ...privilegios('public.prova_da_contagem', 'service_role', ['SELECT', 'INSERT', 'DELETE']),

  ...privilegios('esquema privado', 'authenticated', ['USAGE']),
  ...privilegios('privado.abre_o_banco()', 'authenticated', ['EXECUTE']),
  // Só a chave pública, sem sessão: nem a diretoria nem a chave de serviço a chamam.
  ...privilegios(CONTAR_TENTATIVA, 'anon', ['EXECUTE']),
  // A da plataforma: executável pela API, e inofensiva enquanto o GraphQL está desligado.
  ...['anon', 'authenticated', 'service_role'].flatMap((papel) =>
    privilegios(FUNCAO_DO_GRAPHQL, papel, ['EXECUTE'])
  ),
  // Função de gatilho não é chamável pela API: o Postgres a recusa fora de um gatilho.
  ...FUNCOES_DE_GATILHO.flatMap((nome) =>
    ['anon', 'authenticated', 'service_role'].flatMap((papel) =>
      privilegios(nome, papel, ['EXECUTE'])
    )
  ),

  ...ARMAZENAMENTO,
]
