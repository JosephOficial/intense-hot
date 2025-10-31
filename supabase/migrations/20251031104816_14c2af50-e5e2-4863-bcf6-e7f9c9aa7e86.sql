-- Adicionar coluna in_ranking para controlar participação no ranking
ALTER TABLE profiles 
ADD COLUMN in_ranking BOOLEAN DEFAULT FALSE;

-- Adicionar coluna para rastrear quando entrou no ranking
ALTER TABLE profiles
ADD COLUMN joined_ranking_at TIMESTAMPTZ;

-- Criar índice para melhorar performance das queries de ranking
CREATE INDEX idx_profiles_in_ranking ON profiles(in_ranking) WHERE in_ranking = true;

-- Resetar todos os perfis existentes (remover do ranking)
UPDATE profiles SET in_ranking = FALSE, joined_ranking_at = NULL;