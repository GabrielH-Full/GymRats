-- GymRats: novas regras de pontos, tempo, publicação e votação.
-- Rode uma vez só, inteiro, no SQL Editor, DEPOIS de 20261222000000_inicial.sql.
-- Não apaga contas, treinos, pontos nem fotos. Só as faixas provisórias da
-- tabela regras são trocadas pelas novas. Se algo falhar, nada é alterado.

begin;

do $$
begin
  if to_regclass('public.regras') is null then
    raise exception 'Rode antes o arquivo 20261222000000_inicial.sql.';
  end if;
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'treinos' and column_name = 'publicado_em'
  ) then
    raise exception 'Este arquivo já foi rodado neste banco. Nada foi alterado.';
  end if;
end;
$$;

-- --------------------------------------------------------- Configurações
-- Para mudar um limite depois, basta editar a linha do grupo no painel.

alter table public.grupos
  add column minutos_bloco int not null default 30 check (minutos_bloco > 0),
  add column minutos_maximo int not null default 120 check (minutos_maximo > 0),
  add column meta_dias int not null default 3 check (meta_dias between 1 and 7);

-- ------------------------------------------------- Pontos por modalidade

alter table public.atividades
  add column modalidade text not null default 'extra'
    check (modalidade in ('musculacao', 'corrida', 'extra'));
update public.atividades set modalidade = 'musculacao' where id = 'academia';
update public.atividades set modalidade = 'corrida' where id = 'corrida';

-- Antes: pontos por faixa de minutos. Agora: pontos por bloco completo.
delete from public.regras;
alter table public.regras drop constraint regras_pkey;
alter table public.regras drop column minutos_minimos;
alter table public.regras
  add column modalidade text not null check (modalidade in ('musculacao', 'corrida', 'extra'));
alter table public.regras add primary key (grupo_id, modalidade);

insert into public.regras (grupo_id, modalidade, pontos)
select g.id, r.modalidade, r.pontos
from public.grupos g
cross join (values ('musculacao', 5), ('corrida', 3), ('extra', 6)) as r (modalidade, pontos);

-- --------------------------------------- Terminar e publicar, separados

alter table public.treinos
  add column encerrado_no_limite boolean not null default false,
  add column pontos_calculados int,
  add column publicado_em timestamptz,
  add column removido_do_feed_em timestamptz;

-- Treinos que já tinham terminado continuam no Feed, com os pontos que valeram.
update public.treinos t
set publicado_em = t.fim,
    pontos_calculados = coalesce(
      (select sum(p.valor) from public.pontos p where p.treino_id = t.id and p.valor > 0), 0)
where t.fim is not null;

-- Cada pessoa tem no máximo um treino pendente: em andamento ou sem publicar.
drop index public.treino_em_andamento;
create unique index treino_pendente on public.treinos (pessoa_id) where publicado_em is null;
create index on public.treinos (grupo_id, publicado_em desc);

-- Antes de publicar, só a própria pessoa vê o treino.
drop policy "membros leem" on public.treinos;
create policy "membros leem publicados" on public.treinos for select to authenticated
  using (
    pessoa_id = (select auth.uid())
    or (publicado_em is not null and privado.eh_membro(grupo_id))
  );

create or replace function privado.ve_treino(p_treino uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.treinos
    where id = p_treino and publicado_em is not null and privado.eh_membro(grupo_id)
  );
$$;

-- Vale também para treino removido do Feed: apagar não livra da contestação.
create or replace function privado.pode_contestar(p_treino uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.treinos
    where id = p_treino
      and publicado_em is not null
      and pessoa_id <> auth.uid()
      and privado.eh_membro(grupo_id)
  );
$$;

-- A foto final é enviada depois de terminar, então vale até publicar.
create or replace function privado.pode_gravar_foto(p_caminho text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.membros m
    where m.pessoa_id = auth.uid()
      and split_part(p_caminho, '/', 1) = m.grupo_id::text
      and split_part(p_caminho, '/', 2) = m.pessoa_id::text
      and (
        p_caminho ~ '^[^/]+/[^/]+/perfil\.(webp|jpg)$'
        or (
          p_caminho ~ '^[^/]+/[^/]+/[^/]+/(inicio|fim)\.(webp|jpg)$'
          and exists (
            select 1 from public.treinos t
            where t.id::text = split_part(p_caminho, '/', 3)
              and t.pessoa_id = m.pessoa_id
              and t.grupo_id = m.grupo_id
              and t.publicado_em is null
          )
        )
      )
  );
$$;

create or replace function public.iniciar_treino(p_atividade text) returns public.treinos
language plpgsql security definer set search_path = '' as $$
declare
  v_treino public.treinos;
begin
  insert into public.treinos (grupo_id, pessoa_id, atividade_id)
  select grupo_id, pessoa_id, p_atividade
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

-- Salva o fim, a duração e os pontos que o treino vai valer. O tempo para no
-- limite do grupo (2 h), mesmo que o app só avise o banco bem depois.
-- Chamar de novo devolve o mesmo treino, sem mudar a hora.
create or replace function public.terminar_treino(p_treino uuid) returns public.treinos
language plpgsql security definer set search_path = '' as $$
declare
  v_treino public.treinos;
  v_grupo public.grupos;
  v_limite timestamptz;
  v_minutos int;
  v_pontos int;
begin
  select * into v_treino from public.treinos
  where id = p_treino and pessoa_id = auth.uid() and publicado_em is null
  for update;
  if not found then
    raise exception 'Treino não encontrado ou já publicado.';
  end if;
  if v_treino.fim is not null then
    return v_treino;
  end if;

  select * into v_grupo from public.grupos where id = v_treino.grupo_id;
  v_limite := v_treino.inicio + make_interval(mins => v_grupo.minutos_maximo);
  v_minutos := floor(extract(epoch from least(now(), v_limite) - v_treino.inicio) / 60);

  select r.pontos into v_pontos
  from public.atividades a
  join public.regras r on r.modalidade = a.modalidade and r.grupo_id = v_treino.grupo_id
  where a.id = v_treino.atividade_id;

  update public.treinos
  set fim = least(now(), v_limite),
      duracao_min = v_minutos,
      encerrado_no_limite = now() >= v_limite,
      -- Divisão inteira: só blocos completos contam.
      pontos_calculados = (v_minutos / v_grupo.minutos_bloco) * coalesce(v_pontos, 0)
  where id = v_treino.id
  returning * into v_treino;
  return v_treino;
end;
$$;

-- Confere as duas fotos, credita os pontos e mostra no Feed.
create function public.publicar_treino(p_treino uuid) returns public.treinos
language plpgsql security definer set search_path = '' as $$
declare
  v_treino public.treinos;
  v_pasta text;
begin
  select * into v_treino from public.treinos
  where id = p_treino and pessoa_id = auth.uid() and publicado_em is null
  for update;
  if not found then
    raise exception 'Treino não encontrado ou já publicado.';
  end if;
  if v_treino.fim is null then
    raise exception 'Termine o treino antes de publicar.';
  end if;

  v_pasta := concat_ws('/', v_treino.grupo_id, v_treino.pessoa_id, v_treino.id);
  select min(name) filter (where name in (v_pasta || '/inicio.webp', v_pasta || '/inicio.jpg')),
         min(name) filter (where name in (v_pasta || '/fim.webp', v_pasta || '/fim.jpg'))
  into v_treino.foto_inicio, v_treino.foto_fim
  from storage.objects
  where bucket_id = 'fotos' and name like v_pasta || '/%';
  if v_treino.foto_inicio is null or v_treino.foto_fim is null then
    raise exception 'Faltam as fotos de antes e depois.';
  end if;

  update public.treinos
  set publicado_em = now(),
      foto_inicio = v_treino.foto_inicio,
      foto_fim = v_treino.foto_fim
  where id = v_treino.id
  returning * into v_treino;

  insert into public.pontos (grupo_id, pessoa_id, treino_id, valor, motivo, referente_a)
  values (v_treino.grupo_id, v_treino.pessoa_id, v_treino.id, v_treino.pontos_calculados,
          format('Treino de %s min', v_treino.duracao_min), v_treino.fim);
  return v_treino;
end;
$$;

-- Descarta um treino que ainda não foi publicado.
create or replace function public.cancelar_treino(p_treino uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.treinos
  where id = p_treino and pessoa_id = auth.uid() and publicado_em is null;
$$;

-- Tira do Feed. Os pontos ficam, e o treino continua no histórico do Perfil.
create function public.remover_do_feed(p_treino uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if exists (
    select 1 from public.contestacoes
    where treino_id = p_treino and resultado is null and encerra_em > now()
  ) then
    raise exception 'Este treino está em votação. Espere o resultado para apagar.';
  end if;

  update public.treinos set removido_do_feed_em = coalesce(removido_do_feed_em, now())
  where id = p_treino and pessoa_id = auth.uid() and publicado_em is not null;
  if not found then
    raise exception 'Treino não encontrado.';
  end if;
end;
$$;

-- --------------------------------------------------- Votação com prazo
-- Votação aberta: resultado vazio e encerra_em no futuro.
-- Passou o prazo sem maioria: o treino vale, e nada precisa rodar no banco.

alter table public.contestacoes add column encerra_em timestamptz;
update public.contestacoes set encerra_em = criada_em + interval '48 hours';
alter table public.contestacoes
  alter column encerra_em set default now() + interval '48 hours',
  alter column encerra_em set not null;

create or replace function privado.pode_votar(p_contestacao uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.contestacoes
    where id = p_contestacao
      and resultado is null
      and encerra_em > now()
      and privado.pode_contestar(treino_id)
  );
$$;

-- --------------------------------------- Pontos da semana, do mês e do ano
-- A tabela pontos guarda cada ganho uma vez. Estas consultas somam só o
-- período atual, então a virada "zera" sozinha e o histórico não se perde.
-- security_invoker faz valer as permissões de quem está consultando.

-- Um treino por linha. conta = é o melhor treino da pessoa naquele dia.
create view public.pontos_por_treino with (security_invoker = true) as
select s.*,
       row_number() over (
         partition by s.grupo_id, s.pessoa_id, s.dia
         order by s.pontos desc, s.referente_a, s.treino_id
       ) = 1 as conta
from (
  select grupo_id, pessoa_id, treino_id, referente_a,
         (referente_a at time zone 'America/Sao_Paulo')::date as dia,
         sum(valor)::int as pontos
  from public.pontos
  group by grupo_id, pessoa_id, treino_id, referente_a
) s;

create view public.pontos_semana with (security_invoker = true) as
select m.grupo_id, m.pessoa_id, coalesce(sum(p.pontos), 0)::int as pontos
from public.membros m
left join public.pontos_por_treino p
  on p.grupo_id = m.grupo_id and p.pessoa_id = m.pessoa_id and p.conta
  and p.dia >= date_trunc('week', now() at time zone 'America/Sao_Paulo')::date
group by m.grupo_id, m.pessoa_id;

create view public.pontos_mes with (security_invoker = true) as
select m.grupo_id, m.pessoa_id, coalesce(sum(p.pontos), 0)::int as pontos
from public.membros m
left join public.pontos_por_treino p
  on p.grupo_id = m.grupo_id and p.pessoa_id = m.pessoa_id and p.conta
  and p.dia >= date_trunc('month', now() at time zone 'America/Sao_Paulo')::date
group by m.grupo_id, m.pessoa_id;

create view public.pontos_ano with (security_invoker = true) as
select m.grupo_id, m.pessoa_id, coalesce(sum(p.pontos), 0)::int as pontos
from public.membros m
left join public.pontos_por_treino p
  on p.grupo_id = m.grupo_id and p.pessoa_id = m.pessoa_id and p.conta
  and p.dia >= date_trunc('year', now() at time zone 'America/Sao_Paulo')::date
group by m.grupo_id, m.pessoa_id;

-- Quem venceu cada semana já encerrada. Empate mostra todos os campeões.
create view public.campeoes_semana with (security_invoker = true) as
select grupo_id, semana, pessoa_id, pontos
from (
  select grupo_id, pessoa_id,
         date_trunc('week', dia::timestamp)::date as semana,
         sum(pontos)::int as pontos,
         rank() over (
           partition by grupo_id, date_trunc('week', dia::timestamp)
           order by sum(pontos) desc
         ) as posicao
  from public.pontos_por_treino
  where conta
  group by grupo_id, pessoa_id, date_trunc('week', dia::timestamp)
) semanas
where posicao = 1
  and pontos > 0
  and semana < date_trunc('week', now() at time zone 'America/Sao_Paulo')::date;

-- Meta da semana e sequência. Um dia conta com um treino publicado de pelo
-- menos um bloco (30 min), não anulado. A semana atual só soma na sequência
-- depois de batida, e não a quebra enquanto não termina.
create view public.meta_semana with (security_invoker = true) as
with hoje as (
  select date_trunc('week', now() at time zone 'America/Sao_Paulo')::date as semana
),
dias as (
  select distinct p.grupo_id, p.pessoa_id, p.dia,
         date_trunc('week', p.dia::timestamp)::date as semana
  from public.pontos_por_treino p
  join public.treinos t on t.id = p.treino_id
  join public.grupos g on g.id = p.grupo_id
  where t.duracao_min >= g.minutos_bloco
    and not exists (
      select 1 from public.contestacoes c where c.treino_id = t.id and c.resultado = 'anulado'
    )
),
batidas as (
  select d.grupo_id, d.pessoa_id, d.semana,
         d.semana - 7 * (row_number() over (
           partition by d.grupo_id, d.pessoa_id order by d.semana
         ))::int as bloco
  from dias d
  join public.grupos g on g.id = d.grupo_id
  group by d.grupo_id, d.pessoa_id, d.semana, g.meta_dias
  having count(*) >= g.meta_dias
),
sequencias as (
  select grupo_id, pessoa_id, count(*)::int as semanas, max(semana) as ultima
  from batidas group by grupo_id, pessoa_id, bloco
)
select m.grupo_id, m.pessoa_id,
       (select count(*)::int from dias d
        where d.grupo_id = m.grupo_id and d.pessoa_id = m.pessoa_id and d.semana = hoje.semana) as dias_feitos,
       g.meta_dias,
       coalesce((select s.semanas from sequencias s
        where s.grupo_id = m.grupo_id and s.pessoa_id = m.pessoa_id
          and s.ultima >= hoje.semana - 7), 0) as semanas_seguidas
from public.membros m
join public.grupos g on g.id = m.grupo_id
cross join hoje;

-- O Ranking lê as três consultas acima. p_periodo: 'semana', 'mes' ou 'ano'.
create or replace function public.ranking(p_periodo text)
returns table (pessoa_id uuid, posicao bigint, pontos bigint)
language sql stable security invoker set search_path = '' as $$
  select t.pessoa_id, rank() over (order by t.pontos desc), t.pontos::bigint
  from (
    select s.pessoa_id, s.pontos from public.pontos_semana s where p_periodo = 'semana'
    union all
    select m.pessoa_id, m.pontos from public.pontos_mes m where p_periodo = 'mes'
    union all
    select a.pessoa_id, a.pontos from public.pontos_ano a where p_periodo = 'ano'
  ) t
  order by 2, 1;
$$;

-- ------------------------------------------------------------- Permissões

revoke all on
  public.pontos_por_treino, public.pontos_semana, public.pontos_mes, public.pontos_ano,
  public.campeoes_semana, public.meta_semana
from public, anon, authenticated;
grant select on
  public.pontos_por_treino, public.pontos_semana, public.pontos_mes, public.pontos_ano,
  public.campeoes_semana, public.meta_semana
to authenticated, service_role;

revoke all on function public.publicar_treino(uuid), public.remover_do_feed(uuid)
from public, anon, authenticated;
grant execute on function public.publicar_treino(uuid), public.remover_do_feed(uuid)
to authenticated;

-- ------------------------------------------------------------ Tempo real
-- Cada pessoa só recebe o que as permissões de leitura deixam ver.

do $$
declare
  v_tabela text;
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
  foreach v_tabela in array array[
    'treinos', 'pontos', 'reacoes', 'comentarios', 'contestacoes', 'votos', 'perfis'
  ] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = v_tabela
    ) then
      execute format('alter publication supabase_realtime add table public.%I', v_tabela);
    end if;
  end loop;
end;
$$;

commit;
