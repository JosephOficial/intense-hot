-- Remover tabelas de divulgações
DROP TABLE IF EXISTS content_items CASCADE;
DROP TABLE IF EXISTS content_purchases CASCADE;
DROP TABLE IF EXISTS creator_profiles CASCADE;
DROP TABLE IF EXISTS creator_withdrawals CASCADE;
DROP TABLE IF EXISTS secure_banking_info CASCADE;
DROP TABLE IF EXISTS referral_commissions CASCADE;

-- Remover funções relacionadas
DROP FUNCTION IF EXISTS encrypt_banking_field CASCADE;
DROP FUNCTION IF EXISTS decrypt_banking_field CASCADE;
DROP FUNCTION IF EXISTS log_banking_data_changes CASCADE;
DROP FUNCTION IF EXISTS update_creator_stats CASCADE;
DROP FUNCTION IF EXISTS update_creator_balance CASCADE;

-- Remover colunas de creator da tabela profiles
ALTER TABLE profiles DROP COLUMN IF EXISTS creator_profile_id CASCADE;

-- Criar bucket de vídeos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('videos', 'videos', true, 524288000, ARRAY['video/mp4', 'video/quicktime', 'video/x-msvideo'])
ON CONFLICT (id) DO NOTHING;

-- Políticas de storage para vídeos
CREATE POLICY "Vídeos são públicos"
ON storage.objects FOR SELECT
USING (bucket_id = 'videos');

CREATE POLICY "Apenas sistema pode fazer upload"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'videos' AND auth.role() = 'service_role');

-- Criar tabela explorar para vídeos
CREATE TABLE IF NOT EXISTS explorar (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  video_url TEXT NOT NULL,
  thumbnail_url TEXT,
  title TEXT,
  file_name TEXT NOT NULL,
  file_size BIGINT,
  duration INTEGER,
  views INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS para explorar
ALTER TABLE explorar ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Vídeos são visíveis para todos"
ON explorar FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Sistema pode inserir vídeos"
ON explorar FOR INSERT
WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "Sistema pode atualizar vídeos"
ON explorar FOR UPDATE
USING (auth.role() = 'service_role');

-- Índices para performance
CREATE INDEX idx_explorar_created_at ON explorar(created_at DESC);
CREATE INDEX idx_explorar_views ON explorar(views DESC);

-- Trigger para updated_at
CREATE TRIGGER update_explorar_updated_at
BEFORE UPDATE ON explorar
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();