import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Message } from "@/components/chat/types";
import { DEFAULT_ROOMS } from "@/data/defaultRooms";

export type MessageScope = "direct" | "room" | "group";

interface ForwardTarget {
  scope: MessageScope;
  // direct: receiver user_id. room/group: id (room_id ou group_id)
  id: string;
}

function tableFor(scope: MessageScope) {
  if (scope === "direct") return "direct_messages";
  if (scope === "group") return "group_messages";
  return "messages";
}

export function useMessageActions(scope: MessageScope) {
  const deleteMessage = useCallback(
    async (message: Message) => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Não autenticado");
        const tbl = tableFor(scope);
        const ownerCol = scope === "direct" ? "sender_id" : "user_id";
        const { error } = await supabase.from(tbl as any).delete().eq("id", message.id).eq(ownerCol, user.id);
        if (error) throw error;
        toast.success("Mensagem apagada");
      } catch (e: any) {
        toast.error(e?.message || "Falha ao apagar");
      }
    },
    [scope]
  );

  const editMessage = useCallback(
    async (message: Message, newContent: string) => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Não autenticado");
        const tbl = tableFor(scope);
        const ownerCol = scope === "direct" ? "sender_id" : "user_id";
        const { error } = await supabase
          .from(tbl as any)
          .update({ content: newContent, edited_at: new Date().toISOString() } as any)
          .eq("id", message.id)
          .eq(ownerCol, user.id);
        if (error) throw error;
        toast.success("Mensagem editada");
      } catch (e: any) {
        toast.error(e?.message || "Falha ao editar");
      }
    },
    [scope]
  );

  const reportMessage = useCallback(
    async (message: Message, reason: string) => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Não autenticado");

        // 1) Registra a denúncia
        await supabase.from("message_reports" as any).insert({
          reporter_id: user.id,
          message_id: message.id,
          scope,
          reason: reason || null,
          content_snapshot: message.content?.slice(0, 1000) || null,
          reported_user_id: message.profile?.user_id || null,
        });

        // 2) Notifica admin via direct_messages
        const { data: admin } = await supabase
          .from("user_roles")
          .select("user_id")
          .eq("role", "admin")
          .limit(1)
          .maybeSingle();

        if (admin?.user_id) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("user_id", user.id)
            .maybeSingle();

          const snippet = (message.content || "").slice(0, 200);
          const body = `🚨 [DENÚNCIA] ${scope}\nAutor: ${message.profile?.full_name || message.profile?.user_id || "?"}\nMotivo: ${reason || "(sem motivo)"}\nConteúdo: ${snippet}`;
          await supabase.from("direct_messages").insert({
            sender_id: user.id,
            receiver_id: admin.user_id,
            content: body,
            type: "text",
            profile_data: profile,
          });
        }

        toast.success("Denúncia enviada ao admin");
      } catch (e: any) {
        toast.error(e?.message || "Falha ao denunciar");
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
            // room — messages usa room_id E group_id (ambos text)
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

  return { deleteMessage, editMessage, reportMessage, forwardMessage };
}

// Re-export para conveniência
export { DEFAULT_ROOMS };
