# Tasks: medalhas no Perfil

São 13 tarefas em 5 etapas, na ordem de construção. As regras estão no [PRD](prd003.md), e os detalhes no [TechSpec](techspec003.md).

## Etapa 1: banco

- [x] **M01. Confirmar as regras v2** com `npm run supabase:testar`.

  Pronto quando: a linha “regras novas” começa com “ok”. Se falhar, rode antes o `20261222010000_regras_v2.sql`.
- [x] **M02. Criar a tabela `feriados` e a coluna `membros.entrou_em`** em `supabase/migrations/20261223000000_medalhas.sql`.

  Pronto quando: `feriados` tem 21 linhas (1 de 2026, 10 de 2027 e 10 de 2028), e todo membro tem data de entrada.
- [x] **M03. Escrever a consulta `medalhas`** com as 50 regras e as permissões, no mesmo arquivo.

  Pronto quando: cada código devolvido existe na lista do PRD, e quem não entrou no app não lê nada.
- [x] **M04. Testar o SQL em um Postgres local** com a tabela de testes abaixo.

  Pronto quando: todos os casos passam, e rodar o arquivo de novo avisa e não muda nada.
- [ ] **M05. Rodar o SQL no Supabase** e incluir a conferência em `scripts/testar-supabase.mjs`.

  Pronto quando: `npm run supabase:testar` mostra “ok” para as medalhas.

## Etapa 2: imagens e lista

- [x] **M06. Exportar as 50 moedas do Figma** em SVG, só a camada “Insígnia · Moeda”.

  Pronto quando: `src/assets/medalhas/` tem 50 arquivos, cada um com o código da medalha certa no nome.
- [x] **M07. Criar `src/lib/medalhas.ts`** com título, critério, categoria e imagem.

  Pronto quando: a lista tem 50 itens na ordem do Figma, nenhum sem imagem, e os códigos são iguais aos do SQL.

## Etapa 3: medalha que vira

- [ ] **M08. Criar o componente `Medalha`** com frente, verso, giro, cinza e cadeado.

  Pronto quando: a moeda gira nos dois sentidos sem texto espelhado, no Chrome do Android e no Safari do iPhone.
- [x] **M09. Registrar a medida e o tempo novos** em `src/index.css` e `DesignSystem/DESIGN.md`.

  Pronto quando: `h-120` vale 120 px e os dois arquivos dizem o mesmo.

## Etapa 4: Perfil

- [ ] **M10. Ler as medalhas** com `lerMedalhas` e `useMedalhas`.

  Pronto quando: publicar um treino em um celular muda a medalha no outro, com o Perfil aberto e sem recarregar.
- [x] **M11. Montar a seção no Perfil** com contagem, 9 medalhas, “Ver todas” e categorias.

  Pronto quando: funciona no próprio perfil e no de um amigo, e só uma medalha fica virada por vez.
- [x] **M12. Tratar carregando e erro.**

  Pronto quando: sem a consulta no banco, a seção avisa e deixa tentar de novo, e o resto do Perfil continua funcionando.

## Etapa 5: publicação

- [ ] **M13. Atualizar o README, rodar `npm run build` e publicar**, depois de M05.

  Pronto quando: o site publicado mostra as medalhas certas para duas contas diferentes.

## Testes do SQL

| Teste | Esperado |
| --- | --- |
| Treino de 29 min / 30 min | Nada / “Saiu do Sofá” |
| Treino terminado e ainda não publicado | Nada |
| Único treino anulado em votação | Todas as medalhas dele somem |
| Treino apagado do Feed | A medalha continua |
| Dois treinos válidos no mesmo dia | Contam 2 no total e 1 dia na semana |
| 9 treinos / 10 treinos | Sem “Aquecendo” / com “Aquecendo” |
| Domingo, segunda e terça | Não é “Primeira Meta”: são duas semanas |
| 4 semanas batidas, depois uma falha | “Mês Fechado” continua |
| Início às 6h59 / às 7h00, no 5º treino | Com “Madrugador” / sem |
| Início às 20h59 / às 21h00, no 5º treino | Sem “Coruja” / com “Coruja” |
| 13 dias inteiros parado / 14 dias inteiros | Sem “Voltei” / com “Voltei” |
| Semana ainda aberta, em 1º | Sem “Campeão da Semana” |
| Dois empatados em 1º na semana encerrada | Os dois ganham |
| Semana encerrada com 0 ponto | Sem “Pódio” |
| Em 1º em dezembro de 2026 | Sem “Rei do Mês” nem “Campeão do Ano” |
| Reação no próprio treino | Não conta para “Torcedor” |
| Todos batem a meta, e alguém entra na semana seguinte | “Bonde Completo” continua |

## Testes manuais no celular

| Teste | Esperado |
| --- | --- |
| Tocar em uma medalha e depois em outra | A primeira desvira, a segunda vira |
| Tocar em uma bloqueada | Vira, mostra título e critério, e continua cinza |
| Virar “Triatleta GymRats” em tela de 320 px | O texto cabe inteiro no verso |
| Ativar “reduzir movimento” no celular | O verso aparece sem giro |
| Usar o leitor de tela | Lê título, critério e “Conquistada” ou “Bloqueada” |
