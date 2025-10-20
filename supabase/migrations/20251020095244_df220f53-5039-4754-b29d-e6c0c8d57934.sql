-- Ativar REPLICA IDENTITY FULL para suporte completo de realtime
-- Isso permite que o Supabase envie dados completos nas notificações de mudanças

-- Para mensagens de sala
ALTER TABLE messages REPLICA IDENTITY FULL;

-- Para mensagens de grupo
ALTER TABLE group_messages REPLICA IDENTITY FULL;

-- Para mensagens diretas
ALTER TABLE direct_messages REPLICA IDENTITY FULL;

-- Verificar se as tabelas estão na publicação do realtime
-- (Isso já deve estar configurado, mas é bom garantir)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE messages;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'group_messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE group_messages;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'direct_messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE direct_messages;
  END IF;
END $$;