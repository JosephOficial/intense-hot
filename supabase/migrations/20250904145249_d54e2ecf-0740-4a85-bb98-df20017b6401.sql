-- Criar o trigger para adicionar automaticamente o criador da sala como admin
CREATE TRIGGER handle_room_creation_trigger
  AFTER INSERT ON public.user_rooms
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_room_creation();

-- Criar o trigger para atualizar o contador de membros quando alguém entra/sai
CREATE TRIGGER update_room_member_count_trigger
  AFTER INSERT OR DELETE ON public.room_members
  FOR EACH ROW
  EXECUTE FUNCTION public.update_room_member_count();