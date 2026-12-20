/**
 * O endereço, se for `https://`, ou nulo. É a mesma regra da restrição do banco (migração
 * 0015), conferida de novo na leitura: com `javascript:`, o link rodaria código no
 * navegador de quem clica (LB-19).
 */
export function enderecoSeguro(endereco: string | null): string | null {
  return endereco?.startsWith('https://') ? endereco : null
}
