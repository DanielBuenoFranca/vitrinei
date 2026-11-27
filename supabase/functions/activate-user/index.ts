// @resumo: Edge function activate-user (so Master/Admin): converte lead em usuario ativo com assinatura, role, wallets, debito, referrals e provider; chamada pelo AdminPanel.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return json({ error: 'Não autorizado' }, 401)

    const callerClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )
    const { data: { user: caller } } = await callerClient.auth.getUser()
    if (!caller) return json({ error: 'Não autorizado' }, 401)

    const { data: callerRoles } = await supabase.from('user_roles').select('role').eq('user_id', caller.id)
    if (!callerRoles?.some(r => r.role === 'master' || r.role === 'admin')) {
      return json({ error: 'Apenas perfil Master/Admin' }, 403)
    }

    let body: any = {}
    try { body = await req.json() } catch { return json({ error: 'JSON inválido' }, 400) }

    const { user_id, enable_selling } = body
    if (!user_id || typeof user_id !== 'string') return json({ error: 'user_id é obrigatório' }, 400)
    if (!UUID_RE.test(user_id)) {
      return json({ error: 'Este registro é um Lead importado sem conta. Use "Editar" para criar a conta com e-mail/senha.' }, 400)
    }

    const summary: string[] = []

    // 0) Bloqueio: usuário já ATIVO (assinatura ativa) não pode ser reativado
    const { data: activeSub } = await supabase
      .from('subscriptions').select('id, plan, status').eq('user_id', user_id).eq('status', 'active').maybeSingle()
    if (activeSub && !enable_selling) {
      return json({
        error: 'Usuário já está ATIVO (assinatura ativa). Para reativar, primeiro cancele a assinatura para que ele volte a ser um Lead.',
      }, 409)
    }

    // 1) Confirma e-mail + força reset de senha no próximo login + marca jornada Lead
    const { data: existingUser } = await supabase.auth.admin.getUserById(user_id)
    const prevMeta = existingUser?.user?.user_metadata || {}
    const { data: updatedUser, error: updateErr } = await supabase.auth.admin.updateUserById(user_id, {
      email_confirm: true,
      user_metadata: {
        ...prevMeta,
        must_reset_password: true,
        lead_journey_started: true,
        lead_journey_started_at: new Date().toISOString(),
      },
    })
    if (updateErr) return json({ error: updateErr.message }, 400)
    summary.push('✓ E-mail confirmado / conta ativada')
    summary.push('🔐 Reset de senha obrigatório no próximo login')
    summary.push('🚀 Jornada de Lead iniciada (tarja de conversão + abordagem IA ativada)')

    const meta = updatedUser?.user?.user_metadata || {}
    const userEmail = updatedUser?.user?.email || ''
    // Padrão para leads importados: Perfil=Misto (consumidor + prestador) + Papel=Comum (sem admin/master)
    const selectedProfile = meta.selected_profile || 'mixed'

    // 2) Plano (selecionado ou padrão = mediano)
    let selectedPlan: string = meta.selected_plan || ''
    let planPrice = 100
    let planName = 'Prata'
    let allPlans: any[] = [
      { id: 'bronze', name: 'Bronze', price: 50 },
      { id: 'prata',  name: 'Prata',  price: 100 },
      { id: 'ouro',   name: 'Ouro',   price: 200 },
    ]
    try {
      const { data: settingsData } = await supabase
        .from('site_settings').select('value').eq('key', 'subscription_plans').maybeSingle()
      const v: any = settingsData?.value
      const arr = Array.isArray(v) ? v : (Array.isArray(v?.plans) ? v.plans : null)
      if (arr && arr.length) allPlans = arr.filter((p: any) => p.active !== false)
    } catch { /* defaults */ }

    if (!selectedPlan) {
      const sorted = [...allPlans].sort((a, b) => Number(a.price) - Number(b.price))
      const mid = sorted[Math.floor(sorted.length / 2)] || sorted[0]
      selectedPlan = mid.id
      planPrice = Number(mid.price) || 100
      planName = mid.name || selectedPlan
      summary.push(`✓ Plano padrão (médio) atribuído: ${planName} (R$ ${planPrice.toFixed(2)})`)
    } else {
      const matched = allPlans.find((p: any) => p.id === selectedPlan)
      if (matched) { planPrice = Number(matched.price) || 100; planName = matched.name || selectedPlan }
      summary.push(`✓ Plano selecionado: ${planName} (R$ ${planPrice.toFixed(2)})`)
    }

    // 3) Garante role
    const { data: existingRoles } = await supabase.from('user_roles').select('id, role').eq('user_id', user_id)
    if (!existingRoles?.length) {
      await supabase.from('user_roles').insert({ user_id, role: selectedProfile })
      summary.push(`✓ Papel atribuído: ${selectedProfile}`)
    }

    // 4) Assinatura PENDENTE (Lead) — só vira active após pagamento (enable_selling)
    const subStatus = enable_selling ? 'active' : 'pending'
    const { data: existingSub } = await supabase
      .from('subscriptions').select('id, plan, status').eq('user_id', user_id).maybeSingle()
    if (!existingSub) {
      await supabase.from('subscriptions').insert({ user_id, plan: selectedPlan, price: planPrice, status: subStatus })
      summary.push(`✓ Assinatura criada (status: ${subStatus === 'active' ? 'ativa' : 'pendente — aguardando pagamento'})`)
    } else {
      const updates: any = {}
      if (existingSub.plan !== selectedPlan) { updates.plan = selectedPlan; updates.price = planPrice }
      if (existingSub.status !== subStatus && subStatus === 'active') updates.status = 'active'
      if (Object.keys(updates).length) {
        await supabase.from('subscriptions').update(updates).eq('id', existingSub.id)
        summary.push('✓ Assinatura atualizada')
      } else {
        summary.push('• Assinatura já existente — mantida')
      }
    }

    // 5) Régua de Leads — referral pending
    try {
      const { data: existingRef } = await supabase
        .from('referrals').select('id').eq('referred_id', user_id).maybeSingle()
      if (!existingRef) {
        await supabase.from('referrals').insert({
          referrer_id: caller.id,
          referred_id: user_id,
          referred_name: meta.full_name || userEmail.split('@')[0],
          referred_email: userEmail || null,
          referral_code: `ACT-${user_id.slice(0, 8)}`,
          referred_role: selectedProfile,
          status: 'pending',
          source: 'import',
        })
        summary.push('✓ Inserido na régua de ativação de Leads')
      } else {
        summary.push('• Já estava na régua de Leads')
      }
    } catch (e: any) {
      summary.push('⚠ Régua de Leads: ' + (e?.message || 'erro'))
    }

    // 6) Débito + provisionamento somente se enable_selling (pagamento confirmado)
    if (enable_selling) {
      const { data: walletData } = await supabase.from('wallets').select('id, balance').eq('user_id', user_id).maybeSingle()
      if (walletData) {
        const { data: existingDebit } = await supabase
          .from('wallet_transactions').select('id').eq('user_id', user_id).eq('type', 'subscription_debit').maybeSingle()
        if (!existingDebit) {
          await supabase.from('wallets').update({ balance: Number(walletData.balance || 0) - planPrice }).eq('id', walletData.id)
          await supabase.from('wallet_transactions').insert({
            user_id, wallet_id: walletData.id,
            amount: -planPrice, type: 'subscription_debit',
            description: `[Assinatura] Adesão ao Plano ${planName} (R$ ${planPrice.toFixed(2)})`,
          })
          summary.push(`✓ Débito de assinatura aplicado: -R$ ${planPrice.toFixed(2)}`)
        } else {
          summary.push('• Débito de assinatura já registrado')
        }
      }

      if (selectedProfile === 'provider' || selectedProfile === 'mixed') {
        const { data: profile } = await supabase
          .from('profiles').select('display_name, phone, cpf_cnpj').eq('user_id', user_id).maybeSingle()
        const providerName = profile?.display_name || meta.full_name || userEmail.split('@')[0]
        const { data: existingProv } = await supabase
          .from('providers').select('id').eq('user_id', user_id).maybeSingle()
        if (!existingProv) {
          await supabase.from('providers').insert({
            name: providerName, segment: ['Geral'], type: 'mei',
            email: userEmail, phone: profile?.phone || '',
            cpf_cnpj: profile?.cpf_cnpj || null,
            user_id, active: true, storefront_config: {},
          })
          summary.push('✓ Vitrine de prestador provisionada')
        } else {
          summary.push('• Vitrine de prestador já existente')
        }
        await supabase.from('profiles').update({
          is_provider: true, is_customer: selectedProfile === 'mixed',
        }).eq('user_id', user_id)
      } else {
        await supabase.from('profiles').update({ is_customer: true }).eq('user_id', user_id)
      }
      summary.push('✓ Lead convertido em USUÁRIO ATIVO')
    } else {
      summary.push('• Aguardando pagamento da assinatura para liberar venda (Lead → Ativo)')
    }

    return json({ success: true, summary, plan: { id: selectedPlan, name: planName, price: planPrice } })
  } catch (e: any) {
    console.error('activate-user fatal:', e)
    return json({ error: e?.message || 'Erro interno' }, 500)
  }
})
