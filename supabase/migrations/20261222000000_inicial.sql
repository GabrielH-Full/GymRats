-- GymRats: tabelas, permissões, cálculo de pontos e fotos.
-- Rode uma vez só, inteiro, no SQL Editor de um projeto novo do Supabase.
-- O "administrador" do TechSpec é quem usa o painel ou a chave secreta:
-- por isso grupos, membros, atividades e regras não têm permissão de escrita aqui.

begin;

-- ---------------------------------------------------------------- Tabelas

create table public.grupos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  criado_em timestamptz not null default now()
);

create table public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  usuario text not null unique,
  nome text not null check (char_length(btrim(nome)) between 1 and 20),
  foto_caminho text
);

create table public.membros (
  grupo_id uuid not null references public.grupos (id) on delete cascade,
  pessoa_id uuid not null references public.perfis (id) on delete cascade,
  primary key (grupo_id, pessoa_id)
);
create index on public.membros (pessoa_id);

create table public.atividades (
  id text primary key,
  nome text not null,
  ordem int not null default 0
);

-- Vale a maior faixa que a duração alcança. Abaixo da menor faixa, 0 ponto.
create table public.regras (
  grupo_id uuid not null references public.grupos (id) on delete cascade,
  minutos_minimos int not null check (minutos_minimos >= 0),
  pontos int not null check (pontos >= 0),
  primary key (grupo_id, minutos_minimos)
);

create table public.treinos (
  id uuid primary key default gen_random_uuid(),
  grupo_id uuid not null references public.grupos (id) on delete cascade,
  pessoa_id uuid not null references public.perfis (id) on delete cascade,
  atividade_id text not null references public.atividades (id),
  inicio timestamptz not null default now(),
  fim timestamptz,
  duracao_min int,
  foto_inicio text,
  foto_fim text
);
create index on public.treinos (grupo_id, fim desc);
-- Cada pessoa tem no máximo um treino em andamento.
create unique index treino_em_andamento on public.treinos (pessoa_id) where fim is null;

create table public.pontos (
  id uuid primary key default gen_random_uuid(),
  grupo_id uuid not null references public.grupos (id) on delete cascade,
  pessoa_id uuid not null references public.perfis (id) on delete cascade,
  treino_id uuid not null references public.treinos (id) on delete cascade,
  valor int not null,
  motivo text not null,
  -- Fim do treino: um estorno desconta do período em que o treino contou.
  referente_a timestamptz not null,
  criado_em timestamptz not null default now()
);
create index on public.pontos (grupo_id, referente_a);

create table public.reacoes (
  treino_id uuid not null references public.treinos (id) on delete cascade,
  pessoa_id uuid not null default auth.uid() references public.perfis (id) on delete cascade,
  primary key (treino_id, pessoa_id)
);

create table public.comentarios (
  id uuid primary key default gen_random_uuid(),
  treino_id uuid not null references public.treinos (id) on delete cascade,
  pessoa_id uuid not null default auth.uid() references public.perfis (id) on delete cascade,
  texto text not null check (char_length(btrim(texto)) between 1 and 200),
  criado_em timestamptz not null default now()
);
create index on public.comentarios (treino_id, criado_em);

create table public.contestacoes (
  id uuid primary key default gen_random_uuid(),
  treino_id uuid not null unique references public.treinos (id) on delete cascade,
  pessoa_id uuid not null default auth.uid() references public.perfis (id) on delete cascade,
  motivo text not null check (char_length(btrim(motivo)) between 1 and 60),
  texto text not null default '' check (char_length(texto) <= 200),
  criada_em timestamptz not null default now(),
  -- Vazio enquanto a votação está aberta.
  resultado text check (resultado in ('mantido', 'anulado'))
);

create table public.votos (
  contestacao_id uuid not null references public.contestacoes (id) on delete cascade,
  pessoa_id uuid not null default auth.uid() references public.perfis (id) on delete cascade,
  voto text not null check (voto in ('vale', 'nao-vale')),
  primary key (contestacao_id, pessoa_id)
);

-- ------------------------------------------- Funções usadas nas permissões
-- Ficam fora do schema public para não virarem endpoints da API.

create schema privado;
revoke all on schema privado from public;
grant usage on schema privado to authenticated;

create function privado.eh_membro(p_grupo uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.membros where grupo_id = p_grupo and pessoa_id = auth.uid()
  );
$$;

create function privado.mesmo_grupo(p_pessoa uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.membros eu
    join public.membros outra using (grupo_id)
    where eu.pessoa_id = auth.uid() and outra.pessoa_id = p_pessoa
  );
$$;

create function privado.ve_treino(p_treino uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.treinos where id = p_treino and privado.eh_membro(grupo_id)
  );
$$;

create function privado.pode_contestar(p_treino uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.treinos
    where id = p_treino
      and fim is not null
      and pessoa_id <> auth.uid()
      and privado.eh_membro(grupo_id)
  );
$$;

create function privado.pode_votar(p_contestacao uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.contestacoes
    where id = p_contestacao and resultado is null and privado.pode_contestar(treino_id)
  );
$$;

-- Caminhos aceitos: grupo/pessoa/perfil.webp e grupo/pessoa/treino/inicio.webp
-- ou fim.webp. O .jpg existe para navegadores que não geram WebP.
create function privado.pode_gravar_foto(p_caminho text) returns boolean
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
              and t.fim is null
          )
        )
      )
  );
$$;

revoke all on all functions in schema privado from public;
grant execute on all functions in schema privado to authenticated;

-- ------------------------------------------------------------- Permissões

alter table public.grupos enable row level security;
alter table public.perfis enable row level security;
alter table public.membros enable row level security;
alter table public.atividades enable row level security;
alter table public.regras enable row level security;
alter table public.treinos enable row level security;
alter table public.pontos enable row level security;
alter table public.reacoes enable row level security;
alter table public.comentarios enable row level security;
alter table public.contestacoes enable row level security;
alter table public.votos enable row level security;

-- Começa do zero e libera só o necessário, coluna por coluna.
revoke all on
  public.grupos, public.perfis, public.membros, public.atividades, public.regras, public.treinos,
  public.pontos, public.reacoes, public.comentarios, public.contestacoes, public.votos
from public, anon, authenticated;

grant select on
  public.grupos, public.perfis, public.membros, public.atividades, public.regras, public.treinos,
  public.pontos, public.reacoes, public.comentarios, public.contestacoes, public.votos
to authenticated;

grant all on
  public.grupos, public.perfis, public.membros, public.atividades, public.regras, public.treinos,
  public.pontos, public.reacoes, public.comentarios, public.contestacoes, public.votos
to service_role;

-- pessoa_id não está liberado: o banco sempre usa quem está logado.
grant update (nome, foto_caminho) on public.perfis to authenticated;
grant insert (treino_id), delete on public.reacoes to authenticated;
grant insert (treino_id, texto), delete on public.comentarios to authenticated;
grant insert (treino_id, motivo, texto) on public.contestacoes to authenticated;
grant insert (contestacao_id, voto), update (contestacao_id, voto) on public.votos to authenticated;

create policy "membros leem" on public.grupos for select to authenticated
  using (privado.eh_membro(id));
create policy "membros leem" on public.membros for select to authenticated
  using (privado.eh_membro(grupo_id));
create policy "membros leem" on public.regras for select to authenticated
  using (privado.eh_membro(grupo_id));
create policy "membros leem" on public.treinos for select to authenticated
  using (privado.eh_membro(grupo_id));
create policy "membros leem" on public.pontos for select to authenticated
  using (privado.eh_membro(grupo_id));
create policy "membros leem" on public.atividades for select to authenticated
  using (privado.mesmo_grupo((select auth.uid())));

create policy "membros leem" on public.perfis for select to authenticated
  using (privado.mesmo_grupo(id));
create policy "edita o proprio" on public.perfis for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "membros leem" on public.reacoes for select to authenticated
  using (privado.ve_treino(treino_id));
create policy "reage" on public.reacoes for insert to authenticated
  with check (pessoa_id = (select auth.uid()) and privado.ve_treino(treino_id));
create policy "desfaz a propria" on public.reacoes for delete to authenticated
  using (pessoa_id = (select auth.uid()));

create policy "membros leem" on public.comentarios for select to authenticated
  using (privado.ve_treino(treino_id));
create policy "comenta" on public.comentarios for insert to authenticated
  with check (pessoa_id = (select auth.uid()) and privado.ve_treino(treino_id));
create policy "apaga o proprio" on public.comentarios for delete to authenticated
  using (pessoa_id = (select auth.uid()));

create policy "membros leem" on public.contestacoes for select to authenticated
  using (privado.ve_treino(treino_id));
create policy "contesta treino dos outros" on public.contestacoes for insert to authenticated
  with check (pessoa_id = (select auth.uid()) and privado.pode_contestar(treino_id));

create policy "membros leem" on public.votos for select to authenticated
  using (exists (select 1 from public.contestacoes c where c.id = contestacao_id));
create policy "vota" on public.votos for insert to authenticated
  with check (pessoa_id = (select auth.uid()) and privado.pode_votar(contestacao_id));
create policy "muda o proprio voto" on public.votos for update to authenticated
  using (pessoa_id = (select auth.uid()) and privado.pode_votar(contestacao_id))
  with check (pessoa_id = (select auth.uid()) and privado.pode_votar(contestacao_id));

-- ------------------------------------------------------------ Conta nova

-- Cria o perfil e coloca a pessoa no grupo (o mais antigo, já que só há um).
create function privado.ao_criar_conta() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_usuario text := split_part(new.email, '@', 1);
begin
  insert into public.perfis (id, usuario, nome)
  values (new.id, v_usuario, left(coalesce(nullif(btrim(new.raw_user_meta_data ->> 'nome'), ''), v_usuario), 20));

  insert into public.membros (grupo_id, pessoa_id)
  select id, new.id from public.grupos order by criado_em limit 1;
  return new;
end;
$$;

create trigger ao_criar_conta after insert on auth.users
  for each row execute function privado.ao_criar_conta();

-- --------------------------------------------------------------- Treinos

create function public.iniciar_treino(p_atividade text) returns public.treinos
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
  raise exception 'Você já tem um treino em andamento.';
end;
$$;

create function public.terminar_treino(p_treino uuid) returns public.treinos
language plpgsql security definer set search_path = '' as $$
declare
  v_treino public.treinos;
  v_pasta text;
  v_pontos int;
begin
  select * into v_treino from public.treinos
  where id = p_treino and pessoa_id = auth.uid() and fim is null
  for update;
  if not found then
    raise exception 'Treino não encontrado ou já terminado.';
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
  set fim = now(),
      duracao_min = floor(extract(epoch from now() - inicio) / 60),
      foto_inicio = v_treino.foto_inicio,
      foto_fim = v_treino.foto_fim
  where id = v_treino.id
  returning * into v_treino;

  select pontos into v_pontos from public.regras
  where grupo_id = v_treino.grupo_id and minutos_minimos <= v_treino.duracao_min
  order by minutos_minimos desc limit 1;

  insert into public.pontos (grupo_id, pessoa_id, treino_id, valor, motivo, referente_a)
  values (v_treino.grupo_id, v_treino.pessoa_id, v_treino.id, coalesce(v_pontos, 0),
          format('Treino de %s min', v_treino.duracao_min), v_treino.fim);
  return v_treino;
end;
$$;

-- Sair no meio do registro. As fotos já enviadas o app apaga antes, pela API de Storage.
create function public.cancelar_treino(p_treino uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.treinos where id = p_treino and pessoa_id = auth.uid() and fim is null;
$$;

-- --------------------------------------------------------------- Votação

-- Encerra quando mais da metade do grupo, sem contar quem treinou, vota igual.
create function privado.ao_votar() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_contestacao public.contestacoes;
  v_treino public.treinos;
  v_eleitores int;
  v_vale int;
  v_nao_vale int;
begin
  select * into v_contestacao from public.contestacoes
  where id = new.contestacao_id and resultado is null
  for update;
  if not found then
    raise exception 'A votação já terminou.';
  end if;

  select * into v_treino from public.treinos where id = v_contestacao.treino_id;
  select count(*) into v_eleitores from public.membros
  where grupo_id = v_treino.grupo_id and pessoa_id <> v_treino.pessoa_id;
  select count(*) filter (where voto = 'vale'), count(*) filter (where voto = 'nao-vale')
  into v_vale, v_nao_vale
  from public.votos where contestacao_id = v_contestacao.id;

  if v_nao_vale * 2 > v_eleitores then
    update public.contestacoes set resultado = 'anulado' where id = v_contestacao.id;
    insert into public.pontos (grupo_id, pessoa_id, treino_id, valor, motivo, referente_a)
    select grupo_id, pessoa_id, treino_id, -sum(valor), 'Anulado em votação', referente_a
    from public.pontos where treino_id = v_treino.id
    group by grupo_id, pessoa_id, treino_id, referente_a;
  elsif v_vale * 2 > v_eleitores then
    update public.contestacoes set resultado = 'mantido' where id = v_contestacao.id;
  end if;
  return null;
end;
$$;

create trigger ao_votar after insert or update on public.votos
  for each row execute function privado.ao_votar();

-- --------------------------------------------------------------- Ranking

-- p_periodo: 'semana' (começa na segunda), 'mes' ou 'ano', no fuso de São Paulo.
create function public.ranking(p_periodo text)
returns table (pessoa_id uuid, posicao bigint, pontos bigint)
language sql stable security invoker set search_path = '' as $$
  with corte as (
    select date_trunc(
      case p_periodo when 'semana' then 'week' when 'mes' then 'month' when 'ano' then 'year' end,
      now() at time zone 'America/Sao_Paulo'
    ) at time zone 'America/Sao_Paulo' as desde
  )
  select m.pessoa_id,
         rank() over (order by coalesce(sum(p.valor), 0) desc),
         coalesce(sum(p.valor), 0)::bigint
  from public.membros m
  cross join corte
  left join public.pontos p
    on p.pessoa_id = m.pessoa_id and p.grupo_id = m.grupo_id and p.referente_a >= corte.desde
  group by m.pessoa_id
  order by 2, 1;
$$;

revoke all on function
  public.iniciar_treino(text), public.terminar_treino(uuid), public.cancelar_treino(uuid), public.ranking(text)
from public, anon, authenticated;
grant execute on function
  public.iniciar_treino(text), public.terminar_treino(uuid), public.cancelar_treino(uuid), public.ranking(text)
to authenticated;

-- ----------------------------------------------------------------- Fotos

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 1048576, array['image/webp', 'image/jpeg']);

create policy "fotos: membros leem" on storage.objects for select to authenticated
  using (
    bucket_id = 'fotos'
    and exists (
      select 1 from public.membros m
      where m.pessoa_id = (select auth.uid()) and m.grupo_id::text = split_part(name, '/', 1)
    )
  );
create policy "fotos: grava na propria pasta" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and privado.pode_gravar_foto(name));
create policy "fotos: troca a propria" on storage.objects for update to authenticated
  using (bucket_id = 'fotos' and privado.pode_gravar_foto(name))
  with check (bucket_id = 'fotos' and privado.pode_gravar_foto(name));
create policy "fotos: apaga a propria" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and privado.pode_gravar_foto(name));

-- -------------------------------------------------------- Dados iniciais

insert into public.atividades (id, nome, ordem) values
  ('academia', 'Academia', 1),
  ('corrida', 'Corrida', 2),
  ('taekwondo', 'Taekwondo', 3),
  ('natacao', 'Natação', 4),
  ('futebol', 'Futebol', 5);

-- Faixas provisórias, tiradas dos números do protótipo. Mude na tabela regras.
with grupo as (insert into public.grupos (nome) values ('GymRats') returning id)
insert into public.regras (grupo_id, minutos_minimos, pontos)
select grupo.id, faixa.minutos, faixa.pontos
from grupo, (values (30, 3), (45, 4), (60, 5), (75, 6), (90, 7)) as faixa (minutos, pontos);

commit;
