
-- 1. Profile Visitors
CREATE TABLE public.profile_visitors (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  visitor_id uuid NOT NULL,
  visited_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(profile_id, visitor_id)
);
ALTER TABLE public.profile_visitors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone authenticated can register visit" ON public.profile_visitors FOR INSERT WITH CHECK (auth.uid() = visitor_id);
CREATE POLICY "Profile owners can view their visitors" ON public.profile_visitors FOR SELECT USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = profile_visitors.profile_id AND user_id = auth.uid()) OR visitor_id = auth.uid());

-- 2. Profile Favorites
CREATE TABLE public.profile_favorites (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(profile_id, user_id)
);
ALTER TABLE public.profile_favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can favorite profiles" ON public.profile_favorites FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can unfavorite" ON public.profile_favorites FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Anyone can view favorite counts" ON public.profile_favorites FOR SELECT USING (auth.uid() IS NOT NULL);

-- 3. Profile Likes
CREATE TABLE public.profile_likes (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  is_like boolean NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(profile_id, user_id)
);
ALTER TABLE public.profile_likes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can like/dislike profiles" ON public.profile_likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can change their like" ON public.profile_likes FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can remove their like" ON public.profile_likes FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Anyone can view likes" ON public.profile_likes FOR SELECT USING (auth.uid() IS NOT NULL);

-- 4. Private Gallery Requests (BEFORE private_gallery so it can be referenced)
CREATE TABLE public.private_gallery_requests (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  requester_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(profile_id, requester_id),
  CONSTRAINT private_gallery_requests_status_check CHECK (status IN ('pending', 'accepted', 'rejected'))
);
ALTER TABLE public.private_gallery_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can request access" ON public.private_gallery_requests FOR INSERT WITH CHECK (auth.uid() = requester_id);
CREATE POLICY "Requesters and owners can view requests" ON public.private_gallery_requests FOR SELECT USING (requester_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = private_gallery_requests.profile_id AND user_id = auth.uid()));
CREATE POLICY "Profile owners can update request status" ON public.private_gallery_requests FOR UPDATE USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = private_gallery_requests.profile_id AND user_id = auth.uid())) WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = private_gallery_requests.profile_id AND user_id = auth.uid()));

-- 5. Private Gallery
CREATE TABLE public.private_gallery (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  file_url text NOT NULL,
  file_type text NOT NULL DEFAULT 'photo',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT private_gallery_file_type_check CHECK (file_type IN ('photo', 'video'))
);
ALTER TABLE public.private_gallery ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners can manage their private gallery" ON public.private_gallery FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = private_gallery.profile_id AND user_id = auth.uid())) WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = private_gallery.profile_id AND user_id = auth.uid()));
CREATE POLICY "Approved users can view private gallery" ON public.private_gallery FOR SELECT USING (EXISTS (SELECT 1 FROM public.private_gallery_requests WHERE private_gallery_requests.profile_id = private_gallery.profile_id AND private_gallery_requests.requester_id = auth.uid() AND private_gallery_requests.status = 'accepted'));

-- Update cleanup function
CREATE OR REPLACE FUNCTION public.cleanup_user_data()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  DELETE FROM public.private_gallery WHERE profile_id = OLD.id;
  DELETE FROM public.private_gallery_requests WHERE profile_id = OLD.id OR requester_id = OLD.user_id;
  DELETE FROM public.profile_visitors WHERE profile_id = OLD.id OR visitor_id = OLD.user_id;
  DELETE FROM public.profile_favorites WHERE profile_id = OLD.id OR user_id = OLD.user_id;
  DELETE FROM public.profile_likes WHERE profile_id = OLD.id OR user_id = OLD.user_id;
  DELETE FROM public.direct_messages WHERE sender_id = OLD.user_id OR receiver_id = OLD.user_id;
  DELETE FROM public.group_messages WHERE user_id = OLD.user_id;
  DELETE FROM public.messages WHERE user_id = OLD.user_id;
  DELETE FROM public.gallery_photos WHERE profile_id = OLD.id;
  DELETE FROM public.profile_ratings WHERE rater_id = OLD.user_id OR profile_id = OLD.id;
  DELETE FROM public.group_members WHERE user_id = OLD.user_id;
  DELETE FROM public.room_members WHERE user_id = OLD.user_id;
  DELETE FROM public.user_groups WHERE creator_id = OLD.user_id;
  DELETE FROM public.user_rooms WHERE creator_id = OLD.user_id;
  DELETE FROM public.user_biometric_settings WHERE user_id = OLD.user_id;
  DELETE FROM public.user_pins WHERE user_id = OLD.user_id;
  DELETE FROM public.creator_balances WHERE user_id = OLD.user_id;
  DELETE FROM public.friend_requests WHERE sender_id = OLD.user_id OR receiver_id = OLD.user_id;
  DELETE FROM auth.users WHERE id = OLD.user_id;
  RETURN OLD;
END;
$function$;
