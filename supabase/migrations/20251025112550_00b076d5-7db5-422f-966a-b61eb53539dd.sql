-- Permitir que usuários deletem seu próprio perfil
CREATE POLICY "Users can delete their own profile"
ON public.profiles
FOR DELETE
USING (auth.uid() = user_id);