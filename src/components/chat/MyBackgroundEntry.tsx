import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Crown, ImagePlus, Loader2, Trash2, Camera } from "lucide-react";
import { useUser } from "@supabase/auth-helpers-react";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { checkSubscriptionStatus } from "@/services/PaymentService";
import { PremiumDialog } from "@/components/PremiumDialog";
import { useToast } from "@/hooks/use-toast";
import { useMediaEditor } from "./useMediaEditor";

type UploadTarget = "background" | "avatar";

export function MyBackgroundEntry() {
  const user = useUser();
  const navigate = useNavigate();
  const { data: adminInfo } = useAdminCheck(user?.id);
  const bgInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isPremium, setIsPremium] = useState(false);
  const [uploading, setUploading] = useState<UploadTarget | null>(null);
  const [showPremium, setShowPremium] = useState(false);
  const { toast } = useToast();
  const { editFile, dialog: mediaEditorDialog } = useMediaEditor();

  const isAllowed = !!adminInfo?.isAdmin || isPremium;

  const loadProfile = async () => {
    if (!user?.id) return;
    const { data } = await supabase
      .from("profiles")
      .select("id, user_id, full_name, avatar_url, conversation_background_url")
      .eq("user_id", user.id)
      .single();
    setProfile(data);
  };

  useEffect(() => {
    loadProfile();
    if (user?.id) {
      checkSubscriptionStatus(user.id).then((s) => setIsPremium(!!s)).catch(() => {});
    }
  }, [user?.id]);

  const requestUpload = (target: UploadTarget) => {
    if (!isAllowed) {
      setShowPremium(true);
      return;
    }
    if (target === "background") bgInputRef.current?.click();
    else avatarInputRef.current?.click();
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>, target: UploadTarget) => {
    const raw = e.target.files?.[0];
    if (target === "background" && bgInputRef.current) bgInputRef.current.value = "";
    if (target === "avatar" && avatarInputRef.current) avatarInputRef.current.value = "";
    if (!raw || !user?.id) return;
    if (!["image/png", "image/jpeg", "image/jpg", "image/gif", "image/webp"].includes(raw.type)) {
      toast({ title: "Formato inválido", description: "Use PNG, JPG ou GIF.", variant: "destructive" });
      return;
    }
    // GIFs pulam o editor (perderiam a animação)
    let file = raw;
    if (raw.type !== "image/gif") {
      const edited = await editFile(raw, "image", {
        title: target === "background" ? "Foto de fundo" : "Foto de perfil",
      });
      if (!edited) return;
      file = edited.file;
    }
    try {
      setUploading(target);
      const ext = file.name.split(".").pop() || "png";
      const folder = target === "background" ? "chat-bg" : "avatar";
      const path = `${user.id}/${folder}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("user-content")
        .upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type });
      if (upErr) throw upErr;
      const { data: { publicUrl } } = supabase.storage.from("user-content").getPublicUrl(path);
      const cacheBusted = `${publicUrl}?t=${Date.now()}`;
      const column = target === "background" ? "conversation_background_url" : "avatar_url";
      const { error: updErr } = await supabase
        .from("profiles")
        .update({ [column]: cacheBusted })
        .eq("user_id", user.id);
      if (updErr) throw updErr;
      toast({
        title: target === "background" ? "Fundo atualizado!" : "Foto atualizada!",
        description: target === "background" ? "Sua imagem já aparece nas conversas." : "Sua nova foto de perfil está ativa.",
      });
      await loadProfile();
    } catch (err: any) {
      console.error(err);
      toast({ title: "Erro", description: err.message || "Falha ao enviar", variant: "destructive" });
    } finally {
      setUploading(null);
      if (target === "background" && bgInputRef.current) bgInputRef.current.value = "";
      if (target === "avatar" && avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  const handleRemoveBg = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user?.id) return;
    await supabase.from("profiles").update({ conversation_background_url: null }).eq("user_id", user.id);
    await loadProfile();
    toast({ title: "Fundo removido" });
  };

  const openSelfChat = () => {
    if (!user?.id) return;
    navigate(`/chat/direct/${user.id}`);
  };

  if (!user) return null;

  const bg = profile?.conversation_background_url;

  return (
    <>
      <div
        className="relative flex items-center px-4 py-3 border-b border-white/10 overflow-hidden"
        style={
          bg
            ? { backgroundImage: `url(${bg})`, backgroundSize: "cover", backgroundPosition: "center" }
            : undefined
        }
      >
        {bg && <div className="absolute inset-0 bg-black/55 pointer-events-none" />}
        <div className="relative flex items-center w-full">
          <div className="relative flex-shrink-0">
            <Avatar className="h-12 w-12">
              <AvatarImage src={profile?.avatar_url} />
              <AvatarFallback className="bg-primary/10 text-primary">
                {profile?.full_name?.[0]?.toUpperCase() || "?"}
              </AvatarFallback>
            </Avatar>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); e.preventDefault(); requestUpload("avatar"); }}
              disabled={uploading === "avatar"}
              title="Trocar foto de perfil"
              className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-md border-2 border-[#1A1F2C] z-10"
            >
              {uploading === "avatar" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Camera className="h-3 w-3" />}
            </button>
          </div>

          <button
            type="button"
            onClick={openSelfChat}
            className="flex-1 min-w-0 ml-4 text-left cursor-pointer hover:opacity-90"
          >
            <h3 className="text-white font-medium truncate flex items-center gap-1">
              {profile?.full_name || "Você"}
              <span className="text-xs text-gray-300 ml-1">(Você)</span>
              {adminInfo?.isAdmin && <Crown className="h-3 w-3 text-amber-400" />}
            </h3>
            <p className="text-xs text-gray-300 truncate">
              Mensagens para si mesmo
            </p>
          </button>

          <div className="flex items-center gap-1 ml-2">
            {bg && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-white hover:bg-white/20"
                onClick={(e) => { e.stopPropagation(); handleRemoveBg(e); }}
                title="Remover fundo"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
            <Button
              size="sm"
              onClick={(e) => { e.stopPropagation(); e.preventDefault(); requestUpload("background"); }}
              disabled={uploading === "background"}
              className="bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:opacity-90 h-8"
              title="Trocar fundo da conversa"
            >
              {uploading === "background" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <ImagePlus className="h-4 w-4 mr-1" />
                  Fundo
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
      <input
        ref={bgInputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
        className="hidden"
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => handleFile(e, "background")}
      />
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
        className="hidden"
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => handleFile(e, "avatar")}
      />


      <PremiumDialog
        open={showPremium}
        onOpenChange={setShowPremium}
        onSuccess={() => {
          setIsPremium(true);
          setShowPremium(false);
        }}
      />
      {mediaEditorDialog}
    </>
  );
}
