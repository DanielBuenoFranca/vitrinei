// @resumo: Edge function create-user (so Master): valida senha (politica unica) e role permitida, cria usuario no Auth com e-mail confirmado e must_reset_password, role em user_roles, profile ativo e PIN em user_activations; nao grava a senha no profile; chamada pelo CreateUserForm (AdminPanel) e UserForm.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

// Papéis que o Master pode atribuir. Mantenha em sincronia com src/features/auth/lib/roles.ts.
const ALLOWED_ROLES = ['client', 'provider', 'mixed', 'admin', 'master']

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Política única de senha. Mantenha em sincronia com src/features/auth/lib/password.ts.
function checkPasswordPolicy(password: unknown): string[] {
  const p = typeof password === 'string' ? password : ''
  const problems: string[] = []
  if (p.length < 8) problems.push('mínimo de 8 caracteres')
  if (!/[A-Z]/.test(p)) problems.push('uma letra maiúscula')
  if (!/[a-z]/.test(p)) problems.push('uma letra minúscula')
  if (!/[0-9]/.test(p)) problems.push('um número')
  if (!/[^A-Za-z0-9]/.test(p)) problems.push('um caractere especial')
  return problems
}

function respond(ok: boolean, payload: Record<string, unknown>, status = 200) {
  return new Response(
    JSON.stringify({ ok, ...payload }),
    { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return respond(false, { error: 'Não autorizado' }, 401)
    }

    const callerClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )
    const { data: { user: caller } } = await callerClient.auth.getUser()
    if (!caller) {
      return respond(false, { error: 'Não autorizado' }, 401)
    }

    const { data: callerRoles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', caller.id)
    const isMaster = callerRoles?.some(r => r.role === 'master')
    if (!isMaster) {
      return respond(false, { error: 'Apenas perfil Master pode criar usuários' }, 403)
    }

    let body: Record<string, unknown>
    try {
      body = await req.json()
    } catch {
      return respond(false, { error: 'Body JSON inválido' }, 400)
    }

    const { email, password, name, phone, role } = body as {
      email?: string; password?: string; name?: string; phone?: string; role?: string
    }

    if (!email || !password || !role) {
      return respond(false, { error: 'email, password e role são obrigatórios' }, 400)
    }

    if (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim())) {
      return respond(false, { error: 'E-mail inválido' }, 400)
    }

    if (typeof role !== 'string' || !ALLOWED_ROLES.includes(role)) {
      return respond(false, { error: 'Perfil (role) inválido' }, 400)
    }

    const passwordProblems = checkPasswordPolicy(password)
    if (passwordProblems.length > 0) {
      return respond(false, { error: `Senha fora da política: ${passwordProblems.join('; ')}` }, 400)
    }

    // Create user via admin API — auto-confirm email since master is creating.
    // must_reset_password: o primeiro acesso com a senha temporária exige trocar a senha (ForceResetGuard).
    const { data: newUser, error: createErr } = await supabase.auth.admin.createUser({
      email: email.trim(),
      password,
      email_confirm: true,
      user_metadata: { full_name: name || email.split('@')[0], must_reset_password: true },
    })

    if (createErr) {
      console.error('Create user error:', createErr)
      return respond(false, { error: createErr.message }, 400)
    }

    // Assign role and update profile
    if (newUser?.user) {
      const { error: roleErr } = await supabase.from('user_roles').insert({ user_id: newUser.user.id, role })
      if (roleErr) {
        console.error('Role insert error:', roleErr)
      }

      // Ensure profile exists (trigger should create it, but backfill just in case)
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', newUser.user.id)
        .maybeSingle()

      // Conta criada pelo Master nasce ativa (sem passar por lead/paywall). A senha temporária
      // nunca é gravada no perfil: quem a conhece é o Master, e o usuário a troca no primeiro acesso.
      if (!existingProfile) {
        await supabase.from('profiles').insert({
          user_id: newUser.user.id,
          display_name: name || email.split('@')[0],
          phone: phone || null,
          is_activated: true,
          status: 'active',
        })
      } else {
        // Update with provided info
        const updates: Record<string, string | boolean | null> = { is_activated: true, status: 'active' }
        if (name) updates.display_name = name
        if (phone) updates.phone = phone
        if (Object.keys(updates).length > 0) {
          await supabase.from('profiles').update(updates).eq('user_id', newUser.user.id)
        }
      }
      // Generate activation PIN if the user is not automatically confirmed
      // (Actually, create-user currently sets email_confirm: true on line 69)
      // The user wants Master to be able to manage these tokens.
      // If we want a PIN flow even when created by Master (for lead activation):
      const { data: pinData } = await supabase.rpc('generate_random_pin')
      const pin = pinData as string
      
      await supabase.from('user_activations').insert({
        user_id: newUser.user.id,
        email: email.trim(),
        code: pin
      })
    }

    return respond(true, { user_id: newUser?.user?.id })
  } catch (err) {
    console.error('Unexpected error:', err)
    return respond(false, { error: 'Erro interno do servidor' }, 500)
  }
})
