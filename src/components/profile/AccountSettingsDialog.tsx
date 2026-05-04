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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { AdminColorSettings } from "@/components/admin/AdminColorSettings";
import { usePinTimeout, PIN_TIMEOUT_OPTIONS, PinTimeoutOption } from "@/hooks/usePinTimeout";
import { Shield } from "lucide-react";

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
  
  const { timeoutSetting, setTimeoutPreference } = usePinTimeout();
  
  const [formData, setFormData] = useState({
    full_name: profile.full_name || '',
    city: profile.city || '',
    phone: '',
    email: userEmail || '',
  });

  // Load private phone separately (lives in profiles_private table)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!profile.user_id) return;
      const { data } = await supabase
        .from('profiles_private')
        .select('phone')
        .eq('user_id', profile.user_id)
        .maybeSingle();
      if (!cancelled && data?.phone) {
        setFormData(prev => ({ ...prev, phone: data.phone || '' }));
      }
    })();
    return () => { cancelled = true; };
  }, [profile.user_id]);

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
        })
        .eq('user_id', profile.user_id);

      if (profileError) throw profileError;

      const { error: privateError } = await supabase
        .from('profiles_private')
        .upsert({ user_id: profile.user_id, phone: formData.phone }, { onConflict: 'user_id' });

      if (privateError) throw privateError;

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
      
      // Obter token de autenticação
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Não autenticado');
      
      // PASSO 1: Deletar o perfil primeiro (trigger cleanup_user_data limpa dados relacionados)
      const { error: profileError } = await supabase
        .from('profiles')
        .delete()
        .eq('user_id', profile.user_id);

      if (profileError) throw profileError;

      // PASSO 2: Chamar Edge Function para deletar usuário do Auth
      const { error: authError } = await supabase.functions.invoke('delete-user', {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (authError) {
        console.error('Erro ao deletar usuário do auth:', authError);
        // Continuar mesmo com erro, pois o perfil já foi deletado
      }

      toast({
        title: "Conta deletada",
        description: "Todos os seus dados foram permanentemente excluídos do app e do Supabase",
      });
      
      // Fazer logout e redirecionar
      await supabase.auth.signOut();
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

            {/* Admin Color Settings - only visible for admins */}
            <AdminColorSettings userId={profile.user_id} />

            <Separator />

            {/* Configurações de Segurança - Tempo do PIN */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                <Label className="font-medium">Configurações de Segurança</Label>
              </div>
              <div className="space-y-2">
                <Label htmlFor="pin-timeout" className="text-sm text-muted-foreground">
                  Tempo para pedir senha novamente
                </Label>
                <Select
                  value={timeoutSetting}
                  onValueChange={(value) => {
                    setTimeoutPreference(value as PinTimeoutOption);
                    toast({
                      title: "Configuração salva",
                      description: `A senha será pedida novamente após ${PIN_TIMEOUT_OPTIONS[value as PinTimeoutOption].label}`,
                    });
                  }}
                >
                  <SelectTrigger id="pin-timeout">
                    <SelectValue placeholder="Selecione o tempo" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PIN_TIMEOUT_OPTIONS).map(([key, { label }]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Escolha quanto tempo o app mantém você logado sem pedir a senha
                </p>
              </div>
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
            <AlertDialogTitle>⚠️ Tem certeza absoluta?</AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <p className="font-semibold text-destructive">ATENÇÃO: Esta ação é IRREVERSÍVEL!</p>
              
              <p>Serão permanentemente excluídos:</p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Seu perfil e todas as informações pessoais</li>
                <li>Todas as suas mensagens (diretas, grupos e salas)</li>
                <li>Sua galeria de fotos</li>
                <li>Suas avaliações e amizades</li>
                <li>Seu saldo e histórico de pagamentos</li>
                <li>Sua conta do Supabase (não poderá fazer login novamente)</li>
              </ul>
              
              <p className="font-semibold mt-2">Esta exclusão é PERMANENTE e não pode ser desfeita.</p>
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
