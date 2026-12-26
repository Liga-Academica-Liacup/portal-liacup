/*
 * A PROVA DE QUE É O SITE QUEM CONTA (change recuperar-a-senha, D2; migração 0020).
 *
 * Um valor derivado do sal, que o site manda em cada contagem de tentativa. O banco guarda só o
 * sha256 dele, registrado por scripts/registrar-prova-da-contagem.mjs. O texto resumido aqui não
 * se confunde com o de tentativa nenhuma, que começa sempre pelo tipo dela e por dois-pontos.
 *
 * O SCRIPT REPETE ESTA CONTA, em scripts/registrar-prova-da-contagem/funcoes.mjs, porque roda sem
 * compilar o TypeScript. Um teste exige que as duas deem o mesmo valor.
 *
 * É SEGREDO, como o sal: só no servidor, e nunca no registro.
 */
import { resumirOrigem } from './resumo-de-origem'

/** Lança quando falta o sal, como `resumirOrigem`. */
export function provaDaContagem(sal?: string): string {
  return resumirOrigem('prova-da-contagem', sal)
}
