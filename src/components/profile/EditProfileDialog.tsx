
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
      // Verificar se o perfil existe
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('id, user_id')
        .eq('user_id', userId)
        .maybeSingle();

      if (!existingProfile) {
        toast({
          title: "Erro",
          description: "Perfil não encontrado. Por favor, complete o registro primeiro.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      const updateData = type === 'name' 
        ? { full_name: value }
        : { city: value };

      // Atualiza o perfil usando upsert para maior segurança
      const { error: profileError } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('user_id', userId);

      if (profileError) throw profileError;

      // Se for atualização de nome, atualiza também nas mensagens
      if (type === 'name') {
        // Primeiro, busca o perfil atualizado
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', userId)
          .single();

        if (profile) {
          // Atualiza as mensagens diretas
          await supabase
            .from('direct_messages')
            .update({ profile_data: profile })
            .eq('sender_id', userId);

          // Atualiza as mensagens de grupo
          await supabase
            .from('messages')
            .update({ profile_data: profile })
            .eq('user_id', userId);
        }
      }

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
