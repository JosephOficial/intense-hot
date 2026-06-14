import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Message } from "@/components/chat/types";

export type MessageScope = "direct" | "room" | "group";

interface ForwardTarget {
  scope: MessageScope;
  // direct: user_id of receiver. room: room id. group: group id.
  id: string;
}

export function useMessageActions(scope: MessageScope) {
  const deleteMessage = useCallback(
    async (message: Message) => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Não autenticado");

        if (scope === "direct") {
          const { error } = await supabase
            .from("direct_messages")
            .delete()
            .eq("id", message.id)
            .eq("sender_id", user.id);
          if (error) throw error;
        } else if (scope === "group") {
          const { error } = await supabase
            .from("group_messages")
            .delete()
            .eq("id", message.id)
            .eq("user_id", user.id);
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from("messages")
            .delete()
            .eq("id", message.id)
            .eq("user_id", user.id);
          if (error) throw error;
        }
        toast.success("Mensagem apagada");
      } catch (e: any) {
        toast.error(e?.message || "Falha ao apagar");
      }
    },
    [scope]
  );

  const forwardMessage = useCallback(
    async (message: Message, targets: ForwardTarget[]) => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Não autenticado");

        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();

        const content = message.content || message.file_url || "";
        const type = message.type;
        const isMedia = ["image", "video", "audio", "gif", "premium_emoticon", "custom_sticker"].includes(type);

        for (const t of targets) {
          if (t.scope === "direct") {
            await supabase.from("direct_messages").insert({
              sender_id: user.id,
              receiver_id: t.id,
              content: isMedia ? null : content,
              file_url: isMedia ? content : null,
              type,
              profile_data: profile,
            });
          } else if (t.scope === "group") {
            await supabase.from("group_messages").insert({
              group_id: t.id,
              user_id: user.id,
              content,
              message_type: type,
              profile_data: profile,
            } as any);
          } else {
            await supabase.from("messages").insert({
              room_id: t.id,
              group_id: t.id,
              user_id: user.id,
              content,
              file_url: isMedia ? content : null,
              type,
              profile_data: profile,
            });
          }
        }

        toast.success(`Encaminhada para ${targets.length} destino${targets.length > 1 ? "s" : ""}`);
      } catch (e: any) {
        toast.error(e?.message || "Falha ao encaminhar");
      }
    },
    []
  );

  return { deleteMessage, forwardMessage };
}
