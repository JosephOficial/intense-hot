import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

const MAX_LENGTH = 500;

interface ProfileAboutProps {
  userId: string;
  bio?: string | null;
  isOwnProfile: boolean;
  editing: boolean;
  onEditingChange: (editing: boolean) => void;
  onSaved?: () => void;
}

/** Texto de divulgação do perfil: todos leem, só o dono edita. */
export function ProfileAbout({ userId, bio, isOwnProfile, editing, onEditingChange, onSaved }: ProfileAboutProps) {
  const { toast } = useToast();
  const [current, setCurrent] = useState(bio || "");
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => setCurrent(bio || ""), [bio]);
  useEffect(() => { if (editing) setDraft(current); }, [editing]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async () => {
    setSaving(true);
    const text = draft.trim();
    const { error } = await supabase.from("profiles").update({ bio: text || null }).eq("user_id", userId);
    setSaving(false);
    if (error) {
      toast({ title: "Não foi possível salvar", description: "Tente novamente em instantes.", variant: "destructive" });
      return;
    }
    setCurrent(text);
    onEditingChange(false);
    onSaved?.();
    toast({ title: "Divulgação atualizada" });
  };

  if (!current && !isOwnProfile) return null;

  return (
    <section className="mx-4 mt-4 rounded-lg border border-gray-800 bg-dark-lighter p-4">
      <div className="mb-1 flex items-center justify-between">
        <h3 className="font-semibold text-white">Sobre</h3>
        {isOwnProfile && (
          <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-gray-300" onClick={() => onEditingChange(true)}>
            <Pencil className="h-3.5 w-3.5" />Editar
          </Button>
        )}
      </div>
      <p className={`whitespace-pre-line break-words text-sm ${current ? "text-gray-200" : "text-gray-400"}`}>
        {current || "Conte quem você é e o que procura. Isso aparece no seu perfil e no Match."}
      </p>

      <Dialog open={editing} onOpenChange={onEditingChange}>
        <DialogContent className="w-[calc(100vw-1.5rem)] max-w-md rounded-lg">
          <DialogTitle>Editar divulgação</DialogTitle>
          <DialogDescription>Aparece no seu perfil e no Match.</DialogDescription>
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={MAX_LENGTH}
            rows={6}
            aria-label="Texto de divulgação"
            placeholder="Ex.: Casal de SP, adora festas, viagens e boa conversa."
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{draft.length}/{MAX_LENGTH}</span>
            <Button onClick={save} disabled={saving}>{saving ? "Salvando..." : "Salvar"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
