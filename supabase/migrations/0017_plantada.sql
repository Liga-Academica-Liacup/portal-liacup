-- PLANTADA PARA O RP-12 DO CI (tarefa 3.3). Reabre a leitura das mensagens a toda conta.
-- Nunca sai do banco local, e o commit seguinte a retira.
alter policy "diretoria le as mensagens" on public.mensagens using (true);
