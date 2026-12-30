import { Botao } from '@/componentes/ui/Botao'
import { Dica } from '@/componentes/ui/Dica'
import { Icone } from '@/componentes/ui/Icone'
import { Amostra, Secao } from './Secao'
import estilos from './page.module.css'

export function IconeDemo() {
  return (
    <Secao titulo="Ícone" descricao="Sempre decorativo, sempre acompanhado de texto.">
      <Amostra rotulo="Instagram, e-mail e os dois olhos do campo de senha">
        <Icone nome="instagram" />
        <Icone nome="email" />
        <Icone nome="olho" />
        <Icone nome="olho-riscado" />
      </Amostra>
      <Amostra rotulo="Lápis, com a dica ao passar o mouse ou chegar pelo teclado">
        {/* O vão é o lugar da dica, que abre à esquerda. */}
        <span className={estilos.lugarDaDica}>
          <Dica texto="Editar">
            <Botao variante="icone" aria-label="Editar: uma notícia de exemplo">
              <Icone nome="lapis" />
            </Botao>
          </Dica>
        </span>
      </Amostra>
    </Secao>
  )
}
