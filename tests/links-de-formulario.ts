/*
 * OS ENDEREÇOS DE FORMULÁRIO (change estado-das-inscricoes, D5), para a regra do código e a do banco serem conferidas com
 * os mesmos. Não é teste. Cada recusado existe por uma forma de enganar a regra.
 */
const LONGO = 'https://docs.google.com/forms/d/e'
const CURTO = 'https://forms.gle'

export const LINKS_ACEITOS: readonly string[] = [
  `${LONGO}/1FAIpQLSc_Ab-9/viewform`,
  `${LONGO}/a/viewform`,
  `${CURTO}/aB3_x-Z`,
  /* 300 caracteres, o máximo. */
  `${CURTO}/${'a'.repeat(300 - CURTO.length - 1)}`,
]

export const LINKS_DE_EDITAR: readonly string[] = [
  'https://docs.google.com/forms/d/1AbC_d-9/edit',
  'https://docs.google.com/forms/u/0/d/1AbC_d-9/edit',
]

export const LINKS_RECUSADOS: readonly string[] = [
  ...LINKS_DE_EDITAR,
  '',
  `${CURTO}/${'a'.repeat(300 - CURTO.length)}`,
  /* Sem https, ou com outro esquema. */
  'http://forms.gle/abc',
  '//forms.gle/abc',
  'forms.gle/abc',
  'HTTPS://forms.gle/abc',
  'javascript:alert(1)//https://forms.gle/abc',
  /* Usuário antes do domínio, porta e domínio só parecido. */
  'https://forms.gle@example.com/abc',
  'https://quem@forms.gle/abc',
  'https://forms.gle:8443/abc',
  'https://forms.gle.example.com/abc',
  'https://xforms.gle/abc',
  'https://formsxgle/abc',
  'https://docs.google.com.example.com/forms/d/e/abc/viewform',
  'https://docsxgoogle.com/forms/d/e/abc/viewform',
  'https://docs.googlexcom/forms/d/e/abc/viewform',
  'https://sites.google.com/forms/d/e/abc/viewform',
  /* Outro caminho, ou algo a mais. */
  'https://docs.google.com/document/d/e/abc/viewform',
  'https://docs.google.com/forms/d/abc/viewform',
  `${LONGO}/abc/formResponse`,
  `${LONGO}/abc/viewform/`,
  `${LONGO}//viewform`,
  `${LONGO}/a/b/viewform`,
  `${LONGO}/../../../viewform`,
  `${LONGO}/abc%2F/viewform`,
  `${LONGO}/abc/viewform?usp=sharing`,
  `${LONGO}/abc/viewform#a`,
  `${CURTO}/`,
  `${CURTO}/abc/`,
  `${CURTO}/abc/def`,
  `${CURTO}/açaí`,
  `${CURTO}/a b`,
  `${CURTO}/a.b`,
  `${CURTO}\\abc`,
  `${CURTO}/abc?x=1`,
  `${CURTO}/abc#x`,
  /* Espaço e quebra de linha, nas pontas e no meio. */
  ` ${CURTO}/abc`,
  `${CURTO}/abc `,
  `${CURTO}/abc\n`,
  `\n${CURTO}/abc`,
  `https://example.com\n${CURTO}/abc`,
  `${CURTO}/abc\nhttps://example.com`,
  `https://example.com/?${CURTO}/abc`,
]
