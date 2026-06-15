import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Message } from "./types";
import { encodeMediaContent, parseMediaContent } from "./mediaCaption";

interface EditMessageDialogProps {
  message: Message | null;
  onClose: () => void;
  onSave: (newContent: string) => Promise<void>;
}

export function EditMessageDialog({ message, onClose, onSave }: EditMessageDialogProps) {
  const isMedia = message?.type === "image" || message?.type === "video";
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!message) return;
    if (isMedia) {
      const { caption } = parseMediaContent(message.content);
      setValue(caption);
    } else {
      setValue(message.content || "");
    }
  }, [message, isMedia]);

  if (!message) return null;

  const handleSave = async () => {
    setSaving(true);
    try {
      const newContent = isMedia
        ? encodeMediaContent(parseMediaContent(message.content).url, value.trim())
        : value.trim();
      if (!newContent && !isMedia) {
        onClose();
        return;
      }
      await onSave(newContent);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!!message} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="bg-dark border-gray-800 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white">
            {isMedia ? "Editar legenda" : "Editar mensagem"}
          </DialogTitle>
        </DialogHeader>
        <Textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          rows={4}
          maxLength={5000}
          className="bg-white/5 border-gray-800 text-white"
          placeholder={isMedia ? "Adicionar legenda..." : "Editar mensagem..."}
        />
        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button onClick={handleSave} disabled={saving}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
