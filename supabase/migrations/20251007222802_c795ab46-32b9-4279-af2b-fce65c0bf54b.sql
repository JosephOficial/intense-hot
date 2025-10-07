-- Atualizar avatar do Carlos usando foto da galeria
UPDATE profiles 
SET avatar_url = 'https://zghvcuigadcamheqnaxg.supabase.co/storage/v1/object/public/user-content/8c9ae1df-6c31-47af-ac7b-4773e2713f29/94a679f0-ad2e-4d80-b98d-3e79efaeaf45.jpg'
WHERE user_id = '8c9ae1df-6c31-47af-ac7b-4773e2713f29' AND avatar_url IS NULL;