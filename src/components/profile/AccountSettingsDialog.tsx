import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

interface AccountSettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  profile: {
    user_id: string;
    full_name: string;
    city?: string | null;
    phone?: string | null;
  };
  userEmail?: string;
  onUpdate?: () => void;
}

export function AccountSettingsDialog({ 
  isOpen, 
  onClose, 
  profile,
  userEmail,
  onUpdate 
}: AccountSettingsDialogProps) {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [radioVisible, setRadioVisible] = useState(() => {
    const saved = localStorage.getItem('radioVisible');
    return saved === null ? true : saved === 'true';
  });
  
  const [formData, setFormData] = useState({
    full_name: profile.full_name || '',
    city: profile.city || '',
    phone: profile.phone || '',
    email: userEmail || '',
  });

  const handleRadioToggle = (checked: boolean) => {
    setRadioVisible(checked);
    localStorage.setItem('radioVisible', checked.toString());
    toast({
      title: checked ? "Rádio ativada" : "Rádio desativada",
      description: checked ? "A rádio flutuante está visível" : "A rádio flutuante foi ocultada",
    });
    // Dispara evento customizado para o FloatingPlayButton escutar
    window.dispatchEvent(new CustomEvent('radioVisibilityChanged', { detail: { visible: checked } }));
  };

  // Atualizar email quando userEmail mudar
  useEffect(() => {
    if (userEmail) {
      setFormData(prev => ({ ...prev, email: userEmail }));
    }
  }, [userEmail]);

  const handleSave = async () => {
    try {
      setLoading(true);

      // Atualizar perfil
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: formData.full_name,
          city: formData.city,
          phone: formData.phone,
        })
        .eq('user_id', profile.user_id);

      if (profileError) throw profileError;

      // Se o email mudou, atualizar no auth
      if (formData.email !== userEmail) {
        const { error: emailError } = await supabase.auth.updateUser({
          email: formData.email,
        });

        if (emailError) throw emailError;

        toast({
          title: "Email atualizado",
          description: "Verifique seu novo email para confirmar a alteração",
        });
      }

      toast({
        title: "Sucesso",
        description: "Dados atualizados com sucesso",
      });

      onUpdate?.();
      onClose();
    } catch (error: any) {
      console.error('Erro ao atualizar dados:', error);
      toast({
        title: "Erro",
        description: error.message || "Falha ao atualizar dados",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      toast({
        title: "Logout",
        description: "Você foi desconectado com sucesso",
      });
      navigate("/login");
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao desconectar",
        variant: "destructive",
      });
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setLoading(true);
      
      // Deletar o perfil (o trigger cleanup_user_data vai cuidar do resto)
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('user_id', profile.user_id);

      if (error) throw error;

      toast({
        title: "Conta deletada",
        description: "Sua conta foi deletada com sucesso",
      });
      
      navigate("/login");
    } catch (error: any) {
      console.error('Erro ao deletar conta:', error);
      toast({
        title: "Erro",
        description: error.message || "Falha ao deletar conta",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setShowDeleteDialog(false);
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Minha Conta</DialogTitle>
            <DialogDescription>
              Gerencie suas informações pessoais e configurações da conta
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="full_name">Nome</Label>
              <Input
                id="full_name"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                placeholder="Seu nome"
              />
            </div>

            <div>
              <Label htmlFor="city">Cidade</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="Sua cidade"
              />
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="seu@email.com"
              />
            </div>

            <div>
              <Label htmlFor="phone">Telefone</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="(00) 00000-0000"
              />
            </div>

            <Button 
              onClick={handleSave} 
              disabled={loading}
              className="w-full"
            >
              {loading ? "Salvando..." : "Salvar Alterações"}
            </Button>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="radio-toggle">Rádio Flutuante</Label>
                <p className="text-sm text-muted-foreground">
                  Mostrar/ocultar o player de rádio
                </p>
              </div>
              <Switch
                id="radio-toggle"
                checked={radioVisible}
                onCheckedChange={handleRadioToggle}
              />
            </div>

            <Separator />

            <Button 
              onClick={handleLogout}
              variant="outline"
              className="w-full"
            >
              Sair
            </Button>

            <Button 
              onClick={() => setShowDeleteDialog(true)}
              variant="destructive"
              className="w-full"
            >
              Apagar Conta Definitivamente
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Isso irá deletar permanentemente sua conta
              e remover todos os seus dados dos nossos servidores.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteAccount}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Confirmar Exclusão
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
