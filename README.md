# GymRats

Protótipo clicável do desafio de treino entre amigos (etapa 1: só visual). Os dados são de exemplo e tudo volta ao original ao recarregar.

```bash
npm install
npm run dev      # mostra também o endereço para abrir no celular, na mesma rede Wi-Fi
npm run build    # confere os tipos e gera a pasta dist
```

- O link sem rota abre na Entrada. Qualquer usuário e senha servem.
- Estados vazios: `/#/feed?vazio` e `/#/perfil/gabriel?vazio`.
- As telas leem os dados só por `src/state/DemoContext.tsx`.
- As cores e medidas ficam em `src/index.css`, copiadas de `DesignSystem/DESIGN.md`. O tema padrão do Tailwind está desligado, então `p-8` vale 8px e uma classe fora do design não faz nada.

## Supabase (etapa 2)

O banco, as permissões e os scripts estão prontos, mas as telas ainda usam os dados de exemplo.

1. Crie um projeto no Supabase.
2. No SQL Editor, cole e rode `supabase/migrations/20261222000000_inicial.sql` inteiro, uma vez só.
3. Em Authentication, desligue o cadastro de novos usuários. Sem isso, qualquer pessoa cria conta e entra no grupo.
4. Copie `.env.example` para `.env.local` e `.env.admin.example` para `.env.admin.local`, e preencha com a URL e as chaves do projeto. Os dois arquivos `.local` ficam fora do git.
5. Confira tudo com `npm run supabase:testar`. Ele não grava nada.
6. Crie as contas: `npm run contas -- criar bia "Bia"`. A senha aparece uma vez só. Para trocar: `npm run contas -- senha bia`.

A chave `sb_secret_...` ignora todas as permissões: ela só pode ficar no `.env.admin.local`.
