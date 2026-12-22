# TechSpec do GymRats

O projeto tem duas etapas. A etapa 1 é só visual e vai até a seção “Preparação para o back-end”. A etapa 2 liga o app ao Supabase e só começa depois que o grupo aprovar o protótipo.

O protótipo é um site em React que roda só no navegador, com dados de exemplo em arquivos locais. Na etapa 1, não há chamadas de rede, banco de dados nem variáveis de ambiente.

## Tecnologias

| Parte | Escolha | Motivo |
| --- | --- | --- |
| Base | React, TypeScript e Vite | Roda no Bolt e aceita back-end depois |
| Estilo | Tailwind CSS | Recebe os valores do design.md em um só lugar |
| Rotas | React Router | Cada tela tem link próprio e o botão voltar funciona |
| Ícones | lucide-react | Padrão, se o design.md não definir outro conjunto |
| Estado | useState e um Context | Basta para dados que somem ao recarregar |
| Animação | Transições de CSS | Evita mais uma biblioteca |

## Rotas

| Rota | Tela |
| --- | --- |
| /entrar | Entrada |
| / | Início |
| /registrar | Registro, com cinco passos na mesma rota |
| /ranking | Ranking |
| /feed | Feed |
| /treino/:id/votacao | Votação |
| /perfil/:id | Perfil |

Comentários, contestação, medalha e edição de perfil são janelas, sem rota própria.

Use o `HashRouter` desde o começo, com endereços como `/#/ranking`. O GitHub Pages só entrega arquivos prontos, e sem isso recarregar a página em `/ranking` daria erro 404.

## Pastas

```text
src/
  components/   peças reutilizáveis (Botao, Cartao, Janela, Aviso)
  screens/      uma pasta por tela
  mocks/        pessoas, treinos, ranking, medalhas
  state/        DemoContext: o que muda durante o uso
  types/        Pessoa, Treino, Atividade, Medalha
  assets/       fotos de exemplo e logo
```

## Visual

O arquivo `design.md` define toda a aparência do app: cores, tipografia, espaçamentos, cantos, sombras, ícones, imagens e movimento. Se este TechSpec e o `design.md` discordarem sobre aparência, vale o `design.md`.

As únicas exceções são as listadas em “Adaptações para o celular” e “Cuidados ao usar os tokens”.

- **Local:** o `design.md` fica na raiz do projeto.
- **Tema:** os valores do `design.md` viram variáveis no tema do Tailwind. As telas usam só essas variáveis.
- **Valor que faltar:** acrescente primeiro no `design.md` e só depois use na tela.
- **Telas de teste:** 360 px e 390 px de largura no celular, além do computador.

A tabela abaixo diz onde cada ícone é usado. Se o `design.md` definir outros ícones, troque os nomes por eles.

| Ícone (Lucide) | Onde |
| --- | --- |
| House, Trophy, Plus, Newspaper, User | Barra de baixo |
| Dumbbell, Footprints, Swords, Waves, Goal | Academia, corrida, taekwondo, natação, futebol |
| Camera, Play, Square | Foto, iniciar, terminar |
| Flame, Medal | Sequência e medalhas |
| Heart, MessageCircle, Flag | Reagir, comentar, contestar |

### Adaptações para o celular

O `design.md` descreve um site de apresentação, não telas de app. As escolhas abaixo são adaptações, feitas só com os tokens dele.

| Parte do app | Base no design.md | Adaptação |
| --- | --- | --- |
| Fundo e cartões | Paper White e Cloud Feature Card | Espaço interno de 24 px em vez de 32 px |
| Entrada e topo do Início | Hero Sky | Sem as imagens de iPhone e Apple Watch |
| Barra de baixo | Floating Capsule Navigation | A cápsula vai para o rodapé, com `--shadow-md-2` |
| Botão principal | Charcoal Download Pill | Altura mínima de 44 px |
| Botão secundário | Não existe | Cloud Card com texto Ink; Paper White quando estiver sobre um cartão |
| Título da tela e pontos | card-heading, 40 px | Os tamanhos de 64 px e 80 px não são usados |
| Título de seção | section-label, 24 px | Sem mudança |
| Texto | body, 24 px | 18 px no texto e 16 px no apoio |
| Espaço entre seções | 80 px | 48 px |
| Meta da semana | Inset Metric Visualization | Anel em Recovery Green |
| Cores das atividades | Cores de métricas | Academia em Metric Blue, extras em Coral Signal, só em ícones e anéis |
| Sequência e medalhas | Signal Gold e Sleep Lilac | Só em ícones |
| Erro e contestação | Não existe | Ícone em Coral Signal com texto Ink |
| Fotos dos treinos | Community Story Carousel Card | Proporção 4:5, cantos de 16 px |
| Movimento | Não existe | Transições de 200 ms |
| Computador | Página larga | App centralizado com até 480 px |

Hero com aparelhos, QR code, parceiros, prêmios e rodapé do `design.md` não são usados no app.

### Cuidados ao usar os tokens

- **Contraste:** Body Gray sobre Cloud Card fica perto de 4:1, abaixo do mínimo de 4,5:1 para texto pequeno. Nos cartões, use Ink em textos menores que 24 px.
- **Cores de métricas:** não servem para texto.
- **Fonte:** no CSS do `design.md`, a lista de fontes está entre aspas e o navegador a lê como um nome só. Use `-apple-system, BlinkMacSystemFont, Inter, "Segoe UI", sans-serif`, sem as aspas de fora.
- **Cantos:** `--radius-cards: 24-32px` e `--radius-images: 16-24px` não são CSS válido. Use 24 px nos cartões e 16 px nas imagens.
- **Espaços no Tailwind v4:** `--spacing-8: 8px` faz a classe `p-8` valer 8 px, e não os 32 px padrão.

## Componentes

| Componente | Estados |
| --- | --- |
| Botao | Normal, pressionado, desativado |
| BarraInferior | Item ativo e inativo |
| CartaoAtividade | Normal e selecionado |
| MolduraFoto | Vazia e com foto |
| Cronometro | Rodando e parado |
| AnelMeta | 0 a 3 dias e meta batida |
| Abas | Semana, mês e ano |
| LinhaRanking | Normal e “você” |
| CartaoTreino | Normal, reagido e em votação |
| Medalha | Conquistada e bloqueada |
| Janela | Aberta e fechada |
| Aviso | Sucesso e erro, some em 3 segundos |

## Dados de exemplo

Os números são fixos nos arquivos de mocks. Nenhuma tela soma pontos.

| Posição na semana | Pessoa | Pontos |
| --- | --- | --- |
| 1 | Bia | 42 |
| 2 | Caio | 34 |
| 3 | Gabriel (você) | 26 |
| 4 | Duda | 20 |
| 5 | Léo | 13 |
| 6 | Nina | 8 |

Mês e ano usam listas próprias, com outra ordem, para a troca de aba ficar visível.

## Comportamento simulado

- **Entrada:** aceita qualquer texto e não guarda a senha.
- **Foto:** o toque escolhe uma imagem de exemplo, sem abrir a câmera.
- **Cronômetro:** avança na tela a partir de 00:59:50, só para dar vida. O resumo mostra sempre 1h e 5 pontos.
- **Publicar:** coloca o treino no topo do feed, mas não muda ranking nem meta.
- **Reações, comentários e votos:** mudam na tela e voltam ao original ao recarregar.

## Acessibilidade

- Todo ícone sem texto tem um nome para leitor de tela.
- Cor nunca é o único sinal: item ativo e voto também mudam de ícone ou texto.
- Com “reduzir movimento” ligado no celular, as animações ficam desativadas.
- Janelas fecham com Esc e devolvem o foco ao botão que as abriu.

Toda área de toque tem pelo menos 44 × 44 px.

## Preparação para o back-end

As telas leem os dados só pelo DemoContext, nunca direto dos mocks. Quando o back-end chegar, troca-se o conteúdo do contexto e as telas continuam iguais.

## Etapa 2: Supabase e GitHub Pages

O GitHub Pages publica o site, e o Supabase cuida de login, banco de dados, fotos e pontos. Não é preciso servidor próprio, e o código pode ser feito na IDE ou no Bolt.

| O que o app precisa | Onde fica |
| --- | --- |
| Telas | GitHub Pages |
| Contas e login | Supabase Auth |
| Perfis, treinos, pontos, feed, reações e comentários | Banco do Supabase |
| Fotos dos treinos | Supabase Storage, em espaço privado |
| Cálculo dos pontos | Função no banco do Supabase |

### Login

Cada pessoa recebe uma conta pronta, com usuário e senha criados pelo administrador. Não há tela de cadastro. Depois de entrar, a pessoa troca a própria foto e o nome no Perfil.

As contas ficam no Supabase Auth, e não em uma tabela própria com senhas. Assim o Supabase protege as senhas, e a RLS sabe quem está usando o app.

- **Usuário:** o login por senha do Supabase pede e-mail ou telefone. A pessoa digita só `bia`, e o app completa para `bia@gymrats.local`, um endereço fictício que não recebe mensagens.
- **Criação das contas:** um script roda no computador do administrador e chama [`createUser`](https://supabase.com/docs/reference/javascript/auth-admin-createuser) com `email_confirm: true`. Ele usa a chave secreta, por isso nem a chave nem a lista de senhas vão para o repositório.
- **Perfil e grupo:** ao criar a conta, um [gatilho no banco](https://supabase.com/docs/guides/auth/managing-user-data) cria o perfil e coloca a pessoa no grupo.
- **Cadastro fechado:** a criação de contas pelo público fica desligada no Supabase.
- **Senhas:** uma diferente e aleatória para cada pessoa, que ela não use em outro lugar.
- **Senha esquecida:** não há recuperação por e-mail. O administrador define outra com o mesmo script.
- **Nome de usuário:** fica fixo. O nome que aparece no app é outro campo, e a pessoa muda quando quiser.

**Ponto de atenção:** as [regras do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) dizem que ele não deve ser usado para transações sensíveis, como envio de senhas. Aqui a senha vai direto para o Supabase, sem passar pelo GitHub, e as contas são fictícias, mas a regra não abre essa exceção. Para não depender dela, o mesmo site pode ser publicado em outra hospedagem de sites estáticos.

### Tabelas e permissões

Todas as tabelas têm Row Level Security (RLS) ativa. É ela que protege os dados, porque a chave usada no site fica visível para qualquer pessoa.

| Tabela | Quem lê | Quem grava |
| --- | --- | --- |
| perfis | Membros do mesmo grupo | A própria pessoa |
| grupos e membros | Membros do grupo | Administrador e o gatilho de criação de conta |
| atividades | Membros do grupo | Administrador |
| treinos | Membros do grupo | Funções de iniciar e terminar, só para a própria pessoa |
| pontos | Membros do grupo | Só a função de cálculo |
| reacoes e comentarios | Membros do grupo | A própria pessoa |
| contestacoes e votos | Membros do grupo | Membros, um voto por pessoa |
| regras | Membros do grupo | Administrador |

### Cálculo dos pontos

O site nunca envia pontos nem horários. Ele só avisa que o treino começou ou terminou.

1. “Iniciar” chama `iniciar_treino`, e o banco grava a hora dele.
2. “Concluir” chama `terminar_treino`, e o banco grava o fim.
3. A função confere se as duas fotos existem, calcula a duração e aplica a tabela `regras`.
4. O resultado vai para `pontos`, com o motivo de cada valor.
5. O ranking é uma consulta que soma `pontos` por semana, mês ou ano, no fuso America/Sao\_Paulo.

Se a votação anular um treino, a função grava um lançamento negativo. O histórico não é apagado.

### Fotos

- O botão de foto abre a câmera do celular.
- O app reduz a imagem para até 1080 px e cerca de 200 KB em WebP antes de enviar.
- O caminho é `grupo/pessoa/treino/inicio.webp` e `fim.webp`. A RLS só deixa gravar na própria pasta.
- A foto de perfil fica em `grupo/pessoa/perfil.webp`.
- O espaço é privado, e o feed usa links assinados que expiram.

O navegador não garante que a foto foi tirada na hora. A hora do servidor e a contestação do grupo cobrem esse ponto.

### Chaves

| Chave | Onde pode ficar |
| --- | --- |
| `sb_publishable_...` | No site, desde que a RLS esteja ativa |
| `sb_secret_...` | Nunca no site nem no repositório, porque ignora a RLS |

As chaves antigas `anon` e `service_role` [serão descontinuadas no início de 2027](https://supabase.com/docs/guides/getting-started/api-keys), então o projeto já começa com as novas.

### Limites do plano gratuito

| Recurso | Limite | No GymRats |
| --- | --- | --- |
| [Banco do Supabase](https://supabase.com/pricing) | 500 MB | Sobra, porque guarda só texto |
| Fotos no Supabase | 1 GB | Cerca de 490 MB no ano |
| Tráfego do Supabase | 5 GB por mês | Acompanhar, porque o feed carrega fotos |
| Pausa do Supabase | Após 1 semana com pouca atividade | Improvável com o grupo usando toda semana |
| [Repositório no GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) | Público no plano gratuito | O código fica visível; privado exige GitHub Pro |

A conta das fotos supõe 6 pessoas, 4 treinos por semana, 51 semanas e 2 fotos de 200 KB. Sem reduzir as imagens, o limite estouraria. O site publicado é [aberto na internet](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) mesmo com repositório privado, então fotos e nomes reais não entram no código.

### Publicação

1. Em `vite.config.ts`, definir `base` como `/nome-do-repositorio/`.
2. No GitHub, em Settings > Pages, escolher GitHub Actions como origem.
3. Criar `.github/workflows/deploy.yml` com o [modelo do Vite](https://vite.dev/guide/static-deploy), que publica a pasta `dist` a cada envio para `main`.
4. Informar a URL do Supabase e a chave `sb_publishable_...` como variáveis do build.

O protótipo da etapa 1 já pode ser publicado assim, sem o passo 4.

### Ordem da etapa 2

1. Criar tabelas, RLS e regras de pontos.
2. Criar as contas do grupo e ligar o login e a edição de perfil.
3. Ligar registro de treino, fotos e cálculo dos pontos.
4. Ligar ranking e feed.
5. Ligar reações, comentários e contestação.
6. Testar com duas contas: uma pessoa de fora do grupo não pode ver nada, e ninguém pode gravar pontos nem mudar o treino de outra pessoa.

Limites e regras dos serviços conferidos em 21 de dezembro de 2026.
