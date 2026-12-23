// Confere as credenciais e a configuração, sem gravar nada: npm run supabase:testar
const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: publica, SUPABASE_SECRET_KEY: secreta } = process.env

let falhou = false
function conferir(ok, nome, dica) {
  if (!ok) falhou = true
  console.log(ok ? `ok     ${nome}` : `FALHA  ${nome}\n       ${dica}`)
}
const pedir = (caminho, chave) =>
  fetch(new URL(caminho, url), { headers: { apikey: chave }, signal: AbortSignal.timeout(15000) })

conferir(/^https?:\/\/\S+$/.test(url ?? ''), 'URL preenchida', 'VITE_SUPABASE_URL no .env.local')
conferir(publica?.startsWith('sb_publishable_'), 'chave pública preenchida', 'VITE_SUPABASE_PUBLISHABLE_KEY no .env.local')
conferir(secreta?.startsWith('sb_secret_'), 'chave secreta preenchida', 'SUPABASE_SECRET_KEY no .env.admin.local')

if (!falhou) {
  try {
    const config = await pedir('/auth/v1/settings', publica)
    conferir(config.ok, 'chave pública aceita', `O Supabase respondeu ${config.status}. Confira a URL e a chave.`)
    if (config.ok) {
      conferir(
        (await config.json()).disable_signup === true,
        'cadastro público desligado',
        'No painel, em Authentication, desligue a opção que permite novos cadastros.',
      )
    }

    const regras = await pedir('/rest/v1/regras?select=pontos', secreta)
    const linhas = regras.ok ? await regras.json() : []
    conferir(linhas.length > 0, 'banco criado', `Resposta ${regras.status}. Rode supabase/migrations/20261222000000_inicial.sql no SQL Editor.`)

    const novas = await pedir('/rest/v1/regras?select=modalidade,pontos', secreta)
    const pontos = novas.ok ? Object.fromEntries((await novas.json()).map((r) => [r.modalidade, r.pontos])) : {}
    conferir(
      ['musculacao', 'corrida', 'extra'].every((m) => m in pontos),
      `regras novas (${Object.entries(pontos).map(([m, p]) => `${m} ${p}`).join(', ') || 'faltando'})`,
      'Rode supabase/migrations/20261222010000_regras_v2.sql no SQL Editor.',
    )

    const extra = await pedir('/rest/v1/atividades?select=id,ativa&id=eq.extra', secreta)
    conferir(
      extra.ok && (await extra.json()).length === 1,
      'esporte Extra criado',
      'Rode supabase/migrations/20261222020000_esporte_extra.sql no SQL Editor.',
    )

    const medalhas = await pedir('/rest/v1/medalhas?select=medalha&limit=1', secreta)
    const feriados = await pedir('/rest/v1/feriados?select=dia', secreta)
    conferir(
      medalhas.ok && feriados.ok && (await feriados.json()).length >= 21,
      'medalhas e feriados criados',
      'Rode supabase/migrations/20261223000000_medalhas.sql no SQL Editor.',
    )

    const semLogin = await pedir('/rest/v1/atividades?select=id', publica)
    conferir(
      [401, 403].includes(semLogin.status),
      'sem login não lê nada',
      `Resposta ${semLogin.status}; o esperado é 401. As permissões não estão como na migração.`,
    )

    const fotos = await pedir('/storage/v1/bucket/fotos', secreta)
    conferir(fotos.ok && (await fotos.json()).public === false, 'espaço de fotos privado', 'O bucket "fotos" falta ou está público.')
  } catch (erro) {
    conferir(false, 'conexão', `Não foi possível falar com ${url}: ${erro.cause?.message ?? erro.message}`)
  }
}
process.exitCode = falhou ? 1 : 0
