/*
 * O CONTEÚDO DA PÁGINA EQUIPE
 *
 * Para quem não programa: todo texto da página /equipe mora aqui, e só aqui.
 * Os docentes também aparecem na página Sobre, lidos daqui. Os componentes não
 * guardam texto; eles recebem este conteúdo e o desenham. Para trocar uma
 * linha, troque o texto abaixo. Nenhum componente precisa mudar.
 *
 * Regra: o texto é, palavra por palavra, o do docs/conteudo-institucional.md.
 * Nada é reescrito, resumido nem inventado. Um teste de ponta a ponta compara a
 * página publicada com o documento, lendo o documento.
 *
 * De onde vem cada parte (design.md das changes pagina-sobre-e-equipe e
 * respostas-da-liga, "Fontes do texto que vai ao ar"):
 *   - sobretítulo "Equipe" e título "Quem faz a LIACUP": rótulos de interface
 *     (REFERENCIA-VISUAL.md, seção 7; Q2 (b) do Gabriel, 22/11/2026);
 *   - títulos dos blocos, "Diretoria" e "Docentes orientadores": rótulos do
 *     protótipo (REFERENCIA-VISUAL.md, seção 7; Q4 (a));
 *   - cargos: seção 4.3, colunas "Cargo" e "Em uma linha", sem os numerais
 *     romanos, com os títulos do Estatuto (Q7 (a) da respostas-da-liga);
 *   - ocupantes: seção 4.3, lista "Quem ocupa cada cargo" (liga, pelo
 *     Christian, e Gabriel, 07/12/2026). O Christian ocupa dois cargos, e o
 *     nome se repete aqui, de propósito: a página junta os cargos e as
 *     linhas de cada pessoa num cartão só, pela regra do `regras.ts`. A lista de
 *     fundadores da seção 4.2 não vai à tela desde 07/12/2026;
 *   - docentes: seção 4.1, com o nome completo "Kerolyn Ramos Garcia", o
 *     cargo "Orientadora Geral" com G maiúsculo, como o documento, e o cargo
 *     "Orientadora" da Kerolyn (Q6 (b)).
 *
 * As iniciais do círculo dos docentes não ficam escritas aqui: saem do nome,
 * pela regra do `regras.ts`. Trocar o nome troca as iniciais.
 *
 * Quem confere este arquivo é o `conteudo.test.ts`: número de cargos diferente
 * de seis, de docentes diferente de dois, cargo sem ocupante, texto vazio ou
 * repetido deixam `npm test` vermelho, nomeando o item.
 */
import type { ConteudoDaEquipe } from './tipos'

export const CONTEUDO_DA_EQUIPE: ConteudoDaEquipe = {
  faixa: { sobretitulo: 'Equipe', titulo: 'Quem faz a LIACUP' },
  titulos: {
    diretoria: 'Diretoria',
    docentes: 'Docentes orientadores',
  },
  cargos: [
    {
      cargo: 'Presidente',
      ocupante: 'Eloah Pires de Almeida',
      linha:
        'Intermedia a relação com a orientação, conduz as ações, coordena o processo seletivo e representa a liga',
    },
    {
      cargo: 'Vice-presidente',
      ocupante: 'Christian Lisboa de Souza',
      linha: 'Substitui e supervisiona junto à presidência; também coordena o processo seletivo',
    },
    {
      cargo: 'Diretor(a) financeiro(a)',
      ocupante: 'Christian Lisboa de Souza',
      linha: 'Tesouraria, balanços semestrais e captação de recursos',
    },
    {
      cargo: 'Secretário(a)-Geral',
      ocupante: 'Helena de Souza Fernandes',
      linha: 'Atas, comunicação da liga, arquivo e cadastro dos membros',
    },
    {
      cargo: 'Diretor(a) de ensino e extensão',
      ocupante: 'Ágata Heloisa Pereira da Conceição',
      linha: 'Calendário de atividades, palestrantes, material didático e ações de extensão',
    },
    {
      cargo: 'Diretor(a) de pesquisa e mídia',
      ocupante: 'Carlos Gabriel Moreira Novais',
      linha: 'Projetos de pesquisa, apoio a trabalhos científicos, divulgação e mídias sociais',
    },
  ],
  docentes: [
    {
      nome: 'Profa. Dra. Mariana Sodário Cruz',
      cargo: 'Orientadora Geral',
      formacao:
        'Graduada em Fonoaudiologia e em Ciências Econômicas, mestre e doutora em Saúde Coletiva, pós-doutora em Educação.',
    },
    {
      nome: 'Profa. Dra. Kerolyn Ramos Garcia',
      cargo: 'Orientadora',
      formacao:
        'Bacharel em Saúde Coletiva, pós-graduada em Gerontologia, mestre e doutora em Ciências e Tecnologias em Saúde.',
    },
  ],
}
