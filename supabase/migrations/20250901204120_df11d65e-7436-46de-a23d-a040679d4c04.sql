-- Criar tabela de salas de usuários
CREATE TABLE public.user_rooms (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  room_type TEXT NOT NULL DEFAULT 'public' CHECK (room_type IN ('public', 'private')),
  creator_id UUID NOT NULL,
  member_count INTEGER NOT NULL DEFAULT 1,
  max_members INTEGER NOT NULL DEFAULT 20,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Criar tabela de membros das salas
CREATE TABLE public.room_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID NOT NULL REFERENCES public.user_rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(room_id, user_id)
);

-- Criar tabela de pedidos para entrar em salas privadas
CREATE TABLE public.room_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID NOT NULL REFERENCES public.user_rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(room_id, user_id)
);

-- Criar tabela de notificações para ADMs das salas
CREATE TABLE public.room_notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID NOT NULL REFERENCES public.user_rooms(id) ON DELETE CASCADE,
  admin_id UUID NOT NULL,
  request_id UUID REFERENCES public.room_requests(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('join_request', 'member_left', 'room_updated')),
  message TEXT NOT NULL,
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE public.user_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_notifications ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para user_rooms
CREATE POLICY "Users can view public rooms and rooms they are members of"
ON public.user_rooms
FOR SELECT
USING (
  room_type = 'public' OR 
  creator_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM public.room_members 
    WHERE room_id = user_rooms.id AND user_id = auth.uid()
  )
);

CREATE POLICY "Users can create their own rooms"
ON public.user_rooms
FOR INSERT
WITH CHECK (
  auth.uid() = creator_id AND
  (SELECT COUNT(*) FROM public.user_rooms WHERE creator_id = auth.uid()) < 2
);

CREATE POLICY "Room creators can update their rooms"
ON public.user_rooms
FOR UPDATE
USING (creator_id = auth.uid())
WITH CHECK (creator_id = auth.uid());

CREATE POLICY "Room creators can delete their rooms"
ON public.user_rooms
FOR DELETE
USING (creator_id = auth.uid());

-- Políticas RLS para room_members
CREATE POLICY "Users can view room members if they are members"
ON public.room_members
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.room_members rm2 
    WHERE rm2.room_id = room_members.room_id AND rm2.user_id = auth.uid()
  ) OR
  EXISTS (
    SELECT 1 FROM public.user_rooms 
    WHERE id = room_members.room_id AND creator_id = auth.uid()
  )
);

CREATE POLICY "Users can be added to rooms by admins"
ON public.room_members
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.room_members 
    WHERE room_id = room_members.room_id AND user_id = auth.uid() AND role = 'admin'
  ) OR
  EXISTS (
    SELECT 1 FROM public.user_rooms 
    WHERE id = room_members.room_id AND creator_id = auth.uid()
  )
);

CREATE POLICY "Admins can remove members and users can leave"
ON public.room_members
FOR DELETE
USING (
  user_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM public.room_members rm2 
    WHERE rm2.room_id = room_members.room_id AND rm2.user_id = auth.uid() AND rm2.role = 'admin'
  ) OR
  EXISTS (
    SELECT 1 FROM public.user_rooms 
    WHERE id = room_members.room_id AND creator_id = auth.uid()
  )
);

-- Políticas RLS para room_requests
CREATE POLICY "Users can view their own requests and room admins can view requests for their rooms"
ON public.room_requests
FOR SELECT
USING (
  user_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM public.room_members 
    WHERE room_id = room_requests.room_id AND user_id = auth.uid() AND role = 'admin'
  ) OR
  EXISTS (
    SELECT 1 FROM public.user_rooms 
    WHERE id = room_requests.room_id AND creator_id = auth.uid()
  )
);

CREATE POLICY "Users can create requests for private rooms"
ON public.room_requests
FOR INSERT
WITH CHECK (
  auth.uid() = user_id AND
  EXISTS (
    SELECT 1 FROM public.user_rooms 
    WHERE id = room_requests.room_id AND room_type = 'private'
  ) AND
  NOT EXISTS (
    SELECT 1 FROM public.room_members 
    WHERE room_id = room_requests.room_id AND user_id = auth.uid()
  )
);

CREATE POLICY "Admins can update requests"
ON public.room_requests
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.room_members 
    WHERE room_id = room_requests.room_id AND user_id = auth.uid() AND role = 'admin'
  ) OR
  EXISTS (
    SELECT 1 FROM public.user_rooms 
    WHERE id = room_requests.room_id AND creator_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.room_members 
    WHERE room_id = room_requests.room_id AND user_id = auth.uid() AND role = 'admin'
  ) OR
  EXISTS (
    SELECT 1 FROM public.user_rooms 
    WHERE id = room_requests.room_id AND creator_id = auth.uid()
  )
);

-- Políticas RLS para room_notifications
CREATE POLICY "Admins can view their room notifications"
ON public.room_notifications
FOR SELECT
USING (admin_id = auth.uid());

CREATE POLICY "System can create notifications"
ON public.room_notifications
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Admins can update their notifications"
ON public.room_notifications
FOR UPDATE
USING (admin_id = auth.uid())
WITH CHECK (admin_id = auth.uid());

-- Triggers para manter member_count atualizado e criar ADM automaticamente
CREATE OR REPLACE FUNCTION public.handle_room_creation()
RETURNS TRIGGER AS $$
BEGIN
  -- Adicionar o criador como admin da sala
  INSERT INTO public.room_members (room_id, user_id, role)
  VALUES (NEW.id, NEW.creator_id, 'admin');
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_room_created
  AFTER INSERT ON public.user_rooms
  FOR EACH ROW EXECUTE FUNCTION public.handle_room_creation();

-- Função para atualizar member_count
CREATE OR REPLACE FUNCTION public.update_room_member_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.user_rooms 
    SET member_count = member_count + 1
    WHERE id = NEW.room_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.user_rooms 
    SET member_count = member_count - 1
    WHERE id = OLD.room_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER update_member_count_on_insert
  AFTER INSERT ON public.room_members
  FOR EACH ROW EXECUTE FUNCTION public.update_room_member_count();

CREATE TRIGGER update_member_count_on_delete
  AFTER DELETE ON public.room_members
  FOR EACH ROW EXECUTE FUNCTION public.update_room_member_count();

-- Função para criar notificação quando houver pedido de entrada
CREATE OR REPLACE FUNCTION public.handle_room_request()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Notificar o admin da sala
    INSERT INTO public.room_notifications (room_id, admin_id, request_id, type, message)
    SELECT 
      NEW.room_id,
      ur.creator_id,
      NEW.id,
      'join_request',
      'Novo pedido para entrar na sala'
    FROM public.user_rooms ur
    WHERE ur.id = NEW.room_id;
    
    RETURN NEW;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_room_request_created
  AFTER INSERT ON public.room_requests
  FOR EACH ROW EXECUTE FUNCTION public.handle_room_request();

-- Habilitar realtime para as tabelas
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_rooms;
ALTER PUBLICATION supabase_realtime ADD TABLE public.room_members;
ALTER PUBLICATION supabase_realtime ADD TABLE public.room_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE public.room_notifications;