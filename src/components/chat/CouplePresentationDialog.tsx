import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Send, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface CouplePresentationData {
  photoUrl: string;
  heName: string;
  heAge: string;
  heOrientation: string;
  heCity: string;
  sheName: string;
  sheAge: string;
  sheOrientation: string;
  sheCity: string;
  interests: string;
  isSingle?: boolean;
  singleGender?: "he" | "she";
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  userId: string;
  onSend: (content: string, type: string) => Promise<void>;
}

const ORIENTATIONS = ["Hetero", "Bissexual", "Homossexual", "Pansexual", "Curioso(a)"];
const STORAGE_KEY = (uid: string) => `couple-presentation-${uid}`;
const MAX_INTERESTS = 200;

export function CouplePresentationDialog({ open, onOpenChange, groupId, userId, onSend }: Props) {
  const [data, setData] = useState<CouplePresentationData>({
    photoUrl: "",
    heName: "", heAge: "", heOrientation: "", heCity: "",
    sheName: "", sheAge: "", sheOrientation: "", sheCity: "",
    interests: "",
    isSingle: false,
    singleGender: "he",
  });
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open || !userId) return;
    const saved = localStorage.getItem(STORAGE_KEY(userId));
    if (saved) {
      try { setData((d) => ({ ...d, ...JSON.parse(saved) })); } catch {}
    }
    // detect single from profile
    (async () => {
      const { data: prof } = await supabase
        .from("profiles")
        .select("marital_status")
        .eq("user_id", userId)
        .maybeSingle();
      if (prof) {
        setData((d) => ({ ...d, isSingle: prof.marital_status === "single" }));
      }
    })();
  }, [open, userId]);

  const update = (k: keyof CouplePresentationData, v: any) =>
    setData((d) => ({ ...d, [k]: v }));

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !userId) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `${userId}/presentation/${Date.now()}-${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("chat-media").upload(path, file);
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from("chat-media").getPublicUrl(path);
      update("photoUrl", publicUrl);
      toast.success("Foto adicionada");
    } catch {
      toast.error("Erro ao enviar foto");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const validate = () => {
    if (data.isSingle) {
      const g = data.singleGender === "she";
      if (!(g ? data.sheName : data.heName)) {
        toast.error("Preencha o nome");
        return false;
      }
    } else {
      if (!data.heName || !data.sheName) {
        toast.error("Preencha os nomes");
        return false;
      }
    }
    return true;
  };

  const handleSave = () => {
    if (!validate()) return;
    setSaving(true);
    localStorage.setItem(STORAGE_KEY(userId), JSON.stringify(data));
    toast.success("Apresentação salva");
    setSaving(false);
  };

  const handleSend = async () => {
    if (!validate()) return;
    localStorage.setItem(STORAGE_KEY(userId), JSON.stringify(data));
    setSending(true);
    try {
      await onSend(JSON.stringify(data), "couple_presentation");
      toast.success("Apresentação enviada!");
      onOpenChange(false);
    } catch {
      toast.error("Erro ao enviar");
    } finally {
      setSending(false);
    }
  };

  const isSingle = !!data.isSingle;
  const singleIsShe = data.singleGender === "she";

  const renderCard = (who: "he" | "she") => {
    const isHe = who === "he";
    const color = isHe ? "#22d3ee" : "#f43f5e";
    const textCls = isHe ? "text-cyan-300" : "text-pink-300";
    const borderCls = isHe ? "border-cyan-500/40" : "border-pink-500/40";
    const prefix = isHe ? "he" : "she";
    return (
      <div
        className="rounded-xl p-3 space-y-2 border"
        style={{
          borderColor: color,
          boxShadow: `0 0 12px ${color}66, inset 0 0 12px ${color}26`,
        }}
      >
        <div className={`text-center font-bold ${textCls}`}>
          {isHe ? "Ele (♂)" : "Ela (♀)"}
        </div>
        <Input placeholder={isHe ? "🤴 Nome" : "👑 Nome"}
          value={(data as any)[`${prefix}Name`]}
          onChange={(e) => update(`${prefix}Name` as any, e.target.value)}
          className={`bg-transparent ${borderCls} text-white text-xs h-8`}
        />
        <Input placeholder="🔞 Idade" type="number"
          value={(data as any)[`${prefix}Age`]}
          onChange={(e) => update(`${prefix}Age` as any, e.target.value)}
          className={`bg-transparent ${borderCls} text-white text-xs h-8`}
        />
        <Select value={(data as any)[`${prefix}Orientation`]}
          onValueChange={(v) => update(`${prefix}Orientation` as any, v)}>
          <SelectTrigger className={`bg-transparent ${borderCls} text-white text-xs h-8`}>
            <SelectValue placeholder="🌈 Orientação" />
          </SelectTrigger>
          <SelectContent>
            {ORIENTATIONS.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
          </SelectContent>
        </Select>
        <Input placeholder="📍 Cidade"
          value={(data as any)[`${prefix}City`]}
          onChange={(e) => update(`${prefix}City` as any, e.target.value)}
          className={`bg-transparent ${borderCls} text-white text-xs h-8`}
        />
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-dark-lighter border-white/10 p-5 max-h-[90vh] overflow-y-auto">
        <DialogTitle className="text-center text-xl font-bold tracking-wider text-white">
          {isSingle ? "APRESENTAÇÃO DO SOLTEIRO" : "APRESENTAÇÃO DO CASAL"}
        </DialogTitle>

        <div className="flex justify-center my-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="relative w-40 h-40 rounded-2xl overflow-hidden flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg,#d8d8d8 0%,#f5f5f5 25%,#b8b8b8 50%,#f5f5f5 75%,#d8d8d8 100%)",
              boxShadow: "0 8px 24px rgba(0,0,0,0.4), inset 0 0 30px rgba(0,0,0,0.1)",
            }}
          >
            {data.photoUrl ? (
              <img src={data.photoUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center text-black/80">
                <Plus className="h-8 w-8" />
                <span className="text-xs font-bold mt-1">ADICIONAR FOTO</span>
              </div>
            )}
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
        </div>

        {isSingle && (
          <div className="flex justify-center gap-2">
            <Button
              type="button"
              variant={!singleIsShe ? "default" : "outline"}
              size="sm"
              onClick={() => update("singleGender", "he")}
              className={!singleIsShe ? "bg-cyan-500 hover:bg-cyan-500/80" : ""}
            >Ele ♂</Button>
            <Button
              type="button"
              variant={singleIsShe ? "default" : "outline"}
              size="sm"
              onClick={() => update("singleGender", "she")}
              className={singleIsShe ? "bg-pink-500 hover:bg-pink-500/80" : ""}
            >Ela ♀</Button>
          </div>
        )}

        {isSingle ? (
          <div className="grid grid-cols-1 gap-3">
            {renderCard(singleIsShe ? "she" : "he")}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {renderCard("he")}
            {renderCard("she")}
          </div>
        )}

        <div className="space-y-1">
          <label className="text-xs text-white/70 font-semibold">SEUS INTERESSES:</label>
          <Textarea
            value={data.interests}
            maxLength={MAX_INTERESTS}
            onChange={(e) => update("interests", e.target.value.slice(0, MAX_INTERESTS))}
            placeholder="Conte um pouco do que vocês procuram..."
            className="bg-transparent border-white/20 text-white text-sm resize-none min-h-[70px]"
          />
          <div className="text-[10px] text-white/40 text-right">
            {data.interests.length}/{MAX_INTERESTS}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-2">
          <Button
            onClick={handleSave}
            disabled={saving || sending}
            variant="outline"
            className="bg-transparent border-white/30 text-white font-bold tracking-wider hover:bg-white/10"
          >
            <Save className="h-4 w-4 mr-1" />
            SALVAR
          </Button>
          <Button
            onClick={handleSend}
            disabled={sending || uploading}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold tracking-wider"
          >
            <Send className="h-4 w-4 mr-1" />
            {sending ? "ENVIANDO..." : "ENVIAR"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
