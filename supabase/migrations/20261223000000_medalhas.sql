-- GymRats: medalhas do Perfil, calculadas na hora a partir dos treinos.
-- Rode uma vez só, inteiro, no SQL Editor, DEPOIS de 20261222020000_esporte_extra.sql.
-- Não apaga nem muda treinos, pontos ou contas. Se algo falhar, nada é alterado.

begin;

do $$
begin
  if to_regclass('public.meta_semana') is null then
    raise exception 'Rode antes o arquivo 20261222010000_regras_v2.sql.';
  end if;
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'treinos' and column_name = 'esporte'
  ) then
    raise exception 'Rode antes o arquivo 20261222020000_esporte_extra.sql.';
  end if;
  if to_regclass('public.medalhas') is not null then
    raise exception 'Este arquivo já foi rodado neste banco. Nada foi alterado.';
  end if;
end;
$$;

-- -------------------------------------------------------------- Feriados
-- Só os nacionais. Para os próximos anos, acrescente as linhas no painel.

create table public.feriados (
  dia date primary key,
  nome text not null
);

insert into public.feriados (dia, nome)
select make_date(ano, mes, dia), nome
from generate_series(2026, 2028) as ano
cross join (values
  (1, 1, 'Confraternização Universal'),
  (4, 21, 'Tiradentes'),
  (5, 1, 'Dia do Trabalho'),
  (9, 7, 'Independência do Brasil'),
  (10, 12, 'Nossa Senhora Aparecida'),
  (11, 2, 'Finados'),
  (11, 15, 'Proclamação da República'),
  (11, 20, 'Consciência Negra'),
  (12, 25, 'Natal')
) as fixos (mes, dia, nome)
-- O app começou em 22/12/2026: de 2026, só o Natal interessa.
where make_date(ano, mes, dia) >= date '2026-12-22'
union all
values (date '2027-03-26', 'Sexta-feira Santa'), (date '2028-04-14', 'Sexta-feira Santa');

alter table public.feriados enable row level security;
revoke all on public.feriados from public, anon, authenticated;
grant select on public.feriados to authenticated;
grant all on public.feriados to service_role;
create policy "membros leem" on public.feriados for select to authenticated
  using (privado.mesmo_grupo((select auth.uid())));

-- ----------------------------------------------- Data de entrada no grupo
-- Usada pela medalha Bonde Completo.

alter table public.membros add column entrou_em timestamptz;
update public.membros m set entrou_em = coalesce(u.created_at, now())
from auth.users u where u.id = m.pessoa_id;
alter table public.membros
  alter column entrou_em set default now(),
  alter column entrou_em set not null;

-- -------------------------------------------------------------- Medalhas
-- Uma linha por medalha conquistada; sem linha, está bloqueada. Nada é gravado,
-- então vale para treinos antigos e se corrige quando um treino é anulado.
-- Os códigos são os mesmos de src/lib/medalhas.ts.

create view public.medalhas with (security_invoker = true) as
with hoje as (
  select (now() at time zone 'America/Sao_Paulo')::date as dia
),
-- Publicado, com pelo menos um bloco (30 min) e não anulado em votação.
validos as (
  select t.grupo_id, t.pessoa_id, t.duracao_min, a.modalidade, g.meta_dias,
         (t.fim at time zone 'America/Sao_Paulo')::date as dia,
         extract(hour from t.inicio at time zone 'America/Sao_Paulo')::int as hora,
         -- "Vôlei", "volei" e "VÔLEI" são o mesmo esporte. Nos treinos antigos,
         -- o esporte é a própria atividade.
         translate(lower(btrim(coalesce(t.esporte, t.atividade_id))),
                   'áàâãäéèêëíìîïóòôõöúùûüç', 'aaaaaeeeeiiiiooooouuuuc') as esporte
  from public.treinos t
  join public.grupos g on g.id = t.grupo_id
  join public.atividades a on a.id = t.atividade_id
  where t.publicado_em is not null
    and t.duracao_min >= g.minutos_bloco
    and not exists (
      select 1 from public.contestacoes c where c.treino_id = t.id and c.resultado = 'anulado'
    )
),
totais as (
  select grupo_id, pessoa_id,
         count(*) as treinos,
         count(*) filter (where modalidade = 'musculacao') as musculacao,
         count(*) filter (where modalidade = 'corrida') as corrida,
         count(*) filter (where modalidade = 'extra') as extra,
         count(distinct esporte) filter (where modalidade = 'extra') as esportes,
         sum(duracao_min) as minutos,
         max(duracao_min) as maior,
         count(*) filter (where hora between 4 and 6) as cedo,
         count(*) filter (where hora >= 21 or hora < 4) as tarde
  from validos group by grupo_id, pessoa_id
),
dias as (
  select distinct grupo_id, pessoa_id, meta_dias, dia,
         date_trunc('week', dia::timestamp)::date as semana,
         date_trunc('month', dia::timestamp)::date as mes
  from validos
),
pausas as (
  select grupo_id, pessoa_id,
         dia - lag(dia) over (partition by grupo_id, pessoa_id order by dia) as distancia
  from dias
),
semanas as (
  select grupo_id, pessoa_id, semana, meta_dias, count(*) as dias
  from dias group by grupo_id, pessoa_id, semana, meta_dias
),
meses as (
  select grupo_id, pessoa_id, mes, count(*) as dias
  from dias group by grupo_id, pessoa_id, mes
),
semanas_modalidade as (
  select grupo_id, pessoa_id, count(distinct modalidade) as modalidades
  from validos group by grupo_id, pessoa_id, date_trunc('week', dia::timestamp)
),
batidas as (
  select grupo_id, pessoa_id, semana from semanas where dias >= meta_dias
),
-- Semanas seguidas menos a própria ordem dão sempre a mesma data: um bloco.
sequencias as (
  select grupo_id, pessoa_id, max(tamanho) as maior
  from (
    select grupo_id, pessoa_id, count(*) as tamanho
    from (
      select grupo_id, pessoa_id,
             semana - 7 * (row_number() over (partition by grupo_id, pessoa_id order by semana))::int as bloco
      from batidas
    ) b
    group by grupo_id, pessoa_id, bloco
  ) blocos
  group by grupo_id, pessoa_id
),
-- Total de segundas-feiras do ano igual ao de semanas batidas, todas já encerradas.
anos_perfeitos as (
  select b.grupo_id, b.pessoa_id
  from (
    select grupo_id, pessoa_id, extract(year from semana)::int as ano, count(*) as semanas
    from batidas group by grupo_id, pessoa_id, extract(year from semana)
  ) b
  cross join hoje
  cross join lateral (
    select date_trunc('week', make_date(b.ano, 1, 7)::timestamp)::date as primeira,
           date_trunc('week', make_date(b.ano, 12, 31)::timestamp)::date as ultima
  ) s
  where b.semanas = (s.ultima - s.primeira) / 7 + 1
    and hoje.dia >= s.ultima + 7
),
-- A mesma soma do Ranking: só o melhor treino do dia.
somas as (
  select p.grupo_id, p.pessoa_id, r.periodo,
         date_trunc(r.unidade, p.dia::timestamp)::date as comeco,
         (date_trunc(r.unidade, p.dia::timestamp) + r.tamanho)::date as fim,
         sum(p.pontos) as pontos
  from public.pontos_por_treino p
  cross join (values
    ('semana', 'week', interval '1 week'),
    ('mes', 'month', interval '1 month'),
    ('ano', 'year', interval '1 year')
  ) as r (periodo, unidade, tamanho)
  where p.conta
  group by p.grupo_id, p.pessoa_id, r.periodo, r.tamanho, date_trunc(r.unidade, p.dia::timestamp)
),
posicoes as (
  select s.grupo_id, s.pessoa_id, s.periodo, s.comeco,
         rank() over (partition by s.grupo_id, s.periodo, s.comeco order by s.pontos desc) as posicao
  from somas s
  cross join hoje
  where s.pontos > 0 and s.fim <= hoje.dia
),
vitorias as (
  select grupo_id, pessoa_id, count(*) as seguidas
  from (
    select grupo_id, pessoa_id,
           comeco - 7 * (row_number() over (partition by grupo_id, pessoa_id order by comeco))::int as bloco
    from posicoes where periodo = 'semana' and posicao = 1
  ) v
  group by grupo_id, pessoa_id, bloco
),
torcida as (
  select t.grupo_id, r.pessoa_id, count(*) as reacoes
  from public.reacoes r
  join public.treinos t on t.id = r.treino_id
  where t.publicado_em is not null and t.pessoa_id <> r.pessoa_id
  group by t.grupo_id, r.pessoa_id
),
-- Quem já estava no grupo quando a semana começou, e se bateu a meta.
presentes as (
  select s.grupo_id, s.semana, m.pessoa_id, b.pessoa_id is not null as bateu
  from (select distinct grupo_id, semana from batidas) s
  join public.membros m
    on m.grupo_id = s.grupo_id
    and m.entrou_em < s.semana::timestamp at time zone 'America/Sao_Paulo'
  left join batidas b
    on b.grupo_id = s.grupo_id and b.semana = s.semana and b.pessoa_id = m.pessoa_id
),
bondes as (
  select grupo_id, semana from presentes
  group by grupo_id, semana
  having count(*) >= 2 and bool_and(bateu)
)

select t.grupo_id, t.pessoa_id, m.medalha
from totais t
cross join lateral (values
  ('saiu-do-sofa', t.treinos >= 1),
  ('primeiro-ferro', t.musculacao >= 1),
  ('primeira-passada', t.corrida >= 1),
  ('fora-da-caixa', t.extra >= 1),
  ('aquecendo', t.treinos >= 10),
  ('pegou-gosto', t.treinos >= 25),
  ('rato-de-academia', t.treinos >= 50),
  ('centenario', t.treinos >= 100),
  ('maquina', t.treinos >= 150),
  ('lenda-gymrats', t.treinos >= 200),
  ('braco-forte', t.musculacao >= 25),
  ('monstro', t.musculacao >= 75),
  ('tita', t.musculacao >= 150),
  ('pe-na-rua', t.corrida >= 10),
  ('folego-de-aco', t.corrida >= 30),
  ('maratonista', t.corrida >= 60),
  ('atleta', t.extra >= 10),
  ('multiesporte', t.esportes >= 3),
  ('hora-cheia', t.maior >= 60),
  ('resistencia', t.maior >= 90),
  ('10-horas', t.minutos >= 600),
  ('50-horas', t.minutos >= 3000),
  ('100-horas', t.minutos >= 6000),
  ('madrugador', t.cedo >= 5),
  ('coruja', t.tarde >= 5)
) as m (medalha, ganhou)
where m.ganhou

union all
select s.grupo_id, s.pessoa_id, m.medalha
from sequencias s
cross join (values
  ('primeira-meta', 1),
  ('embalado', 2),
  ('mes-fechado', 4),
  ('habito-criado', 8),
  ('inabalavel', 12),
  ('meio-ano-firme', 26)
) as m (medalha, minimo)
where s.maior >= m.minimo

union all
select distinct grupo_id, pessoa_id, 'ano-perfeito' from anos_perfeitos

union all
select distinct s.grupo_id, s.pessoa_id, m.medalha
from semanas s
cross join (values ('semana-cheia', 5), ('sem-folga', 6)) as m (medalha, minimo)
where s.dias >= m.minimo

union all
select distinct grupo_id, pessoa_id, 'mes-de-ferro' from meses where dias >= 20

union all
select distinct grupo_id, pessoa_id, 'triatleta-gymrats' from semanas_modalidade where modalidades = 3

union all
select distinct s.grupo_id, s.pessoa_id, m.medalha
from somas s
join (values
  ('primeiros-50', 'ano', 50),
  ('clube-dos-500', 'ano', 500),
  ('clube-dos-1000', 'ano', 1000),
  ('semana-explosiva', 'semana', 50)
) as m (medalha, periodo, minimo) on m.periodo = s.periodo and s.pontos >= m.minimo

union all
-- O app começou em 22/12/2026. Mês e ano só valem a partir de 2027, para o
-- campeão de 2026 não sair de 10 dias de uso.
select distinct p.grupo_id, p.pessoa_id, m.medalha
from posicoes p
join (values
  ('podio', 'semana', 3, date '2026-01-01'),
  ('campeao-da-semana', 'semana', 1, date '2026-01-01'),
  ('rei-do-mes', 'mes', 1, date '2027-01-01'),
  ('campeao-do-ano', 'ano', 1, date '2027-01-01')
) as m (medalha, periodo, ate, desde)
  on m.periodo = p.periodo and p.posicao <= m.ate and p.comeco >= m.desde

union all
select distinct grupo_id, pessoa_id, 'tricampeao' from vitorias where seguidas >= 3

union all
select distinct d.grupo_id, d.pessoa_id, 'sem-desculpa'
from dias d join public.feriados f on f.dia = d.dia

union all
select distinct grupo_id, pessoa_id, 'ano-novo-shape-novo'
from dias where extract(month from dia) = 1 and extract(day from dia) = 1

union all
select grupo_id, pessoa_id, 'torcedor' from torcida where reacoes >= 50

union all
-- 15 dias entre dois treinos são 14 dias inteiros parados.
select distinct grupo_id, pessoa_id, 'voltei' from pausas where distancia >= 15

union all
select distinct p.grupo_id, p.pessoa_id, 'bonde-completo'
from presentes p join bondes b on b.grupo_id = p.grupo_id and b.semana = p.semana;

revoke all on public.medalhas from public, anon, authenticated;
grant select on public.medalhas to authenticated, service_role;

commit;
