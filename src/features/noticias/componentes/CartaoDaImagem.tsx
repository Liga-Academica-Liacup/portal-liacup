'use client'

/*
 * O cartão "Imagem" do formulário (changes imagem-das-noticias, D7 e D9, e painel-de-eventos, D8): a prévia, o campo do
 * arquivo e a descrição.
 *
 * DUAS SAÍDAS, QUE NUNCA SE CONFUNDEM. "Não usar esta foto" aparece com um arquivo no campo, aceito ou recusado, vale na
 * hora e não mexe na foto guardada. "Tirar a foto" só aparece com uma foto guardada, e só vale ao salvar.
 *
 * MARCADA, A CAIXA VOLTA, também quando a página não conseguiu ler a foto: sem JavaScript e com o banco fora, sumir com
 * ela faria o segundo "Salvar" deixar a foto, sem avisar.
 *
 * VEM ANTES DO CARTÃO DE SALVAR no HTML e no celular (pedido do Gabriel, 31/12/2026). Com duas colunas, fica embaixo
 * dele, como no protótipo: quem o sobe é o CSS do FormularioDoPainel.
 *
 * SEM JAVASCRIPT, o navegador mostra o nome do arquivo escolhido, e a prévia é a da foto já guardada. Só aí
 * aparece o limite de 3,5 MB: com ele, a foto grande é reduzida antes do envio. Quem desiste do arquivo usa o campo
 * do navegador.
 *
 * DEPOIS DE UMA RECUSA, o arquivo e a prévia continuam. O navegador só esvazia o campo quando a página abre de
 * novo, e aí a tela pede para escolher outra vez.
 */
import { useEffect, useRef } from 'react'
import { CartaoLateral } from '@/componentes/padroes/CartaoLateral'
import { Botao } from '@/componentes/ui/Botao'
import { CaixaDeMarcacao } from '@/componentes/ui/CaixaDeMarcacao'
import { Campo } from '@/componentes/ui/Campo'
import { CampoDeArquivo } from '@/componentes/ui/CampoDeArquivo'
import { ERROS_DA_FOTO, TEXTOS_DA_FOTO } from '../conteudo'
import { CAMPOS_DA_FOTO, type EstadoDaFoto } from '../tipos'
import { useFotoEscolhida, type LugarDaCopia } from '../use-foto-escolhida'
import estilos from './CartaoDaImagem.module.css'
import { FotoDaNoticia } from './FotoDaNoticia'
import { LugarDaFoto } from './LugarDaFoto'

/** O que a lista de arquivos do aparelho mostra. Quem confere o arquivo é o servidor. */
const TIPOS = 'image/jpeg,image/png,image/webp'

export type FotoGuardadaNaTela = { readonly endereco: string; readonly descricao: string }

type PropsDoCartao = {
  foto: EstadoDaFoto
  /** A foto que a notícia tem, se tem. */
  guardada: FotoGuardadaNaTela | null
  /** `true` ao editar, `false` ao criar: uma notícia nova não tem foto para tirar. */
  editando: boolean
  copia: LugarDaCopia
}

export function CartaoDaImagem({ foto, guardada, editando, copia }: PropsDoCartao) {
  const { arquivo, tirar, ...escolha } = useFotoEscolhida(copia, foto)
  const { desenho, resposta } = escolha
  const temFoto = guardada !== null || desenho !== null
  const erro = escolha.recusa ? ERROS_DA_FOTO[escolha.recusa] : resposta?.erros.foto

  return (
    <CartaoLateral titulo={TEXTOS_DA_FOTO.titulo} forma="grupo">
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
        aoEscolher={escolha.aoEscolher}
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
      {escolha.escolhida ? (
        <Botao variante="fantasma" onClick={escolha.aoDesistir}>
          {TEXTOS_DA_FOTO.naoUsar}
        </Botao>
      ) : null}
      <Campo
        tipo="textarea"
        nome={CAMPOS_DA_FOTO.descricao}
        rotulo={TEXTOS_DA_FOTO.descricao}
        valorInicial={foto.descricao}
        ajuda={TEXTOS_DA_FOTO.ajudaDaDescricao}
        erro={foto.erros.foto_descricao ?? undefined}
      />
      {guardada || (editando && foto.tirar) ? (
        <CaixaDeMarcacao
          ref={tirar}
          nome={CAMPOS_DA_FOTO.tirar}
          valor={CAMPOS_DA_FOTO.sim}
          rotulo={TEXTOS_DA_FOTO.tirar}
          ajuda={TEXTOS_DA_FOTO.ajudaDeTirar}
          marcadaNoInicio={foto.tirar}
          aoMudar={escolha.aoTirar}
        />
      ) : null}
    </CartaoLateral>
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
