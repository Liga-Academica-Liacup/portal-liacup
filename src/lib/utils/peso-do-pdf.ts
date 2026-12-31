/**
 * Quanto o PDF do edital pode pesar, em bytes: 3,5 MB. É o mesmo limite do armazenamento `editais` e da tabela
 * `edital` (migração 0026). Sozinho num arquivo, para a tela poder usá-lo sem levar a conferência ao navegador.
 */
export const PESO_MAXIMO_DO_PDF = 3_670_016
