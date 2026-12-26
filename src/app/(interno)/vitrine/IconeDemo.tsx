import { Icone } from '@/componentes/ui/Icone'
import { Amostra, Secao } from './Secao'

export function IconeDemo() {
  return (
    <Secao titulo="Ícone" descricao="Sempre decorativo, sempre acompanhado de texto.">
      <Amostra rotulo="Instagram, e-mail e os dois olhos do campo de senha">
        <Icone nome="instagram" />
        <Icone nome="email" />
        <Icone nome="olho" />
        <Icone nome="olho-riscado" />
      </Amostra>
    </Secao>
  )
}
