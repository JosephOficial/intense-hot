import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface UserRole {
  id: string;
  user_id: string;
  role: 'admin' | 'moderator' | 'user';
  created_at: string;
}

export function useAdminCheck(userId?: string) {
  return useQuery({
    queryKey: ["admin-check", userId],
    queryFn: async () => {
      if (!userId) return false;
      
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .eq("role", "admin")
        .maybeSingle();
      
      if (error) {
        console.error("Error checking admin status:", error);
        return false;
      }
      
      return !!data;
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
}

// Hook to check multiple users at once (for message lists)
export function useAdminUsers() {
  return useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("user_id")
        .eq("role", "admin") as { data: { user_id: string }[] | null; error: any };
      
      if (error) {
        console.error("Error fetching admin users:", error);
        return new Set<string>();
      }
      
      return new Set(data?.map(r => r.user_id) || []);
    },
    staleTime: 5 * 60 * 1000,
  });
}
