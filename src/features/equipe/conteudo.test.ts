import { afterAll, describe, expect, it } from 'vitest'
import { CONTEUDO_DA_EQUIPE } from './conteudo'
import { iniciaisDoNome, pessoasDaDiretoria, problemasDoConteudo } from './regras'
import type { ConteudoDaEquipe } from './tipos'

/*
 * Confere o conteúdo da página Equipe, o agrupamento dos cargos por pessoa e a
 * regra das iniciais dos docentes (design.md das changes pagina-sobre-e-equipe,
 * D6 e D8, respostas-da-liga, D3, e preparar-lancamento-2, D3).
 *
 * O primeiro teste é o que importa: ele lê o conteúdo de verdade e fica
 * vermelho nomeando o item errado. Os outros mostram que a conferência pega
 * cada problema, com conteúdos inventados aqui mesmo, para ninguém precisar
 * estragar o arquivo de dados para ver a conferência funcionar.
 *
 * Se o texto bate com o docs/conteudo-institucional.md, quem confere é o teste
 * de ponta a ponta, que lê o documento e a página publicada.
 *
 * As contagens e as iniciais saem impressas no fim: sem elas, "nada falhou" e
 * "nada foi conferido" dão a mesma saída (RP-12).
 */
const conteudo = CONTEUDO_DA_EQUIPE
let contagens = { cargos: 0, ocupantes: 0, pessoas: 0, docentes: 0 }
let iniciais: string[] = []

/** Uma cópia do conteúdo de verdade com uma parte trocada. */
function com(parte: Partial<ConteudoDaEquipe>): ConteudoDaEquipe {
  return { ...conteudo, ...parte }
}

describe('conteúdo da Equipe', () => {
  it('o conteúdo da página não tem nenhum problema', () => {
    const problemas = problemasDoConteudo(conteudo)
    const ocupantes = conteudo.cargos.map((item) => item.ocupante).filter((nome) => nome.trim())
    contagens = {
      cargos: conteudo.cargos.length,
      ocupantes: ocupantes.length,
      pessoas: pessoasDaDiretoria(conteudo.cargos).length,
      docentes: conteudo.docentes.length,
    }
    expect(problemas, `Problemas no conteúdo: ${problemas.join('; ')}`).toEqual([])
  })

  it('tem os seis cargos da seção 4.3, na ordem do documento', () => {
    expect(conteudo.cargos.map((item) => item.cargo)).toEqual([
      'Presidente',
      'Vice-presidente',
      'Diretor(a) financeiro(a)',
      'Secretário(a)-Geral',
      'Diretor(a) de ensino e extensão',
      'Diretor(a) de pesquisa e mídia',
    ])
  })

  it('acusa um cargo a menos, com as duas contagens', () => {
    expect(problemasDoConteudo(com({ cargos: conteudo.cargos.slice(0, 5) }))).toEqual([
      '5 cargos; a seção 4.3 tem 6',
    ])
  })

  /*
   * A estrutura, e não os nomes: quem confere os nomes contra a seção 4.3 é o
   * teste de ponta a ponta. Assim, trocar a diretoria só pede mudar este
   * arquivo se mudar quantas pessoas são ou quem acumula dois cargos.
   */
  it('cada cargo tem quem o ocupa, e uma pessoa ocupa dois, de propósito', () => {
    const ocupantes = conteudo.cargos.map((item) => item.ocupante.trim())
    const vazios = conteudo.cargos.filter((item) => item.ocupante.trim() === '')
    expect(ocupantes, 'ocupantes, um por cargo').toHaveLength(6)
    expect(
      vazios.map((item) => item.cargo),
      'cargos sem ocupante'
    ).toEqual([])
    expect(new Set(ocupantes).size, 'pessoas distintas nos seis cargos').toBe(5)
  })

  it('acusa cargo sem ocupante, nomeando o cargo', () => {
    const cargos = conteudo.cargos.map((item, indice) =>
      indice === 4 ? { ...item, ocupante: ' ' } : item
    )
    expect(problemasDoConteudo(com({ cargos }))).toEqual([
      'cargo "Diretor(a) de ensino e extensão" sem ocupante',
    ])
  })

  it('acusa cargo sem a linha e docente sem formação', () => {
    const cargos = conteudo.cargos.map((item, indice) =>
      indice === 3 ? { ...item, linha: ' ' } : item
    )
    const docentes = conteudo.docentes.map((docente, indice) =>
      indice === 1 ? { ...docente, formacao: '' } : docente
    )
    expect(problemasDoConteudo(com({ cargos, docentes }))).toEqual([
      'cargo "Secretário(a)-Geral" sem a linha',
      'docente "Profa. Dra. Kerolyn Ramos Garcia" sem formação',
    ])
  })
})

describe('um cartão por pessoa da diretoria', () => {
  const pessoas = pessoasDaDiretoria(conteudo.cargos)
  const cargosDe = (nome: string) => conteudo.cargos.filter((item) => item.ocupante === nome)

  it('são cinco pessoas, na ordem do primeiro cargo de cada uma', () => {
    expect(pessoas.map((pessoa) => pessoa.cargo)).toEqual([
      'Presidente',
      'Vice-presidente e diretor(a) financeiro(a)',
      'Secretário(a)-Geral',
      'Diretor(a) de ensino e extensão',
      'Diretor(a) de pesquisa e mídia',
    ])
    expect(new Set(pessoas.map((pessoa) => pessoa.nome)).size, 'nomes diferentes').toBe(5)
  })

  it('quem ocupa dois cargos tem uma linha de cargo e uma descrição, com os dois', () => {
    const comDoisCargos = pessoas.filter((pessoa) => cargosDe(pessoa.nome).length > 1)
    expect(comDoisCargos.map(({ cargo, descricao }) => ({ cargo, descricao }))).toEqual([
      {
        cargo: 'Vice-presidente e diretor(a) financeiro(a)',
        descricao:
          'Substitui e supervisiona junto à presidência; também coordena o processo seletivo. Tesouraria, balanços semestrais e captação de recursos',
      },
    ])
  })

  it('quem ocupa um cargo só sai idêntico ao documento', () => {
    const comUmCargo = pessoas.filter((pessoa) => cargosDe(pessoa.nome).length === 1)
    expect(comUmCargo).toHaveLength(4)
    for (const pessoa of comUmCargo) {
      const [item] = cargosDe(pessoa.nome)
      expect(pessoa).toEqual({ nome: item?.ocupante, cargo: item?.cargo, descricao: item?.linha })
    }
  })

  /* Tira do cartão cada peça do documento; no fim, só podem sobrar as ligações. */
  it('nenhum cargo nem descrição se perde, peça por peça, no cartão de quem o ocupa', () => {
    let pecas = 0
    for (const pessoa of pessoas) {
      let cargo = pessoa.cargo.toLocaleLowerCase('pt-BR')
      let descricao = pessoa.descricao
      const itens = cargosDe(pessoa.nome)
      for (const item of itens) {
        const doCargo = item.cargo.toLocaleLowerCase('pt-BR')
        expect(cargo, `cargo "${item.cargo}" no cartão de ${pessoa.nome}`).toContain(doCargo)
        expect(descricao, `linha de "${item.cargo}" no cartão de ${pessoa.nome}`).toContain(
          item.linha
        )
        cargo = cargo.replace(doCargo, '')
        descricao = descricao.replace(item.linha, '')
        pecas += 1
      }
      expect(cargo, `sobra na linha de cargo de ${pessoa.nome}`).toBe(
        ' e '.repeat(itens.length - 1)
      )
      expect(descricao, `sobra na descrição de ${pessoa.nome}`).toBe('. '.repeat(itens.length - 1))
    }
    expect(pecas, 'cargos conferidos').toBe(conteudo.cargos.length)
  })

  it('junta cargos separados na lista, e lista vazia dá lista vazia', () => {
    const separados = [
      { cargo: 'Alfa Um', ocupante: 'Ana', linha: 'Linha A' },
      { cargo: 'Beta', ocupante: 'Bia', linha: 'Linha B' },
      { cargo: 'Gama Dois', ocupante: 'Ana', linha: 'Linha C' },
    ]
    expect(pessoasDaDiretoria(separados)).toEqual([
      { nome: 'Ana', cargo: 'Alfa Um e gama Dois', descricao: 'Linha A. Linha C' },
      { nome: 'Bia', cargo: 'Beta', descricao: 'Linha B' },
    ])
    expect(pessoasDaDiretoria([])).toEqual([])
  })
})

describe('iniciais do círculo dos docentes', () => {
  it('os dois docentes do documento dão "MC" e "KG"', () => {
    iniciais = conteudo.docentes.map((docente) => iniciaisDoNome(docente.nome))
    expect(iniciais).toEqual(['MC', 'KG'])
  })

  it('a primeira letra da primeira e da última palavra, e não da segunda', () => {
    expect(iniciaisDoNome('Profa. Dra. Kerolyn Ramos Garcia')).toBe('KG')
    expect(iniciaisDoNome('Profa. Dra. Kerolyn Ramos Garcia')).not.toBe('KR')
  })

  it('tira toda palavra de tratamento que termina em ponto, e não uma lista fixa', () => {
    expect(iniciaisDoNome('Prof. Me. João da Silva')).toBe('JS')
    expect(iniciaisDoNome('Dr. ana souza')).toBe('AS')
  })

  it('letra acentuada, espaço sobrando, nome de uma palavra e nome vazio', () => {
    expect(iniciaisDoNome('  Profa.   Ágata   Conceição ')).toBe('ÁC')
    expect(iniciaisDoNome('Profa. Mariana')).toBe('M')
    expect(iniciaisDoNome('Profa. Dra.')).toBe('')
  })

  /*
   * process.stdout, e não console.log: o Vitest esconde o console.log de um
   * afterAll, e as contagens precisam aparecer na saída de `npm test`.
   */
  afterAll(() => {
    process.stdout.write(
      `Equipe · cargos: ${contagens.cargos} · ocupantes: ${contagens.ocupantes} ` +
        `· pessoas: ${contagens.pessoas} · docentes: ${contagens.docentes}\n` +
        `Equipe · iniciais: ${iniciais.join(', ')}\n`
    )
  })
})
