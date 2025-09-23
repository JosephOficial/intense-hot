-- Corrigir dados inconsistentes nos perfis existentes
-- Atualizar campos vazios para valores padrão seguros

UPDATE profiles 
SET 
  city = COALESCE(NULLIF(TRIM(city), ''), 'Não informado'),
  state = COALESCE(NULLIF(TRIM(state), ''), 'Não informado'),
  full_name = COALESCE(NULLIF(TRIM(full_name), ''), 'Usuário'),
  age = COALESCE(age, 18)
WHERE 
  city IS NULL 
  OR city = '' 
  OR TRIM(city) = ''
  OR state IS NULL 
  OR state = '' 
  OR full_name IS NULL 
  OR full_name = '' 
  OR TRIM(full_name) = ''
  OR age IS NULL;