'use client'

/*
 * O cartão "Imagem" do formulário (change imagem-das-noticias, D7 e D9): a prévia, o campo do arquivo, a
 * descrição e "Tirar a foto", que só vale ao salvar.
 *
 * FICA EMBAIXO DO CARTÃO DE SALVAR, como no protótipo, em toda largura e também no HTML (Emenda 2).
 *
 * SEM JAVASCRIPT, o navegador mostra o nome do arquivo escolhido, e a prévia é a da foto já guardada. Só aí
 * aparece o limite de 3,5 MB: com ele, a foto grande é reduzida antes do envio.
 *
 * O TÍTULO É O NOME DO GRUPO, e não um título da página. Um <fieldset> faria o mesmo, mas o Safari põe o nome
 * dele fora do cartão.
 *
 * DEPOIS DE UMA RECUSA, o arquivo e a prévia continuam. O navegador só esvazia o campo quando a página abre de
 * novo, e aí a tela pede para escolher outra vez.
 */
import { useEffect, useId, useRef } from 'react'
import { CaixaDeMarcacao } from '@/componentes/ui/CaixaDeMarcacao'
import { Campo } from '@/componentes/ui/Campo'
import { CampoDeArquivo } from '@/componentes/ui/CampoDeArquivo'
import { ERROS_DA_FOTO, TEXTOS_DA_FOTO } from '../conteudo'
import { CAMPOS_DA_FOTO, type EstadoDaFoto } from '../tipos'
import { useFotoEscolhida, type LugarDaCopia } from '../use-foto-escolhida'
import estilos from './CartaoDaImagem.module.css'
import { FotoDaNoticia } from './FotoDaNoticia'
import doFormulario from './FormularioDaNoticia.module.css'
import { LugarDaFoto } from './LugarDaFoto'

/** O que a lista de arquivos do aparelho mostra. Quem confere o arquivo é o servidor. */
const TIPOS = 'image/jpeg,image/png,image/webp'

export type FotoGuardadaNaTela = { readonly endereco: string; readonly descricao: string }

type PropsDoCartao = {
  foto: EstadoDaFoto
  /** A foto que a notícia tem, se tem. */
  guardada: FotoGuardadaNaTela | null
  copia: LugarDaCopia
}

export function CartaoDaImagem({ foto, guardada, copia }: PropsDoCartao) {
  const { arquivo, tirar, aoEscolher, aoTirar, ...escolha } = useFotoEscolhida(copia, foto)
  const { desenho, resposta } = escolha
  const id = useId()
  const temFoto = guardada !== null || desenho !== null
  const erro = escolha.recusa ? ERROS_DA_FOTO[escolha.recusa] : resposta?.erros.foto

  return (
    <div role="group" aria-labelledby={`${id}-titulo`} className={doFormulario.lateral}>
      <p id={`${id}-titulo`} className={`${doFormulario.tituloDoCartao} ${estilos.titulo}`}>
        {TEXTOS_DA_FOTO.titulo}
      </p>
      <div className={estilos.lugar}>
        <LugarDaFoto>
          {desenho ? (
            <Previa desenho={desenho} />
          ) : guardada ? (
            <FotoDaNoticia key={guardada.endereco} {...guardada} carregar="ja" />
          ) : null}
        </LugarDaFoto>
      </div>
      <CampoDeArquivo
        ref={arquivo}
        nome={CAMPOS_DA_FOTO.arquivo}
        tipos={TIPOS}
        rotulo={temFoto ? TEXTOS_DA_FOTO.trocar : TEXTOS_DA_FOTO.escolher}
        erro={erro ?? undefined}
        aoEscolher={aoEscolher}
        ajuda={
          <>
            {resposta?.escolherDeNovo && !escolha.escolhida ? (
              <strong className={estilos.deNovo}>{`${TEXTOS_DA_FOTO.escolherDeNovo} `}</strong>
            ) : null}
            {TEXTOS_DA_FOTO.ajuda}
            <noscript>{` ${TEXTOS_DA_FOTO.limiteSemJavaScript}`}</noscript>
          </>
        }
      />
      <Campo
        tipo="textarea"
        nome={CAMPOS_DA_FOTO.descricao}
        rotulo={TEXTOS_DA_FOTO.descricao}
        valorInicial={foto.descricao}
        ajuda={TEXTOS_DA_FOTO.ajudaDaDescricao}
        erro={foto.erros.foto_descricao ?? undefined}
      />
      {guardada || escolha.jaEscolheu || foto.tirar ? (
        <CaixaDeMarcacao
          ref={tirar}
          nome={CAMPOS_DA_FOTO.tirar}
          valor={CAMPOS_DA_FOTO.sim}
          rotulo={TEXTOS_DA_FOTO.tirar}
          /* Só a foto guardada é apagada ao salvar. Sem ela, a caixa só desiste do arquivo escolhido. */
          ajuda={guardada ? TEXTOS_DA_FOTO.ajudaDeTirar : undefined}
          marcadaNoInicio={foto.tirar}
          aoMudar={aoTirar}
        />
      ) : null}
    </div>
  )
}

/** A foto escolhida, desenhada: a política do painel recusa imagem com endereço `blob:` ou `data:`. */
function Previa({ desenho }: { desenho: HTMLCanvasElement }) {
  const tela = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!tela.current) return
    tela.current.width = desenho.width
    tela.current.height = desenho.height
    tela.current.getContext('2d')?.drawImage(desenho, 0, 0)
  }, [desenho])
  return (
    <canvas ref={tela} role="img" aria-label={TEXTOS_DA_FOTO.previa} className={estilos.previa} />
  )
}
