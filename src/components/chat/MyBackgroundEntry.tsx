import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Crown, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useUser } from "@supabase/auth-helpers-react";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { checkSubscriptionStatus } from "@/services/PaymentService";
import { PremiumDialog } from "@/components/PremiumDialog";
import { useToast } from "@/hooks/use-toast";

export function MyBackgroundEntry() {
  const user = useUser();
  const { data: adminInfo } = useAdminCheck(user?.id);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isPremium, setIsPremium] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showPremium, setShowPremium] = useState(false);
  const { toast } = useToast();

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

  const handleClick = () => {
    if (!isAllowed) {
      setShowPremium(true);
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;
    if (!["image/png", "image/jpeg", "image/jpg", "image/gif", "image/webp"].includes(file.type)) {
      toast({ title: "Formato inválido", description: "Use PNG, JPG ou GIF.", variant: "destructive" });
      return;
    }
    try {
      setUploading(true);
      const ext = file.name.split(".").pop() || "png";
      const path = `${user.id}/chat-bg/${Date.now()}-${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("user-content")
        .upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type });
      if (upErr) throw upErr;
      const { data: { publicUrl } } = supabase.storage.from("user-content").getPublicUrl(path);
      const cacheBusted = `${publicUrl}?t=${Date.now()}`;
      const { error: updErr } = await supabase
        .from("profiles")
        .update({ conversation_background_url: cacheBusted })
        .eq("user_id", user.id);
      if (updErr) throw updErr;
      toast({ title: "Fundo atualizado!", description: "Sua imagem já aparece nas conversas." });
      await loadProfile();
    } catch (err: any) {
      console.error(err);
      toast({ title: "Erro", description: err.message || "Falha ao enviar", variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemove = async () => {
    if (!user?.id) return;
    await supabase.from("profiles").update({ conversation_background_url: null }).eq("user_id", user.id);
    await loadProfile();
    toast({ title: "Fundo removido" });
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
        {bg && <div className="absolute inset-0 bg-black/50" />}
        <div className="relative flex items-center w-full">
          <Avatar className="h-12 w-12">
            <AvatarImage src={profile?.avatar_url} />
            <AvatarFallback className="bg-primary/10 text-primary">
              {profile?.full_name?.[0]?.toUpperCase() || "?"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0 ml-4">
            <h3 className="text-white font-medium truncate flex items-center gap-1">
              {profile?.full_name || "Você"}
              {adminInfo?.isAdmin && <Crown className="h-3 w-3 text-amber-400" />}
            </h3>
            <p className="text-xs text-gray-300 truncate">
              {bg ? "Seu fundo do chat" : "Adicione um fundo (Premium)"}
            </p>
          </div>
          <div className="flex items-center gap-1 ml-2">
            {bg && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-white hover:bg-white/20"
                onClick={handleRemove}
                title="Remover fundo"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
            <Button
              size="sm"
              onClick={handleClick}
              disabled={uploading}
              className="bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:opacity-90 h-8"
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <ImagePlus className="h-4 w-4 mr-1" />
                  {bg ? "Trocar" : "Adicionar"}
                </>
              )}
            </Button>
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
          className="hidden"
          onChange={handleFile}
        />
      </div>

      <PremiumDialog
        open={showPremium}
        onOpenChange={setShowPremium}
        onSuccess={() => {
          setIsPremium(true);
          setShowPremium(false);
        }}
      />
    </>
  );
}
