/*
 * Os sete campos das inscrições, em quatro grupos: as inscrições, as entrevistas, o resultado e o link (change
 * estado-das-inscricoes, D7). O rótulo de cada um já diz de que grupo é, e por isso o grupo não tem título.
 */
import { Campo } from '@/componentes/ui/Campo'
import { ROTULOS_DOS_CAMPOS, TEXTOS_DA_SECAO } from '../conteudo-do-painel'
import type { CampoDoCronograma, EstadoDoCronograma } from '../tipos'
import estilos from './SecaoDasInscricoes.module.css'

export function CamposDoCronograma({ estado }: { estado: EstadoDoCronograma }) {
  /* O valor é só o de partida: o que a pessoa digita fica no campo. */
  const comuns = (nome: CampoDoCronograma) => ({
    nome,
    rotulo: ROTULOS_DOS_CAMPOS[nome],
    erro: estado.erros[nome] ?? undefined,
    valorInicial: estado.valores[nome],
    obrigatorio: true,
  })
  return (
    <>
      <div className={estilos.grupo}>
        <Campo {...comuns('inicio')} tipo="data" />
        <Campo {...comuns('fim')} tipo="data" />
        <Campo {...comuns('fim_hora')} tipo="hora" ajuda={TEXTOS_DA_SECAO.ajudaDaHora} />
      </div>
      <div className={estilos.grupo}>
        <Campo {...comuns('entrevistas_inicio')} tipo="data" />
        <Campo {...comuns('entrevistas_fim')} tipo="data" />
      </div>
      <div className={estilos.grupo}>
        <Campo {...comuns('resultado')} tipo="data" />
      </div>
      <div className={`${estilos.grupo} ${estilos.larguraToda}`}>
        <Campo {...comuns('formulario')} tipo="link" ajuda={TEXTOS_DA_SECAO.ajudaDoLink} />
      </div>
    </>
  )
}
