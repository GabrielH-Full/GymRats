# Tasks: regras de pontos, tempo e ranking

São 18 tarefas em 6 etapas, na ordem de construção. As regras estão no [PRD](prd002.md), e os detalhes no [TechSpec](techspec002.md).

## Etapa 1: banco

- [ ] **R01. Rodar o SQL novo** no SQL Editor, depois do arquivo inicial.

  Pronto quando: a tabela `regras` mostra musculacao 5, corrida 3 e extra 6.
- [ ] **R02. Conferir a configuração** com `npm run supabase:testar`.

  Pronto quando: todas as linhas começam com “ok”.
- [ ] **R03. Criar duas contas de teste** com `npm run contas`.

  Pronto quando: as duas aparecem em `perfis` e em `membros`.

## Etapa 2: login e dados

- [x] **R04. Ligar o login** na Entrada e proteger as rotas.

  Pronto quando: senha errada mostra aviso, e nenhuma tela abre sem entrar.
- [x] **R05. Ler os dados do banco no DemoContext**, com carregando e erro.

  Pronto quando: as telas mostram as contas de teste, e nenhuma quebra com o banco vazio.
- [x] **R06. Salvar nome e foto de perfil.**

  Pronto quando: a mudança continua depois de recarregar.

## Etapa 3: registro de treino

- [x] **R07. Trocar o cronômetro** para contar a partir do `inicio` do banco.

  Pronto quando: começa em 00:00:00 e segue certo depois de fechar e abrir o app.
- [ ] **R08. Ligar câmera, redução e envio das fotos.**

  Pronto quando: as duas fotos chegam ao espaço `fotos` com cerca de 200 KB.
- [x] **R09. Ligar iniciar, terminar, publicar e descartar.**

  Pronto quando: o treino só aparece para a outra conta depois de publicado.
- [x] **R10. Avisar sobre menos de 30 minutos**, antes de terminar e no resumo.

  Pronto quando: um treino de 0 ponto explica o motivo e não mostra a comemoração.
- [x] **R11. Parar em 2 horas e retomar o treino pendente** ao abrir o app.

  Pronto quando: um treino iniciado há 5 horas abre na foto final, com 2 horas.

## Etapa 4: Ranking e Início

- [x] **R12. Ligar o Ranking** aos três períodos.

  Pronto quando: as abas batem com as consultas do banco e a tela funciona com 1 ou 2 pessoas.
- [x] **R13. Mostrar o campeão da semana anterior.**

  Pronto quando: aparece na segunda-feira, e um empate mostra todos.
- [x] **R14. Ligar meta e sequência**, e esconder medalhas e desafio do mês.

  Pronto quando: não resta nenhum número de exemplo nas telas.

## Etapa 5: Feed e votação

- [x] **R15. Ligar o Feed**, com reações, comentários, “não contou” e apagar do Feed.

  Pronto quando: apagar tira o treino do Feed e não muda o Ranking.
- [x] **R16. Ligar contestação e votação**, com prazo e “Modalidade errada”.

  Pronto quando: a tela mostra quanto tempo falta e o resultado, e dá para contestar pelo Perfil.

## Etapa 6: tempo real e publicação

- [ ] **R17. Ligar o tempo real.**

  Pronto quando: com dois celulares abertos, publicar em um atualiza Feed e Ranking no outro sem recarregar.
- [ ] **R18. Publicar com as chaves públicas** e atualizar o README.

  Pronto quando: o site publicado aceita o login, e uma conta fora do grupo não vê nada.

## Testes manuais

Para não esperar o tempo real passar, mude o `inicio` do treino de teste no painel do Supabase.

| Teste | Esperado |
| --- | --- |
| 29 min de qualquer atividade | 0 ponto, com aviso |
| 59 min de academia | 5 pontos |
| 60 min de corrida | 6 pontos |
| 60 min de futebol | 12 pontos |
| 5 h de academia | Para em 2 h, 20 pontos |
| Academia e futebol de 60 min no mesmo dia | Só os 12 do futebol contam |
| Futebol anulado no mesmo dia | Passam a contar os 10 da academia |
| Votação sem maioria após 48 h | O treino vale |
