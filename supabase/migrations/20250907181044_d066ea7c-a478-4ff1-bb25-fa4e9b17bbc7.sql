-- Criar salas que correspondem aos IDs usados no frontend
INSERT INTO user_rooms (id, name, description, creator_id, room_type, member_count) 
VALUES 
  ('00000000-0000-0000-0000-000000000001', 'SÃO PAULO', 'Encontre sua companhia', '2af2afb3-2e2a-4ce1-a0b4-1d9f15aa4248', 'public', 1),
  ('00000000-0000-0000-0000-000000000002', 'RIO DE JANEIRO', 'A festa não pode parar', '2af2afb3-2e2a-4ce1-a0b4-1d9f15aa4248', 'public', 1),
  ('00000000-0000-0000-0000-000000000003', 'MINAS GERAIS', 'Encontros e amizades', '2af2afb3-2e2a-4ce1-a0b4-1d9f15aa4248', 'public', 1)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  room_type = 'public';

-- Também vamos garantir que todas as sub-salas (grupos) existam
INSERT INTO user_rooms (id, name, description, creator_id, room_type, member_count) 
VALUES 
  ('00000000-0000-0000-0000-000000000010', 'ADMCS''S 🔥 Intense Hot 🔥', 'Chat para adultos', '2af2afb3-2e2a-4ce1-a0b4-1d9f15aa4248', 'public', 450),
  ('00000000-0000-0000-0000-000000000011', 'Hot Zone 🔥', 'Zona quente', '2af2afb3-2e2a-4ce1-a0b4-1d9f15aa4248', 'public', 380),
  ('00000000-0000-0000-0000-000000000012', 'Singles Party 🎉', 'Para solteiros', '2af2afb3-2e2a-4ce1-a0b4-1d9f15aa4248', 'public', 290),
  ('00000000-0000-0000-0000-000000000013', 'After Hours 🌙', 'Chat noturno', '2af2afb3-2e2a-4ce1-a0b4-1d9f15aa4248', 'public', 375),
  ('00000000-0000-0000-0000-000000000014', 'VIP Lounge ⭐', 'Área VIP', '2af2afb3-2e2a-4ce1-a0b4-1d9f15aa4248', 'public', 300)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  room_type = 'public';