# TechSpec: regras de pontos, tempo e ranking do GymRats

Como implementar o [PRD](prd002.md). Este documento substitui, em `docs001/techspec001.md`, as partes “Comportamento simulado”, “Cálculo dos pontos” e o passo 1 de “Publicação”. O resto continua valendo.

## Situação em 22 de dezembro de 2026

| Parte | Situação |
| --- | --- |
| Tabelas, permissões e fotos | Em `20261222000000_inicial.sql` |
| Regras novas e tempo real | Em `20261222010000_regras_v2.sql`, a rodar |
| Contas | Script pronto: `npm run contas` |
| Cliente do Supabase | `src/lib/supabase.ts` existe, mas nenhuma tela usa |
| Telas | Prontas, com dados de exemplo |

## Rodar o SQL

1. No SQL Editor do Supabase, confirme que o arquivo inicial já foi rodado. Se não foi, rode-o primeiro.
2. Cole `supabase/migrations/20261222010000_regras_v2.sql` inteiro e rode uma vez.
3. Rode `npm run supabase:testar`.

O arquivo é tudo ou nada: se falhar, o banco fica como estava. Se for rodado de novo, ele avisa e não muda nada. Contas, treinos, pontos e fotos são mantidos. Só as faixas provisórias da tabela `regras` são trocadas.

## O que muda no banco

| Onde | Mudança |
| --- | --- |
| `grupos` | `minutos_bloco` (30), `minutos_maximo` (120) e `meta_dias` (3) |
| `atividades` | `modalidade`: `musculacao`, `corrida` ou `extra` |
| `regras` | Pontos por modalidade, em vez de por faixa de minutos |
| `treinos` | `pontos_calculados`, `encerrado_no_limite`, `publicado_em` e `removido_do_feed_em` |
| `contestacoes` | `encerra_em`, 48 horas depois de criada |

Pontos e limites mudam direto no painel, nas tabelas `regras` e `grupos`. A mudança vale para os próximos treinos.

### Estados do treino

| Estado | Como reconhecer | Quem vê |
| --- | --- | --- |
| Em andamento | `fim` vazio | A própria pessoa |
| Terminado, sem publicar | `fim` preenchido, `publicado_em` vazio | A própria pessoa |
| No Feed | `publicado_em` preenchido, `removido_do_feed_em` vazio | O grupo |
| Fora do Feed | `removido_do_feed_em` preenchido | O grupo, só no Perfil |

### Funções

Chamadas com `supabase.rpc(nome, parametros)`. As mensagens de erro já vêm em português e podem ir direto para o `Aviso`.

| Função | Parâmetro | Resultado |
| --- | --- | --- |
| `iniciar_treino` | `p_atividade` | Treino, com `id` e `inicio` |
| `terminar_treino` | `p_treino` | Treino, com `duracao_min` e `pontos_calculados` |
| `publicar_treino` | `p_treino` | Treino publicado |
| `cancelar_treino` | `p_treino` | Nada |
| `remover_do_feed` | `p_treino` | Nada |
| `ranking` | `p_periodo`: `semana`, `mes` ou `ano` | `pessoa_id`, `posicao` e `pontos` |

Chamar `terminar_treino` duas vezes devolve o mesmo resultado, então o app pode tentar de novo se a internet cair.

### Pontos por período

O pedido era ter três tabelas que zeram. O SQL usa três **consultas** com o mesmo efeito: `pontos_semana`, `pontos_mes` e `pontos_ano`. Elas são lidas como tabelas, e o `ranking` usa as três.

- Cada ganho fica guardado uma vez em `pontos`, e a consulta soma só o período atual.
- Nada precisa rodar à meia-noite para zerar.
- Um treino anulado depois da virada desconta do período certo.

| Consulta de apoio | Para quê |
| --- | --- |
| `pontos_por_treino` | Pontos de cada treino. `conta` diz se foi o melhor do dia. |
| `campeoes_semana` | Vencedores das semanas encerradas |
| `meta_semana` | `dias_feitos`, `meta_dias` e `semanas_seguidas` |

### Limite de 2 horas

O banco não tem um relógio rodando. Quando `terminar_treino` é chamada, o fim é o menor valor entre a hora atual e `inicio` mais 2 horas. O app chama a função ao chegar em 2 horas ou, se estava fechado, ao ser reaberto. O resultado é o mesmo nos dois casos.

### Prazo da votação

A votação está aberta quando `resultado` está vazio e `encerra_em` está no futuro. Se o prazo passou e `resultado` continua vazio, o treino vale, e o banco recusa novos votos.

## O que muda no app

| Arquivo | Mudança |
| --- | --- |
| `src/types/index.ts` | `Treino` ganha início, fim, estado e `conta`. `quando` e `duracao` viram textos montados na tela. |
| `src/state/DemoContext.tsx` | Sessão, leitura do banco, ações e tempo real. `euId` passa a ser o id de quem entrou. |
| `src/rotas.tsx` | Sem sessão, manda para `/entrar` |
| `src/main.tsx` | Sem rota: Início para quem tem sessão, Entrada para quem não tem |
| `src/screens/Entrada` | `signInWithPassword` com `usuario@gymrats.local` |
| `src/screens/Registro` | Fluxo da próxima seção, retomada e avisos |
| `src/components/Cronometro.tsx` | Recebe `inicio` e calcula o tempo, em vez de somar segundos |
| `src/components/MolduraFoto.tsx` | Abre a câmera e reduz a imagem |
| `src/screens/Registro/Comemoracao.tsx` | Só aparece com pontos acima de 0 |
| `src/screens/Feed` e `CartaoTreino.tsx` | Filtro, “não contou”, apagar e estado da votação |
| `src/screens/Feed/Contestar.tsx` | Motivo “Modalidade errada” |
| `src/screens/Votacao` | Prazo e resultado |
| `src/screens/Ranking` | Menos de 3 pessoas e campeão da semana |
| `src/screens/Inicio` e `Perfil` | Meta, sequência e histórico reais; sem medalhas e desafio |
| `.github/workflows/deploy.yml` | URL e chave pública no build |

As telas que leem dados precisam de um estado de carregando e de um aviso de erro. Hoje não têm, porque os dados são locais.

### Fluxo do registro

1. A pessoa escolhe a atividade e tira a foto inicial, que fica só no celular.
2. “Iniciar” chama `iniciar_treino` e depois envia a foto. A ordem importa, porque o caminho usa o `id` do treino.
3. O cronômetro mostra `agora - inicio`, até 02:00:00.
4. “Terminar” pede confirmação, com o aviso se faltar tempo para 30 minutos, e chama `terminar_treino`.
5. A pessoa tira a foto final, que é enviada na hora.
6. O resumo mostra `duracao_min` e `pontos_calculados`.
7. “Publicar” chama `publicar_treino`.

Se o envio da foto inicial falhar, o treino continua, e o app tenta de novo antes de publicar.

**Retomada:** ao abrir o app, busque o treino da pessoa com `publicado_em` vazio.

- Sem `fim` e com menos de 2 horas: volta ao cronômetro.
- Sem `fim` e com 2 horas ou mais: chama `terminar_treino` e vai para a foto final, com a mensagem de que o tempo parou.
- Com `fim`: vai para a foto final ou para o resumo.

**Sair:** com o treino em andamento, a pessoa pode voltar depois ou descartar. O texto atual, “Se sair agora, este treino some”, deixa de ser verdade. Para descartar, apague as fotos no Storage e depois chame `cancelar_treino`.

### Fotos

- Use `<input type="file" accept="image/*" capture="environment">`.
- Reduza para até 1080 px e cerca de 200 KB em WebP, ou JPEG se o navegador não gerar WebP. O banco aceita até 1 MB.
- Caminho no espaço `fotos`: `grupo/pessoa/treino/inicio.webp` e `fim.webp`.
- Para mostrar, use links assinados.

### Tempo real

Um canal só, aberto depois do login e fechado ao sair:

```ts
const canal = supabase
  .channel('grupo')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'treinos' }, atualizarTreino)
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'pontos' }, atualizarPontos)
  // reacoes, comentarios, contestacoes, votos e perfis seguem o mesmo formato
  .subscribe()
```

| Tabela | O que fazer |
| --- | --- |
| `treinos` | Com `publicado_em`, pôr no Feed. Com `removido_do_feed_em`, tirar do Feed. |
| `pontos` | Buscar de novo `ranking`, `pontos_por_treino` e `meta_semana` |
| `reacoes`, `comentarios` | Atualizar o treino. Ao apagar, só chegam as chaves da linha. |
| `contestacoes`, `votos` | Atualizar a votação |
| `perfis` | Atualizar nome e foto |

- As consultas de pontos não avisam mudanças. Quem avisa é a tabela `pontos`.
- Recarregue tudo quando o app voltar para a frente ou a conexão voltar.
- À meia-noite, recarregue o Ranking e a meta, porque na virada nenhum aviso chega.

### Publicação

Em Settings > Secrets and variables > Actions > Variables, crie as duas variáveis e passe-as ao build:

```yaml
- run: npm run build
  env:
    VITE_SUPABASE_URL: ${{ vars.VITE_SUPABASE_URL }}
    VITE_SUPABASE_PUBLISHABLE_KEY: ${{ vars.VITE_SUPABASE_PUBLISHABLE_KEY }}
```

Sem elas, `src/lib/supabase.ts` gera um erro e o site publicado não abre. A chave `sb_secret_...` nunca entra aqui. O `base: './'` do Vite já serve para o GitHub Pages.

## Testes do SQL

O arquivo foi testado em um Postgres 16 local, com uma imitação das partes de login e fotos do Supabase. Passaram os testes de pontuação, limite de 2 horas, melhor do dia, viradas, meta, sequência, votação, permissões e atualização de um banco com treinos antigos.

Ainda não foi testado no Supabase real. O recebimento em tempo real, o envio de fotos e o app também não foram.
