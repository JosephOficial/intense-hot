
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface EditProfileDialogProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'name' | 'location';
  currentValue: string;
  userId: string;
  onSuccess: () => void;
}

export function EditProfileDialog({
  isOpen,
  onClose,
  type,
  currentValue,
  userId,
  onSuccess,
}: EditProfileDialogProps) {
  const [value, setValue] = useState(currentValue);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const updateData = type === 'name' 
        ? { full_name: value }
        : { city: value };

      const { error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('user_id', userId);

      if (error) throw error;

      toast({
        title: "Sucesso",
        description: `${type === 'name' ? 'Nome' : 'Cidade'} atualizado com sucesso`,
      });
      
      onSuccess();
      onClose();
    } catch (error) {
      toast({
        title: "Erro",
        description: `Erro ao atualizar ${type === 'name' ? 'nome' : 'cidade'}`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-dark border-gray-800">
        <DialogHeader>
          <DialogTitle className="text-white">
            {type === 'name' ? 'Atualizar Nome' : 'Atualizar Cidade'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={type === 'name' ? 'Digite seu nome' : 'Digite sua cidade'}
            className="bg-dark-lighter text-white border-gray-800"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="bg-dark-lighter text-white border-gray-800"
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
