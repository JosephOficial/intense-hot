import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface CouplePresentationData {
  photoUrl: string;
  heName: string;
  heAge: string;
  heOrientation: string;
  sheName: string;
  sheAge: string;
  sheOrientation: string;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  userId: string;
  onSend: (content: string, type: string) => Promise<void>;
}

const ORIENTATIONS = [
  "Hetero",
  "Bissexual",
  "Homossexual",
  "Pansexual",
  "Curioso(a)",
];

const STORAGE_KEY = (uid: string) => `couple-presentation-${uid}`;

export function CouplePresentationDialog({ open, onOpenChange, groupId, userId, onSend }: Props) {
  const [data, setData] = useState<CouplePresentationData>({
    photoUrl: "",
    heName: "",
    heAge: "",
    heOrientation: "",
    sheName: "",
    sheAge: "",
    sheOrientation: "",
  });
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && userId) {
      const saved = localStorage.getItem(STORAGE_KEY(userId));
      if (saved) {
        try {
          setData(JSON.parse(saved));
        } catch {}
      }
    }
  }, [open, userId]);

  const update = (k: keyof CouplePresentationData, v: string) =>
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
    } catch (err: any) {
      toast.error("Erro ao enviar foto");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSave = async () => {
    if (!data.heName || !data.sheName) {
      toast.error("Preencha os nomes");
      return;
    }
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-dark-lighter border-white/10 p-5">
        <DialogTitle className="text-center text-xl font-bold tracking-wider text-white">
          APRESENTAÇÃO DO CASAL
        </DialogTitle>

        {/* Photo */}
        <div className="flex justify-center my-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="relative w-40 h-40 rounded-2xl overflow-hidden flex items-center justify-center"
            style={{
              background:
                "linear-gradient(135deg, #d8d8d8 0%, #f5f5f5 25%, #b8b8b8 50%, #f5f5f5 75%, #d8d8d8 100%)",
              boxShadow: "0 8px 24px rgba(0,0,0,0.4), inset 0 0 30px rgba(0,0,0,0.1)",
            }}
          >
            {data.photoUrl ? (
              <img src={data.photoUrl} alt="Casal" className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center text-black/80">
                <Plus className="h-8 w-8" />
                <span className="text-xs font-bold mt-1">ADICIONAR FOTO</span>
              </div>
            )}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhoto}
          />
        </div>

        {/* Cards */}
        <div className="grid grid-cols-2 gap-3">
          {/* Ele */}
          <div
            className="rounded-xl p-3 space-y-2 border"
            style={{
              borderColor: "#22d3ee",
              boxShadow: "0 0 12px rgba(34,211,238,0.4), inset 0 0 12px rgba(34,211,238,0.15)",
            }}
          >
            <div className="text-center font-bold text-cyan-300">Ele (♂)</div>
            <Input
              placeholder="🤴 Nome"
              value={data.heName}
              onChange={(e) => update("heName", e.target.value)}
              className="bg-transparent border-cyan-500/40 text-white text-xs h-8"
            />
            <Input
              placeholder="🔞 Idade"
              type="number"
              value={data.heAge}
              onChange={(e) => update("heAge", e.target.value)}
              className="bg-transparent border-cyan-500/40 text-white text-xs h-8"
            />
            <Select value={data.heOrientation} onValueChange={(v) => update("heOrientation", v)}>
              <SelectTrigger className="bg-transparent border-cyan-500/40 text-white text-xs h-8">
                <SelectValue placeholder="🌈 Orientação" />
              </SelectTrigger>
              <SelectContent>
                {ORIENTATIONS.map((o) => (
                  <SelectItem key={o} value={o}>{o}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Ela */}
          <div
            className="rounded-xl p-3 space-y-2 border"
            style={{
              borderColor: "#f43f5e",
              boxShadow: "0 0 12px rgba(244,63,94,0.4), inset 0 0 12px rgba(244,63,94,0.15)",
            }}
          >
            <div className="text-center font-bold text-pink-300">Ela (♀)</div>
            <Input
              placeholder="👑 Nome"
              value={data.sheName}
              onChange={(e) => update("sheName", e.target.value)}
              className="bg-transparent border-pink-500/40 text-white text-xs h-8"
            />
            <Input
              placeholder="🔞 Idade"
              type="number"
              value={data.sheAge}
              onChange={(e) => update("sheAge", e.target.value)}
              className="bg-transparent border-pink-500/40 text-white text-xs h-8"
            />
            <Select value={data.sheOrientation} onValueChange={(v) => update("sheOrientation", v)}>
              <SelectTrigger className="bg-transparent border-pink-500/40 text-white text-xs h-8">
                <SelectValue placeholder="🌈 Orientação" />
              </SelectTrigger>
              <SelectContent>
                {ORIENTATIONS.map((o) => (
                  <SelectItem key={o} value={o}>{o}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          onClick={handleSave}
          disabled={sending || uploading}
          className="w-full mt-4 bg-transparent border border-white/30 text-white font-bold tracking-wider hover:bg-white/10"
        >
          {sending ? "ENVIANDO..." : "SALVAR APRESENTAÇÃO"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
