-- Dados de exemplo do Portal LIACUP (F02, T045 a T049).
--
-- O NOME DIZ O QUE E: dado de exemplo, que so entra no banco local e no projeto de
-- teste, e nunca em producao. Ate a change leitura-de-noticias-e-eventos (D7, Q3 (a))
-- este arquivo se chamava seed; o conteudo e os 27 identificadores sao os mesmos.
--
-- DUAS REGRAS, E ELAS SE OPOEM DE PROPOSITO:
--
--   1. Onde existe TEXTO REAL APROVADO pela liga, ele entra literal, sem
--      reescrita e sem "melhoria" (Principio VI). E o caso das quatro frentes de
--      trabalho e das perguntas frequentes inteiras.
--
--   2. Onde NAO existe texto aprovado, o espaco reservado entra marcado com
--      [EXEMPLO], visivel em qualquer tela e em qualquer consulta. Na v1 do
--      prototipo foram inventados e-mail, endereco e cargos plausiveis o
--      bastante para alguem tomar por verdadeiros — e alguem tomou. Texto
--      inventado que parece institucional e o unico erro desta feature que sai
--      do repositorio e chega a quem le o site.
--
-- O QUE NAO ENTRA AQUI, e a ausencia e a decisao: nenhum nome de pessoa da liga.
-- Nome e dado pessoal, e mora so no documento institucional e no codigo do site.
-- As tabelas de ligantes e de docentes ficam sem linha enquanto nenhuma pagina as
-- ler; a contagem e de scripts/nomes-no-banco.mjs. Um teste em tests/barreiras/
-- fica vermelho se elas voltarem a ser preenchidas aqui (change
-- papeis-da-diretoria-no-banco, D5).
--
-- NEM FOTO: as noticias de exemplo ficam sem `foto_arquivo` e sem descricao. Arquivo nao se cria por
-- SQL, e a noticia apontaria para uma foto que nao existe (change imagem-das-noticias, D1).
--
-- SOBRE O TEXTO DA SECRETARIA — leia antes de mudar:
-- Ele e provisorio e esta pendente de confirmacao da liga. A tarefa T046 pede
-- espaco reservado marcado; a secao 3 de docs/conteudo-institucional.md decide o
-- contrario, e com todas as letras: as quatro frentes vao ao ar "sem marcacao
-- visivel de rascunho para o visitante", porque texto meio-pronto com aviso de
-- "em construcao" passa imagem pior que texto enxuto e correto, e a pendencia
-- fica registrada do nosso lado. As duas instrucoes nao cabem juntas.
-- Aqui vale a decisao do documento institucional, que e o texto aprovado pela
-- liga (Principio VI), e a pendencia fica registrada como a secao 3 manda: neste
-- comentario e no PLANO-DE-DESENVOLVIMENTO.md. A divergencia esta reportada.
--
-- IDEMPOTENTE, E SO MEXE NO QUE E DELE (papeis-da-diretoria-no-banco-2, D2, LB-03):
-- toda linha daqui tem identificador fixo, e a limpeza so apaga por esses
-- identificadores. Linha criada pela diretoria nao e tocada. Linha nova aqui ganha o
-- seu identificador no insert E na limpeza; um teste em tests/barreiras/ confere.
--
-- Tudo roda num bloco so, que e uma transacao: se algo falhar, nada muda. E um comando
-- so tambem porque a CLI, no banco local, recusa arquivo com mais de um. Se a diretoria
-- puser uma foto no album de exemplo, o banco recusa apaga-lo e a carga inteira para.
--
-- NUNCA EM PRODUCAO: o comando do projeto recusa. Nao rode este arquivo a mao.

do $seed$
begin

-- Limpeza do que este arquivo semeou. A foto antes do album ---------------------
delete from public.galeria_fotos where id in (
  '00000000-0000-4000-8000-000000000801',
  '00000000-0000-4000-8000-000000000802'
);
delete from public.galeria_albuns where id in (
  '00000000-0000-4000-8000-000000000001'
);
delete from public.noticias where id in (
  '00000000-0000-4000-8000-000000000301',
  '00000000-0000-4000-8000-000000000302',
  '00000000-0000-4000-8000-000000000303'
);
delete from public.eventos where id in (
  '00000000-0000-4000-8000-000000000401',
  '00000000-0000-4000-8000-000000000402'
);
delete from public.conteudos_educativos where id in (
  '00000000-0000-4000-8000-000000000601',
  '00000000-0000-4000-8000-000000000602'
);
delete from public.projetos where id in (
  '00000000-0000-4000-8000-000000000101',
  '00000000-0000-4000-8000-000000000102',
  '00000000-0000-4000-8000-000000000103',
  '00000000-0000-4000-8000-000000000104'
);
delete from public.materiais where id in (
  '00000000-0000-4000-8000-000000000501',
  '00000000-0000-4000-8000-000000000502'
);
delete from public.leituras where id in (
  '00000000-0000-4000-8000-000000000701',
  '00000000-0000-4000-8000-000000000702',
  '00000000-0000-4000-8000-000000000703'
);
delete from public.faq where id in (
  '00000000-0000-4000-8000-000000000201',
  '00000000-0000-4000-8000-000000000202',
  '00000000-0000-4000-8000-000000000203',
  '00000000-0000-4000-8000-000000000204',
  '00000000-0000-4000-8000-000000000205',
  '00000000-0000-4000-8000-000000000206',
  '00000000-0000-4000-8000-000000000207',
  '00000000-0000-4000-8000-000000000208'
);

-- =============================================================================
-- TEXTO REAL APROVADO
-- =============================================================================

-- As quatro frentes de trabalho (conteudo-institucional.md, secao 3) -----------
insert into public.projetos (id, titulo, eixo, descricao, ordem, publicado) values
('00000000-0000-4000-8000-000000000101', 'Ensino', 'ensino',
 'Vivências teórico-práticas que complementam a formação acadêmica, estimulando uma formação humanista, reflexiva, crítica e multidisciplinar. Encontros, ações e eventos científicos, acadêmicos e humanísticos, como minicursos e simpósios. Metodologias ativas de aprendizado, como discussão e apresentação de casos, análise de artigos e construção de aulas.',
 1, true),
('00000000-0000-4000-8000-000000000102', 'Extensão', 'extensao',
 'Difusão do conhecimento em Cuidados Paliativos por meio de ações abertas à comunidade, como palestras, oficinas, rodas de conversa e campanhas educativas. Desenvolvimento de materiais educativos para pacientes e familiares sobre cuidados domiciliares, suporte emocional e autonomia. Campanhas e ações comunitárias sobre luto, espiritualidade, autonomia e planejamento de cuidados. Também entram aqui as oficinas temáticas sobre espiritualidade, escuta ativa, manejo de cuidados, suporte à família e processo do luto.',
 2, true),
('00000000-0000-4000-8000-000000000103', 'Pesquisa', 'pesquisa',
 'Incentivo à produção científica em Cuidados Paliativos, com investigações sobre bem-estar, qualidade de vida, manejos de cuidados, terapias alternativas, práticas humanizadas e suporte familiar. Participação em estudos sobre a aplicação prática de diretrizes e modelos de cuidado reconhecidos na área. Engajamento dos membros em estudos, publicações e eventos científicos, e participação em congressos, jornadas, simpósios e seminários.',
 3, true),
-- Texto provisorio. Ver o bloco "SOBRE O TEXTO DA SECRETARIA" no topo do arquivo.
('00000000-0000-4000-8000-000000000104', 'Secretaria', 'secretaria',
 'A Secretaria cuida da vida interna e da comunicação da liga: registro e assinatura das atas de reunião, comunicação com os ligantes sobre encontros e frequência, organização do arquivo físico e digital, cadastro dos membros e o retorno a quem procura a LIACUP. É a frente que mantém a liga funcionando e guarda a memória do que foi feito.',
 4, true);

-- As perguntas frequentes, inteiras (secao 6) ---------------------------------
insert into public.faq (id, pergunta, resposta, ordem, publicado) values
('00000000-0000-4000-8000-000000000201', 'Precisa ser de qual curso?',
 'Graduações da FCTS, Faculdade de Saúde, Faculdade de Medicina, Faculdade de Direito, Departamento de Psicologia e Serviço Social. Outros cursos podem ser considerados mediante análise da coordenação da LIACUP.', 1, true),
('00000000-0000-4000-8000-000000000202', 'A partir de que semestre posso entrar?', 'A partir do segundo semestre.', 2, true),
('00000000-0000-4000-8000-000000000203', 'Quanto tempo por semana?', 'Em média 10 horas semanais.', 3, true),
('00000000-0000-4000-8000-000000000204', 'E se eu faltar?',
 'Participações não justificadas, ao se acumularem em mais de 50%, culminam no desligamento do ligante do projeto.', 4, true),
('00000000-0000-4000-8000-000000000205', 'Tem certificado?',
 'Sim. O certificado é emitido via SIGAA a cada 2 semestres completos, contendo a carga horária cumprida.', 5, true),
('00000000-0000-4000-8000-000000000206', 'Tem mensalidade?', 'A semestralidade é de R$ 15,00. Os eventos são gratuitos.', 6, true),
('00000000-0000-4000-8000-000000000207', 'Com que frequência são as reuniões?', 'Quinzenais.', 7, true),
('00000000-0000-4000-8000-000000000208', 'Ligante recebe bolsa ou remuneração?',
 'Não. Nenhum serviço prestado na liga é remunerado.', 8, true);

-- =============================================================================
-- ESPACO RESERVADO — tudo daqui para baixo leva [EXEMPLO] no texto visivel
-- =============================================================================

-- Noticias: a liga ainda nao entregou texto de noticia nenhum. As duas categorias da
-- 0017 aparecem nas publicadas, e uma delas tem fonte (pagina-noticias, D3); a fonte
-- tambem leva a marca, porque aparece no cartao. So a 301 tem link externo, num dominio
-- que nao existe (exemplo.invalid, RFC 2606), o mesmo do banco falso do e2e: a previa
-- mostra o cartao com destino e o cartao sem (pagina-noticias, rodada 5, D12).
insert into public.noticias (id, titulo, resumo, corpo, data_noticia, ordem, publicado, arquivado, categoria, fonte, link_externo) values
('00000000-0000-4000-8000-000000000301', '[EXEMPLO] Título de notícia para desenhar a listagem',
 '[EXEMPLO] Resumo de duas linhas, do tamanho que a lista de notícias vai receber de verdade, para o cartão ser desenhado no comprimento certo.',
 '[EXEMPLO] Corpo da notícia. Este texto não é da LIACUP e não deve ir ao ar: existe para as páginas terem o que mostrar antes de a diretoria escrever a primeira notícia de verdade.',
 '2026-08-01', 1, true, false, 'liga', '[EXEMPLO] Diretoria de Comunicação', 'https://exemplo.invalid/noticia-de-exemplo'),
('00000000-0000-4000-8000-000000000302', '[EXEMPLO] Segunda notícia, para a lista ter mais de um item',
 '[EXEMPLO] Resumo curto.',
 '[EXEMPLO] Corpo da notícia.', '2026-07-15', 2, true, false, 'paliativos', null, null),
('00000000-0000-4000-8000-000000000303', '[EXEMPLO] Notícia arquivada, para a tela de arquivados ter o que mostrar',
 '[EXEMPLO] Resumo curto.',
 '[EXEMPLO] Corpo da notícia.', '2026-06-10', 3, true, true, 'liga', null, null);

-- Eventos: as fotos do Julho Verde estao como pendencia na secao 8, e nao ha
-- descricao aprovada de evento nenhum. Entra marcado.
-- A DATA E RELATIVA AO DIA DA CARGA, no fuso de Brasilia (leitura-de-noticias-e-eventos,
-- D7): o futuro fica 30 dias depois, o passado 30 dias antes, os dois as 19h de
-- Brasilia. Data escrita por extenso envelhece (o futuro de antes era 2027-03-20), e data
-- sem fuso vira meia-noite UTC, que e 21h da vespera em Brasilia. Um teste em
-- tests/barreiras/ recusa as duas formas.
-- So o 401 tem link de inscricao, no mesmo dominio que nao existe das noticias: a previa
-- mostra o cartao com destino e o cartao sem (pagina-eventos, tarefa 2.1).
insert into public.eventos (id, titulo, descricao, local, data_evento, ordem, publicado, inscricao_url) values
('00000000-0000-4000-8000-000000000401', '[EXEMPLO] Evento futuro, para a lista de próximos',
 '[EXEMPLO] Descrição do evento.', '[EXEMPLO] Local a definir',
 (date_trunc('day', now() at time zone 'America/Sao_Paulo') + interval '30 days' + interval '19 hours') at time zone 'America/Sao_Paulo',
 1, true, 'https://exemplo.invalid/inscricao-de-exemplo'),
('00000000-0000-4000-8000-000000000402', '[EXEMPLO] Evento já realizado, para a lista de passados',
 '[EXEMPLO] Descrição do evento.', '[EXEMPLO] Local a definir',
 (date_trunc('day', now() at time zone 'America/Sao_Paulo') - interval '30 days' + interval '19 hours') at time zone 'America/Sao_Paulo',
 2, true, null);

-- Materiais: a propria DEFINICAO da secao esta pendente (secao 8).
insert into public.materiais (id, titulo, descricao, tipo, ordem, publicado) values
('00000000-0000-4000-8000-000000000501', '[EXEMPLO] Material de apoio', '[EXEMPLO] Descrição do material.', '[EXEMPLO] tipo', 1, true),
('00000000-0000-4000-8000-000000000502', '[EXEMPLO] Segundo material', '[EXEMPLO] Descrição do material.', '[EXEMPLO] tipo', 2, true);

-- Conteudos educativos: sem material aprovado ate agora.
insert into public.conteudos_educativos (id, titulo, descricao, formato, ordem, publicado) values
('00000000-0000-4000-8000-000000000601', '[EXEMPLO] Conteúdo educativo', '[EXEMPLO] Descrição.', '[EXEMPLO] formato', 1, true),
('00000000-0000-4000-8000-000000000602', '[EXEMPLO] Segundo conteúdo educativo', '[EXEMPLO] Descrição.', '[EXEMPLO] formato', 2, true);

-- Leituras: AS TRES FICAM COMO RASCUNHO, DE PROPOSITO (T048).
-- E assim que o estado vazio da F01 passa a ser verificavel: a colecao tem dado,
-- o painel mostra tres linhas, e a pagina publica mostra o EstadoVazio. Sem uma
-- colecao nessa situacao, o terceiro estado nunca e exercido — e ele e o mais
-- provavel no primeiro dia no ar.
insert into public.leituras (id, titulo, autoria, referencia, ordem, publicado) values
('00000000-0000-4000-8000-000000000701', '[EXEMPLO] Recomendação de leitura', '[EXEMPLO] Autoria', '[EXEMPLO] Referência', 1, false),
('00000000-0000-4000-8000-000000000702', '[EXEMPLO] Segunda recomendação',    '[EXEMPLO] Autoria', '[EXEMPLO] Referência', 2, false),
('00000000-0000-4000-8000-000000000703', '[EXEMPLO] Terceira recomendação',   '[EXEMPLO] Autoria', '[EXEMPLO] Referência', 3, false);

-- Galeria: as fotos do Julho Verde e as dos ligantes estao pendentes (secao 8).
insert into public.galeria_albuns (id, titulo, descricao, data_album, ordem, publicado) values
('00000000-0000-4000-8000-000000000001', '[EXEMPLO] Álbum de atividade',
 '[EXEMPLO] Descrição do álbum.', '2026-07-01', 1, true);

insert into public.galeria_fotos (id, album_id, legenda, ordem, publicado) values
('00000000-0000-4000-8000-000000000801', '00000000-0000-4000-8000-000000000001', '[EXEMPLO] Legenda da foto', 1, true),
('00000000-0000-4000-8000-000000000802', '00000000-0000-4000-8000-000000000001', '[EXEMPLO] Legenda da segunda foto', 2, true);

-- Mensagens e controle de origem NAO sao semeados: dado pessoal, ainda que
-- inventado, nao deve nascer junto com o banco. A caixa de entrada vazia e o
-- estado real de um portal que acabou de subir.

end
$seed$;
