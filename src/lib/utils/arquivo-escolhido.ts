/**
 * O arquivo que a pessoa escolheu num campo do formulário, ou `null` se não escolheu nenhum.
 *
 * Sem arquivo escolhido, o navegador envia um vazio e sem nome. Com JavaScript, o Next o entrega com o nome
 * "undefined"; sem JavaScript, com o nome vazio. Um arquivo vazio com outro nome foi escolhido, e é erro. É só para isso
 * que se olha o nome: ele não é guardado, mostrado nem registrado.
 */
export function arquivoEscolhido(formulario: FormData, campo: string): Blob | null {
  const veio = formulario.get(campo)
  if (veio === null || typeof veio === 'string') return null
  const nenhum = veio.size === 0 && (veio.name === '' || veio.name === 'undefined')
  return nenhum ? null : veio
}
