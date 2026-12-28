import { NO_AR } from '../../playwright.painel.config'
import { MENSAGENS_DA_ENTRADA } from '../../src/features/entrada/conteudo'
import { BYTES_DA_SENHA, TAMANHO_DO_EMAIL } from '../../src/features/entrada/regras'
import type { EstadoDaEntrada } from '../../src/features/entrada/tipos'
import { acaoDoBuild, chamarAcao, FORMAS_DE_CHAMAR } from '../acoes-do-painel'
import type { Resposta } from '../pedido-fora-do-navegador'
import {
  abrirEntrada,
  CABECALHO_DO_ENDERECO,
  campoDaSenha,
  campoDoEmail,
  ENTRADA,
  enviar,
  esperarAVez,
  esperarRecusa,
  esperarSemAcesso,
  expect,
  PASTA_DO_SITE,
  test,
  type Cenario,
} from './apoio'

/*
 * QUEM NÃO ENTRA, E O QUE FICA SABENDO (spec entrada-no-painel, "A recusa da entrada não revela nada
 * sobre a conta" e os cenários da conta sem papel e do campo fora da forma).
 */

const ACAO = acaoDoBuild(PASTA_DO_SITE, 'entrar')

/** As quatro recusas que têm de ser iguais, cada uma com o próprio e-mail, todos do mesmo tamanho. */
async function asQuatro(cenario: Cenario) {
  const [certa, banida, apagada] = await Promise.all([
    cenario.novaConta('editor'),
    cenario.novaConta('editor'),
    cenario.novaConta('administrador'),
  ])
  await Promise.all([cenario.banir(banida), cenario.apagar(apagada)])
  return [
    { caso: 'senha errada', email: certa.email, senha: 'senha-que-nao-e-a-dela' },
    { caso: 'e-mail sem conta', email: cenario.emailSemConta(), senha: 'qualquer-senha' },
    { caso: 'conta banida, com a senha certa', email: banida.email, senha: banida.senha },
    { caso: 'conta apagada, com a senha certa', email: apagada.email, senha: apagada.senha },
  ]
}

/** A resposta inteira, sem o que muda a cada pedido: o e-mail devolvido, a hora e o nonce. */
async function semOQueMuda(resposta: Resposta, email: string) {
  const corpo = (await resposta.text()).replaceAll(email, '<e-mail>')
  const cabecalhos = resposta
    .headersArray()
    .filter(({ name }) => name.toLowerCase() !== 'date')
    .map(({ name, value }) => `${name.toLowerCase()}: ${value}`)
    .sort()
    .join('\n')
  return `${resposta.status()}\n${cabecalhos}\n\n${corpo}`.replace(
    /nonce(-|=\\?"|\\?":\\?")[\w+/=-]+/g,
    'nonce'
  )
}

test('as quatro recusas dão a mesma resposta: código, cabeçalhos e corpo, nas duas formas de envio', async ({
  pedinte,
  cenario,
}) => {
  const casos = await asQuatro(cenario)
  /* Sem JavaScript, é esta chave que diz ao site em que formulário mostrar a recusa. */
  const tela = await (await pedinte.get(NO_AR.origem + ENTRADA)).text()
  const chave = /name="\$ACTION_KEY" value="(\w+)"/.exec(tela)?.[1]
  if (!chave) throw new Error('a tela de entrada não traz a chave do formulário')
  let comparadas = 0
  let bytes = 0
  for (const forma of FORMAS_DE_CHAMAR) {
    const respostas = await Promise.all(
      casos.map(async ({ caso, email, senha }) => {
        await esperarAVez()
        const campos = { email, senha, ...(forma === 'pelo formulário' && { $ACTION_KEY: chave }) }
        const resposta = await chamarAcao(pedinte, NO_AR.origem + ENTRADA, ACAO, forma, campos)
        return { caso, texto: await semOQueMuda(resposta, email) }
      })
    )
    const [modelo, ...outras] = respostas
    expect(modelo?.texto.includes(MENSAGENS_DA_ENTRADA.recusada), `${forma}: sem a frase`).toBe(
      true
    )
    expect(modelo?.texto.includes('set-cookie'), `${forma}: a recusa grava cookie`).toBe(false)
    for (const { caso, texto } of outras) {
      expect(texto === modelo?.texto, `${forma}: "${caso}" difere de "${modelo?.caso}"`).toBe(true)
      comparadas += 1
      bytes += texto.length
    }
  }
  console.log(`recusas comparadas com a da senha errada: ${comparadas} · ${bytes} bytes · iguais`)
})

test('as quatro recusas mostram a mesma frase na tela, e o e-mail fica, a senha não', async ({
  page,
  cenario,
}) => {
  await abrirEntrada(page)
  for (const { caso, email, senha } of await asQuatro(cenario)) {
    await enviar(page, email, senha)
    await esperarRecusa(page, MENSAGENS_DA_ENTRADA.recusada)
    await expect(campoDoEmail(page), caso).toHaveValue(email)
    await expect(campoDaSenha(page), caso).toHaveValue('')
  }
})

for (const papel of [undefined, 'colaborador'])
  test(`conta ${papel ? `com o papel "${papel}"` : 'sem papel'}: vê que não tem acesso, e nenhuma sessão fica`, async ({
    page,
    cenario,
  }) => {
    const conta = await cenario.novaConta(papel)
    await abrirEntrada(page)
    await enviar(page, conta.email, conta.senha)
    await esperarRecusa(page, MENSAGENS_DA_ENTRADA.semAcesso)
    await esperarSemAcesso(page, conta)
  })

test('campo vazio, malformado ou grande demais: o erro no campo certo, sem contar nem consultar', async ({
  pedinte,
  cenario,
}) => {
  const certo = cenario.emailSemConta()
  const { emailInvalido, semSenha, recusada } = MENSAGENS_DA_ENTRADA
  const comprido = `${'a'.repeat(TAMANHO_DO_EMAIL)}@example.com`
  const casos: { campos: Record<string, string>; erros: EstadoDaEntrada['erros'] }[] = [
    { campos: {}, erros: { email: emailInvalido, senha: semSenha } },
    { campos: { email: '', senha: '' }, erros: { email: emailInvalido, senha: semSenha } },
    { campos: { email: certo }, erros: { email: null, senha: semSenha } },
    { campos: { email: 'sem-arroba', senha: 'x' }, erros: { email: emailInvalido, senha: null } },
    { campos: { email: comprido, senha: 'x' }, erros: { email: emailInvalido, senha: null } },
    {
      campos: { email: certo, senha: 'ã'.repeat(BYTES_DA_SENHA / 2 + 1) },
      erros: { email: null, senha: recusada },
    },
  ]
  for (const [i, { campos, erros }] of casos.entries()) {
    const url = NO_AR.origem + ENTRADA
    const resposta = await chamarAcao(pedinte, url, ACAO, 'com JavaScript', campos)
    const lido = /"erros":(\{[^}]*\}),"aviso":(null|"[^"]*")/.exec(await resposta.text())
    expect(JSON.parse(lido?.[1] ?? 'null'), `caso ${i + 1}: os erros`).toEqual(erros)
    expect(lido?.[2], `caso ${i + 1}: o aviso geral`).toBe('null')
  }
  /* A contagem vem antes do serviço de contas: sem nenhuma tentativa contada, ele não foi ouvido. */
  const { doEmail, doEndereco } = cenario.resumos(certo)
  expect(await cenario.tentativas(doEndereco), 'tentativas contadas do endereço').toBe(0)
  expect(await cenario.tentativas(doEmail), 'tentativas contadas do e-mail').toBe(0)

  /* O que daria um falso 0: com os campos certos, a mesma chamada conta uma. */
  await esperarAVez()
  await chamarAcao(pedinte, NO_AR.origem + ENTRADA, ACAO, 'com JavaScript', {
    email: certo,
    senha: 'x',
  })
  expect(await cenario.tentativas(doEndereco), 'a testemunha não vê a tentativa').toBe(1)
  console.log(
    `pedidos com campo fora da forma: ${casos.length} · tentativas contadas: 0 · ` +
      `cabeçalho do endereço: ${CABECALHO_DO_ENDERECO}`
  )
})
