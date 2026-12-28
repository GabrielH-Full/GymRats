# TechSpec: medalhas no Perfil

Como implementar o [PRD](prd003.md). A ordem está nas [tasks](tasks003.md).

## Situação em 22 de dezembro de 2026

| Parte | Situação |
| --- | --- |
| Desenho | As 50 moedas prontas no Figma. Sem versão bloqueada e sem verso. |
| Banco | Treinos, pontos, votação e reações já guardam tudo de que as regras precisam, menos feriados e data de entrada no grupo |
| Perfil | `src/screens/Perfil/index.tsx`, sem nada de medalhas |
| Regras v2 | O arquivo existe, mas não foi confirmado se já rodou no Supabase. As medalhas dependem dele. |

## Decisões

| Decisão | Motivo |
| --- | --- |
| O banco calcula, em uma consulta (view) | O app lê só os 200 treinos mais recentes por vez, então contaria errado. |
| Nada é gravado quando a medalha sai | É o mesmo modelo de `pontos_semana` e `meta_semana`. Vale para treinos antigos e se corrige sozinho quando um treino é anulado. |
| Nome, texto e imagem ficam no app | São fixos e mudam junto com o desenho. O banco só devolve o código da medalha. |
| Uma imagem por moeda, cinza por CSS | Evita exportar e manter 100 arquivos. |
| Giro em CSS puro | O app não tem biblioteca de animação e não precisa de uma. |

## Banco

Arquivo novo: `supabase/migrations/20261223000000_medalhas.sql`, no padrão dos anteriores: dentro de `begin` e `commit`, com aviso em português se faltar o `_regras_v2.sql` ou se já tiver sido rodado.

### Tabela `feriados`

| Coluna | Tipo |
| --- | --- |
| `dia` | `date`, chave primária |
| `nome` | `text` |

- Leitura para quem está em algum grupo, como em `atividades`. Escrita só pelo painel.
- Datas fixas de cada ano: 01/01, 21/04, 01/05, 07/09, 12/10, 02/11, 15/11, 20/11 e 25/12.
- Sexta-feira Santa, que muda: 26/03/2027 e 14/04/2028.
- Carregue 25/12/2026 e os anos de 2027 e 2028 inteiros. Carnaval e Corpus Christi são ponto facultativo e ficam de fora.

### Coluna `membros.entrou_em`

“Bonde Completo” precisa saber quem já estava no grupo em cada semana:

```sql
alter table public.membros add column entrou_em timestamptz;
update public.membros m set entrou_em = u.created_at
from auth.users u where u.id = m.pessoa_id;
alter table public.membros
  alter column entrou_em set default now(),
  alter column entrou_em set not null;
```

A função que cria contas não muda, porque o valor padrão preenche a coluna.

### Consulta `medalhas`

Uma linha por medalha conquistada. Medalha sem linha está bloqueada.

| Coluna | Tipo | Exemplo |
| --- | --- | --- |
| `grupo_id` | `uuid` | |
| `pessoa_id` | `uuid` | |
| `medalha` | `text` | `saiu-do-sofa` |

Crie com `security_invoker = true`, para valer a permissão de quem consulta. Tire o acesso de `public` e `anon`, e dê `select` a `authenticated` e `service_role`.

Partes da consulta:

| Parte | O que traz | Medalhas |
| --- | --- | --- |
| `validos` | Treinos com `publicado_em`, `duracao_min >= minutos_bloco` e sem contestação `anulado`; mais modalidade, dia do fim e hora do início em São Paulo | Base das outras |
| `totais` | Contagem por pessoa, por modalidade e por hora; soma e máximo de minutos; esportes extras distintos | 01, 03 a 11, 21 a 28, 30 a 34, 44, 45 |
| `dias` | Dias distintos por pessoa, semana e mês | 02, 18, 19, 20, 46, 47, 49 |
| `semanas_modalidade` | Modalidades distintas por semana | 29 |
| `batidas` | Semanas com `meta_dias` ou mais | 12 a 17, 50 |
| `sequencias` | Maior número de semanas seguidas em `batidas` | 12 a 16 |
| `somas` | Pontos por semana, mês e ano, de `pontos_por_treino` com `conta` | 35 a 38 |
| `posicoes` | `rank()` de `somas` nos períodos encerrados, com pontos acima de 0 | 39 a 43 |
| `torcida` | Reações em treinos publicados de outras pessoas | 48 |

Cuidados:

- **Treino pendente:** a própria pessoa enxerga o treino que ainda não publicou. Sem o filtro de `publicado_em`, ela ganharia a medalha antes da hora.
- **Hora e dia:** o dia vem do `fim`, como nos pontos. Madrugador e Coruja usam o `inicio`.
- **`meta_semana` não serve para 12 a 16:** ela só mostra a sequência atual. O cálculo de blocos é o mesmo, mas aqui vale o maior bloco da história.
- **02, 12 a 17 e 50** usam `grupos.meta_dias`. Se a meta mudar no painel, essas medalhas são recalculadas, e o texto e a imagem “5 dias” da medalha 02 precisam mudar também.
- **17:** o número de semanas batidas com a segunda-feira no ano tem de ser igual ao total de segundas-feiras daquele ano, e a última semana já deve ter terminado.
- **40 e 41** podem usar `campeoes_semana`. Na 41, as três semanas precisam ser consecutivas no calendário.
- **42 e 43:** só períodos que começam em `2027-01-01` ou depois.
- **49:** a distância entre dois dias seguidos de treino é de 15 dias ou mais, o que dá 14 dias inteiros parados.
- **50:** compare as pessoas com `entrou_em` antes da segunda-feira (em São Paulo) com as que bateram a meta. A semana atual já pode contar, porque meta batida não se desfaz, salvo por anulação.

O grupo é pequeno, então calcular a cada leitura basta. Se ficar lento, veja primeiro o plano da consulta com `explain analyze`.

## Imagens

Exporte do Figma só a camada **“Insígnia · Moeda”** de cada medalha (160 × 152), sem o cartão escuro, o título e o critério.

- Quadro geral: nó `3:2`. Exemplo de moeda: nó `3:41`, da “Saiu do Sofá”.
- Formato SVG. A moeda de exemplo tem 14 KB; em PNG 3x teria 152 KB.
- Destino: `src/assets/medalhas/`, com o código no nome: `saiu-do-sofa.svg`.
- O código é o nome da medalha sem acento, em minúsculas e com hífen: `100-horas`, `ano-novo-shape-novo`.
- Use sempre em `<img>`. Colados direto na página, os SVGs podem repetir ids de degradê e trocar as cores entre si.
- Confira os brilhos no Safari do iPhone. Se algum falhar, exporte as moedas em WebP com 288 px de largura.

## App

| Arquivo | Mudança |
| --- | --- |
| `src/lib/medalhas.ts` | Novo. Lista das 50: `id`, `titulo`, `criterio`, `categoria` e `imagem`, na ordem do Figma |
| `src/state/banco.ts` | `lerMedalhas(pessoaId)`, que devolve os códigos conquistados |
| `src/state/useMedalhas.ts` | Novo. Carrega, guarda erro e recarrega |
| `src/components/Medalha.tsx` | Novo. Uma moeda, com frente, verso e giro |
| `src/screens/Perfil/Medalhas.tsx` | Novo. Título, contagem, grade e “Ver todas” |
| `src/screens/Perfil/index.tsx` | Mostra `<Medalhas>` entre o `Cartao` e o Histórico |
| `src/index.css` e `DesignSystem/DESIGN.md` | Medida nova `--spacing-120: 120px`, altura da medalha, e o giro de 400 ms |
| `scripts/testar-supabase.mjs` | Confere se a consulta `medalhas` responde |
| `README.md` | O terceiro arquivo SQL na lista do que rodar |

### Lista e leitura

As imagens entram de uma vez, sem 50 imports:

```ts
const imagens = import.meta.glob<string>('../assets/medalhas/*.svg', {
  eager: true,
  import: 'default',
  query: '?url',
})
```

`lerMedalhas` filtra por `pessoa_id` e devolve um `Set<string>`. `useMedalhas(pessoaId)` lê ao abrir o Perfil e de novo quando `treinos` ou `rankings` do `useDemo` mudarem. Assim o tempo real que já existe atualiza as medalhas, sem canal novo. Ignore a resposta que chegar depois de uma leitura mais nova.

| Situação | O que aparece |
| --- | --- |
| Carregando | “Carregando...” na seção. Nunca 50 medalhas cinzas, que pareceriam perda. |
| Erro na primeira leitura | “As medalhas não carregaram.” e o botão “Tentar de novo” |
| Erro ao recarregar | Mantém as que já estavam na tela |

### Componente `Medalha`

Recebe `medalha`, `conquistada`, `virada` e `onVirar`. Quem guarda qual está virada é a grade, com um único `id` ou `null`.

```tsx
<button
  type="button"
  aria-pressed={virada}
  aria-label={`${titulo}. ${criterio}. ${conquistada ? 'Conquistada' : 'Bloqueada'}.`}
  onClick={onVirar}
  className="h-120 w-full perspective-[600px]"
>
  <span
    aria-hidden
    className={`relative block size-full transition-transform duration-400 transform-3d ${virada ? 'rotate-y-180' : ''}`}
  >
    <span className="absolute inset-0 grid place-items-center backface-hidden">
      <img src={imagem} alt="" loading="lazy" className={`w-96 ${conquistada ? '' : 'opacity-50 grayscale'}`} />
      {/* bloqueada: ícone Lock do lucide-react em um círculo Paper White, no canto de baixo */}
    </span>
    <span className="absolute inset-0 flex rotate-y-180 flex-col items-center justify-center gap-4 rounded-images bg-cloud-card p-4 text-center text-caption backface-hidden">
      <span className="font-semibold">{titulo}</span>
      <span>{criterio}</span>
    </span>
  </span>
</button>
```

- **Cinza só na `<img>`:** `filter` e `opacity` no elemento que gira achatam o 3D, e o verso aparece espelhado.
- **Verso:** ocupa a célula toda, e não só o círculo, porque “Musculação, corrida e esporte extra na mesma semana” não cabe na moeda. Os textos são os critérios curtos do Figma.
- **Bloqueada virada:** o verso usa texto Body Gray sobre Paper White, para continuar com cara de bloqueada.
- **Animações reduzidas:** `src/index.css` já desliga todas as transições, então o verso aparece direto.
- **Tema:** as classes de giro, cinza e opacidade não dependem do tema padrão do Tailwind, que está desligado. Foram conferidas em uma compilação separada, com o tema zerado do mesmo jeito.

### Grade

- `grid grid-cols-3 gap-8`, dentro do `px-16` do Perfil. Em uma tela de 320 px, cada célula fica com cerca de 90 px, então a imagem precisa de `max-w-full`.
- Fechada: conquistadas primeiro, depois bloqueadas, as duas na ordem da lista, até 9.
- Aberta: um título por categoria e as medalhas na ordem da lista, conquistadas ou não.
- “Ver todas” e “Ver menos” usam `Botao variante="secundario"` e desviram a medalha aberta.

## Publicação

1. Confirme que o `_regras_v2.sql` já rodou, com `npm run supabase:testar`.
2. Rode o SQL das medalhas no Supabase.
3. Só depois envie o app para a `main`. Na ordem contrária, a seção mostra o aviso de erro até o SQL rodar.

Para desfazer, volte o app à versão anterior. A consulta e a tabela novas podem ficar no banco sem efeito.

## Testes do SQL

Teste em um Postgres local antes do Supabase, como no `_regras_v2.sql`. Cada medalha precisa de dois casos: um que passa e um que falha por pouco. Os limites que mais erram estão nas [tasks](tasks003.md).

Este documento foi escrito com base no código e no desenho. O SQL das medalhas ainda não foi escrito nem testado.
