/* Os tipos de constantes.mjs, para o playwright.config.ts passar no `tsc`. */
export declare const PORTA_DO_BANCO_FALSO: number
export declare const ORIGEM_DO_BANCO_FALSO: string
export declare const PORTA_DO_RELOGIO: number
export declare const CHAVE_DO_BANCO_FALSO: string
export declare const TEXTO_DO_BANCO: string
export declare const ATRASO_DO_MODO_LENTO: number
export declare const ATRASO_DO_MODO_LENTO_CURTO: number
export declare const VARIAVEIS_DO_BANCO_FALSO: {
  NEXT_PUBLIC_SUPABASE_URL: string
  NEXT_PUBLIC_SUPABASE_ANON_KEY: string
}
export declare function buildComProjetoReal(raiz: string): {
  lidos: number
  comProjetoReal: number
  comBancoFalso: number
}
