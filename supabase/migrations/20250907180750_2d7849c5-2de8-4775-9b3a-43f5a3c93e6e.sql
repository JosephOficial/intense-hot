-- Primeiro, vamos criar algumas salas de teste
INSERT INTO user_rooms (id, name, description, creator_id, room_type, member_count) 
VALUES 
  ('1', 'Sala Geral', 'Sala de conversa geral', '2af2afb3-2e2a-4ce1-a0b4-1d9f15aa4248', 'public', 1),
  ('2', 'Sala Privada', 'Sala privada de teste', '2af2afb3-2e2a-4ce1-a0b4-1d9f15aa4248', 'private', 1);

-- Corrigir a política RLS para mensagens - o problema é que está verificando se é membro da room
-- mas as mensagens usam group_id (que pode ser room_id)
DROP POLICY IF EXISTS "Users can view messages in accessible rooms" ON messages;

CREATE POLICY "Users can view messages in rooms"
ON messages FOR SELECT
USING (
  -- Permite ver mensagens se o usuário está autenticado
  auth.uid() IS NOT NULL AND (
    -- Verifica se é uma sala pública
    EXISTS (
      SELECT 1 FROM user_rooms ur 
      WHERE ur.id::text = messages.room_id 
      AND ur.room_type = 'public'
    )
    OR
    -- Verifica se é criador da sala
    EXISTS (
      SELECT 1 FROM user_rooms ur 
      WHERE ur.id::text = messages.room_id 
      AND ur.creator_id = auth.uid()
    )
    OR
    -- Verifica se é membro da sala
    EXISTS (
      SELECT 1 FROM room_members rm 
      WHERE rm.room_id::text = messages.room_id 
      AND rm.user_id = auth.uid()
    )
  )
);

-- Corrigir a política de inserção de mensagens
DROP POLICY IF EXISTS "Users can insert their own messages" ON messages;

CREATE POLICY "Users can insert messages in accessible rooms"
ON messages FOR INSERT
WITH CHECK (
  auth.uid() = user_id AND
  auth.uid() IS NOT NULL AND (
    -- Verifica se é uma sala pública
    EXISTS (
      SELECT 1 FROM user_rooms ur 
      WHERE ur.id::text = messages.room_id 
      AND ur.room_type = 'public'
    )
    OR
    -- Verifica se é criador da sala
    EXISTS (
      SELECT 1 FROM user_rooms ur 
      WHERE ur.id::text = messages.room_id 
      AND ur.creator_id = auth.uid()
    )
    OR
    -- Verifica se é membro da sala
    EXISTS (
      SELECT 1 FROM room_members rm 
      WHERE rm.room_id::text = messages.room_id 
      AND rm.user_id = auth.uid()
    )
  )
);

-- Adicionar o criador como membro da sala automaticamente
INSERT INTO room_members (room_id, user_id, role) 
VALUES 
  ('1', '2af2afb3-2e2a-4ce1-a0b4-1d9f15aa4248', 'admin'),
  ('2', '2af2afb3-2e2a-4ce1-a0b4-1d9f15aa4248', 'admin')
ON CONFLICT (room_id, user_id) DO NOTHING;