'use client'

/*
 * A foto de uma notícia, no cartão do site, na confirmação, no formulário e na arquivada (change
 * imagem-das-noticias, D7 e D8). Ela cobre o lugar que quem usa reservou, cortada no centro.
 *
 * SE A FOTO NÃO CARREGA, a descrição aparece escrita no lugar dela, e nada muda de tamanho (ajuste 4 do
 * gestor). O texto está sempre embaixo da imagem, e por isso isto vale também sem JavaScript: o do próprio
 * navegador não serve, porque o Safari não o mostra quando ele passa de uma linha. Ele espera um segundo para
 * aparecer, senão piscaria em toda visita. O leitor de tela lê só o `alt`, uma vez.
 *
 * O filtro do protótipo é da caixa, e não da imagem: na imagem, os 6% de transparência dele deixariam a
 * sombra do texto à vista.
 *
 * O JAVASCRIPT SÓ MELHORA: com a foto na tela, tira o texto de baixo, que uma foto com fundo transparente
 * deixaria ver; sem ela, tira o desenho de imagem quebrada, que o Safari põe em cima do texto.
 */
import { useCallback, useState } from 'react'
import estilos from './FotoDaNoticia.module.css'

type PropsDaFoto = {
  /** De `enderecoDaFoto`. */
  endereco: string
  descricao: string
  /** `ja` para a que aparece ao abrir a tela; as outras só são pedidas quando a pessoa chega perto. */
  carregar?: 'ja' | 'ao-chegar-perto'
}

type Situacao = 'esperando' | 'chegou' | 'falhou'

export function FotoDaNoticia(props: PropsDaFoto) {
  const { endereco, descricao, carregar = 'ao-chegar-perto' } = props
  const [situacao, setSituacao] = useState<Situacao>('esperando')
  /* A foto pode ter chegado, ou falhado, antes de este código rodar: aí nenhum dos dois eventos vem. */
  const conferir = useCallback((imagem: HTMLImageElement | null) => {
    if (imagem?.complete) setSituacao(imagem.naturalWidth > 0 ? 'chegou' : 'falhou')
  }, [])

  return (
    <div className={`${estilos.quadro} ${estilos[situacao]}`}>
      <span className={estilos.descricao} aria-hidden="true">
        {descricao}
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element -- o redimensionador do Next recusa a foto de
          propósito: ele a guardaria por 4 horas, também depois de retirada (next.config.ts) */}
      <img
        ref={conferir}
        src={endereco}
        alt={descricao}
        loading={carregar === 'ja' ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setSituacao('chegou')}
        onError={() => setSituacao('falhou')}
        className={estilos.imagem}
      />
    </div>
  )
}
