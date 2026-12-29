/*
 * @vitest-environment node
 *
 * O e-mail da troca de senha e as regras dele no banco local (change recuperar-a-senha, D5, D8 e D9).
 *
 * Para quem não programa: o modelo em supabase/modelos/ é o que o banco local manda e o que se cola
 * em produção. Este teste fica vermelho se o link deixar de ser o nosso, se o e-mail carregar algo de
 * outro site, ou se a validade, o tamanho do código, o da senha ou a captura mudarem.
 *
 * LIMITE: o painel do Supabase de produção não se lê daqui. Ele se confere na change aceite-da-r3.
 */
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { ARQUIVOS_DA_CONFIG } from '../../scripts/cli-do-supabase/funcoes.mjs'
import { ACOES } from '../../scripts/escrever-no-banco/funcoes.mjs'
import { CARACTERES_DA_SENHA_NOVA } from '../../src/features/entrada/regras'
import { enderecosDoPainel } from '../../src/lib/utils/painel-publicado'

const RAIZ = new URL('../../', import.meta.url)
const ler = (caminho) => readFileSync(new URL(caminho, RAIZ), 'utf8').replaceAll('\r\n', '\n')
const CONFIG = ler('supabase/config.toml')
const MODELO = ler('supabase/modelos/troca-de-senha.html')

/** O valor de uma chave numa seção do config.toml, como está escrito, ou null. */
function valor(secao, chave) {
  const texto = `\n${CONFIG}`.split(`\n[${secao}]\n`)[1]?.split('\n[')[0] ?? ''
  return new RegExp(`^${chave} = (.+)$`, 'm').exec(texto)?.[1] ?? null
}

/** Os problemas do modelo, em frases. O comentário do começo não vai no e-mail. */
function conferir(modelo) {
  const semComentario = modelo.replace(/<!--[\s\S]*?-->/g, '')
  const problemas = []
  /* A Site URL é a do endereço do painel: ali, a tela não tem o /painel no começo. */
  const link = `{{ .SiteURL }}${enderecosDoPainel('painel').troca}?codigo={{ .TokenHash }}`
  const destinos = [...semComentario.matchAll(/href="([^"]*)"/g)].map(([, destino]) => destino)
  if (destinos.length !== 1 || destinos[0] !== link) problemas.push('o link não é o da troca')
  const usados = [...semComentario.matchAll(/\{\{([^}]*)\}\}/g)].map(([, nome]) => nome.trim())
  if (usados.some((nome) => !['.SiteURL', '.TokenHash'].includes(nome)))
    problemas.push('usa um dado além do endereço do site e do código')
  if (/<(img|link|script|style|iframe)|https?:|url\(/i.test(semComentario))
    problemas.push('carrega algo de fora')
  return problemas
}

describe('o e-mail da troca de senha', () => {
  it('o modelo: o nosso link, sem nada de fora, com o texto do design D8', () => {
    expect(conferir(MODELO)).toEqual([])
    const texto = MODELO.replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
    expect(texto).toContain(
      'Alguém pediu para trocar a senha da sua conta no painel da LIACUP. Para criar uma senha ' +
        'nova, abra o link abaixo. Ele vale por 1 hora e só uma vez. Se não foi você, ignore este ' +
        'e-mail: sua senha continua a mesma.'
    )
  })

  it.each([
    [
      'o link que se gasta ao abrir',
      '{{ .TokenHash }}"',
      '{{ .TokenHash }}{{ .ConfirmationURL }}"',
    ],
    ['o link para outro site', '"{{ .SiteURL }}', '"https://outro.site'],
    ['o link antigo, com /painel', '}}/nova-senha', '}}/painel/nova-senha'],
    ['uma imagem de fora', '<p>', '<img src="//outro.site/x.png"><p>'],
    ['o e-mail da pessoa', '<p>', '<p>{{ .Email }}'],
  ])('RP-12, vermelho: %s', (_caso, de, para) => {
    expect(MODELO).toContain(de)
    expect(conferir(MODELO.replace(de, para))).not.toEqual([])
  })

  it('o config.toml: assunto, modelo, validade de 1 hora, código de 10 números, senha mínima e captura', () => {
    expect(valor('auth.email.template.recovery', 'subject')).toBe(
      '"Troca de senha do painel LIACUP"'
    )
    const caminho = valor('auth.email.template.recovery', 'content_path')
    expect(caminho).toBe('"./supabase/modelos/troca-de-senha.html"')
    expect(valor('auth.email', 'otp_expiry')).toBe('3600')
    /* O link sai do e-mail e deste código: com 6 números, o padrão, dá para testar todos. */
    expect(valor('auth.email', 'otp_length')).toBe('10')
    expect(valor('auth', 'minimum_password_length')).toBe(String(CARACTERES_DA_SENHA_NOVA))
    expect(valor('auth', 'site_url')).toMatch(/^"http:\/\/painel\.localhost:\d+"$/)
    expect(valor('local_smtp', 'enabled')).toBe('true')
    /* Um servidor de e-mail de verdade teria senha, e ela não mora aqui. */
    expect(CONFIG).not.toMatch(/^\s*\[auth\.email\.smtp\]/m)
  })

  it('quem chama a CLI com o config.toml leva o modelo junto', () => {
    for (const caminho of ARQUIVOS_DA_CONFIG)
      expect(existsSync(fileURLToPath(new URL(caminho, RAIZ))), caminho).toBe(true)
    for (const { arquivos } of Object.values(ACOES))
      expect(arquivos).toEqual(expect.arrayContaining(ARQUIVOS_DA_CONFIG))
    for (const script of ['scripts/banco-local.mjs', 'scripts/testar-painel.mjs'])
      expect(ler(script)).toContain("[...ARQUIVOS_DA_CONFIG, 'supabase/migrations']")
  })
})
