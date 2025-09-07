-- Corrigir as políticas RLS para ser mais permissivas durante testes
DROP POLICY IF EXISTS "Users can view messages in public rooms" ON messages;
DROP POLICY IF EXISTS "Users can insert messages in public rooms" ON messages;

-- Política temporária mais permissiva para SELECT
CREATE POLICY "Users can view messages when authenticated"
ON messages FOR SELECT
USING (auth.uid() IS NOT NULL);

-- Política temporária mais permissiva para INSERT
CREATE POLICY "Users can insert own messages when authenticated"  
ON messages FOR INSERT
WITH CHECK (auth.uid() = user_id AND auth.uid() IS NOT NULL);

-- Verificar se user_id pode ser null na tabela messages
-- Se for null, vamos permitir que seja NOT NULL
ALTER TABLE messages ALTER COLUMN user_id SET NOT NULL;