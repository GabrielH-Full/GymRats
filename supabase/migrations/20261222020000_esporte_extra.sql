-- GymRats: troca Taekwondo, Natação e Futebol por "Extra", com o nome do esporte.
-- Rode uma vez só, inteiro, no SQL Editor, DEPOIS de 20261222010000_regras_v2.sql.
-- Não apaga nada: os três saem só da escolha, e os treinos antigos continuam iguais.

begin;

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'treinos' and column_name = 'publicado_em'
  ) then
    raise exception 'Rode antes o arquivo 20261222010000_regras_v2.sql.';
  end if;
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'treinos' and column_name = 'esporte'
  ) then
    raise exception 'Este arquivo já foi rodado neste banco. Nada foi alterado.';
  end if;
end;
$$;

-- Falso: não aparece mais na escolha, mas segue dando nome aos treinos antigos.
alter table public.atividades add column ativa boolean not null default true;
update public.atividades set ativa = false where id in ('taekwondo', 'natacao', 'futebol');
insert into public.atividades (id, nome, ordem, modalidade) values ('extra', 'Extra', 3, 'extra');

-- Nome digitado pela pessoa. Só existe nos treinos da atividade Extra.
alter table public.treinos
  add column esporte text check (char_length(btrim(esporte)) between 1 and 30);

-- O segundo parâmetro é opcional: a versão antiga do app continua funcionando.
drop function public.iniciar_treino(text);
create function public.iniciar_treino(p_atividade text, p_esporte text default null)
returns public.treinos
language plpgsql security definer set search_path = '' as $$
declare
  v_treino public.treinos;
  v_esporte text;
begin
  if p_atividade = 'extra' then
    v_esporte := btrim(regexp_replace(coalesce(p_esporte, ''), '\s+', ' ', 'g'));
    if char_length(v_esporte) not between 1 and 30 then
      raise exception 'Escreva o nome do esporte, com até 30 letras.';
    end if;
  end if;

  insert into public.treinos (grupo_id, pessoa_id, atividade_id, esporte)
  select grupo_id, pessoa_id, p_atividade, v_esporte
  from public.membros where pessoa_id = auth.uid() limit 1
  returning * into v_treino;

  if v_treino.id is null then
    raise exception 'Você não está em nenhum grupo.';
  end if;
  return v_treino;
exception when unique_violation then
  raise exception 'Você já tem um treino em andamento ou sem publicar.';
end;
$$;

revoke all on function public.iniciar_treino(text, text) from public, anon, authenticated;
grant execute on function public.iniciar_treino(text, text) to authenticated;

commit;
