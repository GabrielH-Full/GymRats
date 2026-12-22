# Tasks: parte visual do GymRats

São 18 tarefas em 6 etapas, na ordem de construção. Ao fim da etapa 4, o protótipo já pode ir para o grupo.

## Etapa 1: base

- [x] **T01. Criar o projeto** com React, TypeScript, Vite, Tailwind, React Router e lucide-react.

  Pronto quando: abre no celular sem erro no console.
- [x] **T02. Levar o design.md para o tema** do Tailwind: cores, fonte, medidas e movimento.

  Pronto quando: nenhuma tela usa cor, fonte ou medida fora do design.md e das adaptações do TechSpec.
- [x] **T03. Criar os dados de exemplo e o DemoContext.**

  Pronto quando: há 6 pessoas, 8 treinos, 3 rankings e 6 medalhas.
- [x] **T04. Criar Botao, Cartao, Janela e Aviso** com todos os estados.

  Pronto quando: a janela fecha pelo X, pelo toque fora e por Esc.
- [x] **T05. Criar a barra de baixo e as rotas.**

  Pronto quando: os cinco itens navegam e o ativo fica destacado.

## Etapa 2: entrada e Início

- [x] **T06. Fazer a tela de entrada, com usuário e senha.**

  Pronto quando: dá para chegar ao Início com qualquer texto.
- [x] **T07. Fazer o Início** com meta, posição, sequência e últimos treinos.

  Pronto quando: cada cartão leva à tela certa.

## Etapa 3: registro de treino

- [x] **T08. Fazer a escolha de atividade.**

  Pronto quando: “Continuar” só libera depois da escolha.
- [x] **T09. Fazer as fotos inicial e final** com imagem de exemplo.

  Pronto quando: dá para trocar a foto antes de seguir.
- [x] **T10. Fazer o treino em andamento** com cronômetro visual.

  Pronto quando: “Terminar” e sair pedem confirmação.
- [x] **T11. Fazer o resumo e a comemoração.**

  Pronto quando: “Publicar” leva ao Feed com o treino no topo.

## Etapa 4: Ranking, Feed e Perfil

- [x] **T12. Fazer o Ranking** com pódio, lista e três abas.

  Pronto quando: a aba troca a lista e a linha “você” se destaca.
- [x] **T13. Fazer o Feed** com os cartões de treino.

  Pronto quando: o toque na pessoa abre o perfil dela.
- [x] **T14. Fazer a contestação e a votação.**

  Pronto quando: o treino contestado aparece como “Em votação”.
- [x] **T15. Fazer o Perfil** com histórico e edição de nome e foto.

  Pronto quando: a mudança aparece na tela até recarregar.

## Etapa 5: interações da versão 2

- [x] **T16. Adicionar reações e comentários no Feed.**

  Pronto quando: reagir de novo desfaz a reação.
- [x] **T17. Adicionar medalhas no Perfil e desafio do mês no Início.**

  Pronto quando: a medalha bloqueada explica como conquistar.

## Etapa 6: revisão

- [ ] **T18. Revisar fidelidade ao design.md, estados vazios, acessibilidade e tamanhos de tela** e testar com 2 amigos.

  Pronto quando: os dois registram um treino sem ajuda, em 360 px e 390 px de largura.

## Pedido para colar no Bolt

Coloque o design.md e o techspec-visual.md na raiz do projeto antes de enviar. Este pedido cobre as etapas 1 e 2. Peça as outras uma de cada vez, depois de conferir a anterior.

```text
Crie um protótipo visual em português, feito primeiro para celular,
chamado GymRats: um desafio de treino entre amigos.

É SÓ a parte visual. Não crie banco de dados, login real, servidor,
envio de fotos nem cálculo de pontos. Use dados de exemplo fixos em
src/mocks, lidos pelas telas por um DemoContext. Ignore a "Etapa 2"
do techspec-visual.md: ela fica para depois.

Use React, TypeScript, Vite, Tailwind, React Router (HashRouter)
e lucide-react.

Visual: leia design.md e techspec-visual.md na raiz do projeto.
- design.md define cores, tipografia, espaços, cantos e sombras.
- Ele descreve um site. Para as telas do app, siga a seção
  "Adaptações para o celular" do techspec-visual.md.
- Siga também "Cuidados ao usar os tokens".
- Não crie hero com aparelhos, QR code, parceiros, prêmios nem rodapé.
- Não invente cores. Se faltar alguma definição, pergunte.

Faça agora:
1. Botao, Cartao, Janela e Aviso, com todos os estados.
2. Barra de baixo: Início, Ranking, Registrar (botão central), Feed
   e Perfil.
3. Tela de entrada com usuário e senha, sem cadastro: "Entrar" segue com qualquer
   texto.
4. Início: botão "Começar treino", meta "2 de 3 dias", posição
   "3º lugar, 26 pontos", sequência de semanas e últimos treinos.

Para Ranking, Registrar, Feed e Perfil, crie só a rota com o título.
Todo toque deve ter resposta visível.
```
