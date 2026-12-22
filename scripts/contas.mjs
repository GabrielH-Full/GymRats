// Contas do grupo. Uso, só no computador do administrador:
//   npm run contas -- criar bia "Bia"
//   npm run contas -- senha bia
import { randomBytes } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

const [acao, usuario, nome] = process.argv.slice(2)
const { VITE_SUPABASE_URL: url, SUPABASE_SECRET_KEY: chave } = process.env

function parar(mensagem) {
  console.error(mensagem)
  process.exit(1)
}

if (!['criar', 'senha'].includes(acao) || !usuario) {
  parar('Uso: npm run contas -- criar <usuario> "<Nome>"\n     npm run contas -- senha <usuario>')
}
if (!/^[a-z0-9_]{2,20}$/.test(usuario)) parar('Usuário: de 2 a 20 letras minúsculas sem acento, números ou _.')
if (!url) parar('Preencha VITE_SUPABASE_URL no .env.local')
if (!chave?.startsWith('sb_secret_')) parar('Preencha SUPABASE_SECRET_KEY (sb_secret_...) no .env.admin.local')

const { auth } = createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } })
const email = `${usuario}@gymrats.local`
const password = randomBytes(12).toString('base64url')

if (acao === 'criar') {
  const { error } = await auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { nome: nome ?? usuario },
  })
  if (error) parar(`Não deu para criar: ${error.message}`)
} else {
  const { data, error } = await auth.admin.listUsers({ perPage: 1000 })
  if (error) parar(`Não deu para buscar a conta: ${error.message}`)
  const conta = data.users.find((u) => u.email === email)
  if (!conta) parar(`Não existe conta para "${usuario}".`)
  const { error: erroSenha } = await auth.admin.updateUserById(conta.id, { password })
  if (erroSenha) parar(`Não deu para trocar a senha: ${erroSenha.message}`)
}

console.log(`Usuário: ${usuario}\nSenha:   ${password}\nAnote agora: ela não aparece de novo.`)
