-- Criar salas de teste com UUIDs válidos
INSERT INTO user_rooms (id, name, description, creator_id, room_type, member_count) 
VALUES 
  (gen_random_uuid(), 'Sala Geral', 'Sala de conversa geral', '2af2afb3-2e2a-4ce1-a0b4-1d9f15aa4248', 'public', 1),
  (gen_random_uuid(), 'Sala Privada', 'Sala privada de teste', '2af2afb3-2e2a-4ce1-a0b4-1d9f15aa4248', 'private', 1);

-- Corrigir as políticas RLS para aceitar group_id como room_id
DROP POLICY IF EXISTS "Users can view messages in rooms" ON messages;
DROP POLICY IF EXISTS "Users can insert messages in accessible rooms" ON messages;

-- Nova política mais permissiva para SELECT (visualizar mensagens)
CREATE POLICY "Users can view messages in public rooms"
ON messages FOR SELECT
USING (
  auth.uid() IS NOT NULL AND (
    -- Se a sala existe e é pública, permite acesso
    EXISTS (
      SELECT 1 FROM user_rooms ur 
      WHERE (ur.id::text = messages.room_id OR ur.id::text = messages.group_id)
      AND ur.room_type = 'public'
    )
    OR
    -- Se é o criador da sala
    EXISTS (
      SELECT 1 FROM user_rooms ur 
      WHERE (ur.id::text = messages.room_id OR ur.id::text = messages.group_id)
      AND ur.creator_id = auth.uid()
    )
  )
);

-- Nova política mais permissiva para INSERT (enviar mensagens)
CREATE POLICY "Users can insert messages in public rooms"
ON messages FOR INSERT
WITH CHECK (
  auth.uid() = user_id AND
  auth.uid() IS NOT NULL AND (
    -- Se a sala existe e é pública, permite envio
    EXISTS (
      SELECT 1 FROM user_rooms ur 
      WHERE (ur.id::text = messages.room_id OR ur.id::text = messages.group_id)
      AND ur.room_type = 'public'
    )
    OR
    -- Se é o criador da sala  
    EXISTS (
      SELECT 1 FROM user_rooms ur 
      WHERE (ur.id::text = messages.room_id OR ur.id::text = messages.group_id)
      AND ur.creator_id = auth.uid()
    )
  )
);