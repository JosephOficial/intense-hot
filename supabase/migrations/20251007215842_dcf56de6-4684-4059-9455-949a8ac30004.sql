-- Atualizar política para permitir visualização de perfis entre usuários autenticados
DROP POLICY IF EXISTS "Users can view profiles based on privacy settings" ON profiles;

CREATE POLICY "Users can view profiles based on privacy settings"
ON profiles
FOR SELECT
USING (
  -- Usuário pode ver seu próprio perfil
  auth.uid() = user_id 
  OR 
  -- Usuários autenticados podem ver perfis de outros usuários
  (auth.uid() IS NOT NULL)
);