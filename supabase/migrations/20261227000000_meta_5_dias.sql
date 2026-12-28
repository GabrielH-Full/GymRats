-- GymRats: a meta da semana passa de 3 para 5 dias.
-- Rode inteiro no SQL Editor, DEPOIS de 20261223000000_medalhas.sql.
-- Não apaga treinos nem pontos. As sequências e as medalhas de meta são
-- calculadas na hora, então as semanas passadas também passam a exigir 5 dias.

begin;

alter table public.grupos alter column meta_dias set default 5;
update public.grupos set meta_dias = 5;

commit;
