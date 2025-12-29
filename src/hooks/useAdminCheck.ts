import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface AdminInfo {
  isAdmin: boolean;
  lineColor: string;
  textColor: string;
}

interface AdminColors {
  lineColor: string;
  textColor: string;
}

export function useAdminCheck(userId?: string) {
  return useQuery({
    queryKey: ["admin-check", userId],
    queryFn: async (): Promise<AdminInfo> => {
      if (!userId) return { isAdmin: false, lineColor: '#ff0000', textColor: '#ffffff' };
      
      const { data, error } = await supabase
        .from("user_roles")
        .select("role, line_color, text_color")
        .eq("user_id", userId)
        .eq("role", "admin")
        .maybeSingle();
      
      if (error) {
        console.error("Error checking admin status:", error);
        return { isAdmin: false, lineColor: '#ff0000', textColor: '#ffffff' };
      }
      
      return {
        isAdmin: !!data,
        lineColor: (data as any)?.line_color || '#ff0000',
        textColor: (data as any)?.text_color || '#ffffff'
      };
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
  });
}

// Hook to get all admin users with their colors
export function useAdminUsers() {
  return useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("user_id, line_color, text_color")
        .eq("role", "admin");
      
      if (error) {
        console.error("Error fetching admin users:", error);
        return new Map<string, AdminColors>();
      }
      
      const adminMap = new Map<string, AdminColors>();
      data?.forEach((r: any) => {
        adminMap.set(r.user_id, {
          lineColor: r.line_color || '#ff0000',
          textColor: r.text_color || '#ffffff'
        });
      });
      
      return adminMap;
    },
    staleTime: 5 * 60 * 1000,
  });
}

// Hook to update admin colors
export function useUpdateAdminColors() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ userId, lineColor, textColor }: { userId: string; lineColor: string; textColor: string }) => {
      const { error } = await supabase
        .from("user_roles")
        .update({ line_color: lineColor, text_color: textColor } as any)
        .eq("user_id", userId)
        .eq("role", "admin");
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["admin-check"] });
    }
  });
}
