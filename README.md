# GymRats

Desafio de treino entre amigos: cada treino vale pontos pelo tempo e pela modalidade, com ranking da semana, do mês e do ano. As regras estão em `docs/docs002/prd002.md`.

```bash
npm install
npm run dev      # mostra também o endereço para abrir no celular, na mesma rede Wi-Fi
npm run build    # confere os tipos e gera a pasta dist
```

O app só abre com o Supabase configurado. `npm run dev` usa o mesmo banco do site publicado: um treino feito ali vale de verdade.

## Configurar o Supabase

1. Crie um projeto no Supabase.
2. No SQL Editor, rode inteiros e nesta ordem, uma vez cada, os arquivos de `supabase/migrations`:
   `20261222000000_inicial.sql` e depois `20261222010000_regras_v2.sql`.
3. Em Authentication, desligue o cadastro de novos usuários. Sem isso, qualquer pessoa cria conta e entra no grupo.
4. Copie `.env.example` para `.env.local` e `.env.admin.example` para `.env.admin.local`, e preencha com a URL e as chaves do projeto. Os dois arquivos `.local` ficam fora do git.
5. Confira tudo com `npm run supabase:testar`. Ele não grava nada.
6. Crie as contas: `npm run contas -- criar bia "Bia"`. A senha aparece uma vez só. Para trocar: `npm run contas -- senha bia`.

A chave `sb_secret_...` ignora todas as permissões: ela só pode ficar no `.env.admin.local`.

Pontos e limites mudam no painel, nas tabelas `regras` e `grupos`, e valem para os próximos treinos.

## Publicar

Cada envio para a `main` publica no GitHub Pages. Antes do primeiro, em Settings > Secrets and variables > Actions > Variables, crie `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` com os valores do `.env.local`. Sem elas o build falha e o site anterior continua no ar.

## Código

- `src/state/DemoContext.tsx`: dados, ações e tempo real. As telas só leem por aqui.
- `src/state/banco.ts`: consultas e tradução das linhas do banco.
- `src/index.css`: cores e medidas de `DesignSystem/DESIGN.md`. O tema padrão do Tailwind está desligado, então `p-8` vale 8px e uma classe fora do design não faz nada.
