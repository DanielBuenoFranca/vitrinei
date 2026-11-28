-- Assign master role to the new account that was recently created
-- (protegido com EXISTS: no Supabase local esse usuário da nuvem não existe; na nuvem a migration já foi aplicada)
INSERT INTO public.user_roles (user_id, role)
SELECT '384ef8b5-1ed6-462e-8b9d-afd5b2236053', 'master'
WHERE EXISTS (SELECT 1 FROM auth.users WHERE id = '384ef8b5-1ed6-462e-8b9d-afd5b2236053')
ON CONFLICT DO NOTHING;

-- Also assign mixed role to match the other account
INSERT INTO public.user_roles (user_id, role)
SELECT '384ef8b5-1ed6-462e-8b9d-afd5b2236053', 'mixed'
WHERE EXISTS (SELECT 1 FROM auth.users WHERE id = '384ef8b5-1ed6-462e-8b9d-afd5b2236053')
ON CONFLICT DO NOTHING;

-- Ensure the profile is active and activated
UPDATE public.profiles
SET status = 'active', is_activated = true
WHERE user_id = '384ef8b5-1ed6-462e-8b9d-afd5b2236053';
