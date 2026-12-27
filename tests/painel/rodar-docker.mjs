/*
 * O DOCKER DO BANCO LOCAL, chamado de dentro da suíte do painel e da do banco (change
 * recuperar-a-senha, 4.1 e D5-A). Não é teste.
 *
 * AMBIENTE POR LISTA: a suíte tem no ambiente a chave de serviço do banco, e o processo filho não a
 * recebe. A lista é a dos scripts do projeto.
 */
import { montarAmbiente, rodarPrograma } from '../../scripts/cli-do-supabase/funcoes.mjs'

export const rodarDocker = (argumentos, entrada) =>
  rodarPrograma('docker', argumentos, {
    pasta: process.cwd(),
    env: montarAmbiente(process.env),
    entrada,
  })
