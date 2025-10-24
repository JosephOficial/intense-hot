-- Solução: mover user_id dos duplicados para NULL temporariamente, deletar, e adicionar constraint

-- Atualizar duplicados para NULL (mantendo apenas o mais recente)
UPDATE profiles SET user_id = NULL 
WHERE id IN ('e5997896-a697-4e59-9415-1984f6cec445', '9c1edf7e-83b2-4c37-b257-86a81f69f55a', 
             'b5f17036-9a13-45b2-905a-3381026447ae', '80747854-20f4-44ea-bfc0-0c8c3fc1c355');

-- Deletar os perfis com user_id NULL
DELETE FROM profiles WHERE user_id IS NULL;

-- Adicionar constraint única
ALTER TABLE profiles 
ADD CONSTRAINT profiles_user_id_unique UNIQUE (user_id);