-- 1) Assinaturas: impedir auto-ativação de premium pelo cliente
DROP POLICY IF EXISTS "Users can insert their own subscriptions" ON public.premium_subscriptions;
CREATE POLICY "Users can insert their own pending subscriptions"
ON public.premium_subscriptions
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND status = 'pending'
  AND expires_at IS NULL
);

-- 2) Notificações de grupo/sala: apenas triggers internos (SECURITY DEFINER) podem inserir
DROP POLICY IF EXISTS "System can create notifications" ON public.group_notifications;
DROP POLICY IF EXISTS "System can create notifications" ON public.room_notifications;
