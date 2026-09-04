import { useState } from "react";
import { Plus, X, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { useSavedAccounts, SavedAccount } from "@/hooks/useSavedAccounts";
import { useUser } from "@supabase/auth-helpers-react";

export function AccountSwitcher() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const user = useUser();
  const { accounts, saveAccount, removeAccount } = useSavedAccounts();
  
  const [open, setOpen] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [switching, setSwitching] = useState<string | null>(null);
  
  // Form para adicionar nova conta
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [addingAccount, setAddingAccount] = useState(false);

  // Encontrar a outra conta (não a atual)
  const getOtherAccount = (): SavedAccount | null => {
    if (!user || accounts.length === 0) return null;
    return accounts.find(acc => acc.user_id !== user.id) || null;
  };

  // Troca automática ao clicar no avatar - NÃO abre dialog
  const handleQuickSwitch = async (e: React.MouseEvent) => {
    // Se clicou no botão de adicionar (+), abrir dialog
    const target = e.target as HTMLElement;
    if (target.closest('[data-add-button]')) {
      return; // Deixa o dialog abrir
    }

    const otherAccount = getOtherAccount();
    
    if (!otherAccount) {
      // Não tem outra conta, abre o dialog normalmente
      return;
    }

    // Prevenir abertura do dialog
    e.preventDefault();
    e.stopPropagation();
    
    // Fazer a troca automática
    await handleSwitchAccount(otherAccount);
  };

  const handleSwitchAccount = async (account: SavedAccount) => {
    setSwitching(account.email);
    
    try {
      // Fazer logout da conta atual (apenas local, mantém sessões salvas)
      await supabase.auth.signOut({ scope: 'local' });

      // Restaurar a sessão salva da conta selecionada
      const { data, error } = await supabase.auth.setSession({
        access_token: account.access_token,
        refresh_token: account.refresh_token,
      });

      if (error || !data.session) {
        toast({
          title: "Erro ao trocar conta",
          description: "A sessão salva expirou. Faça login nessa conta novamente.",
          variant: "destructive",
        });
        removeAccount(account.email);
        return;
      }

      if (data.session) {
        toast({
          title: "Conta trocada!",
          description: `Logado como ${account.full_name || account.email}`,
        });
        setOpen(false);
        navigate('/');
        window.location.reload(); // Forçar refresh para limpar estado
      }
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message || "Falha ao trocar conta",
        variant: "destructive",
      });
    } finally {
      setSwitching(null);
    }
  };

  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingAccount(true);

    try {
      // Fazer logout temporário
      await supabase.auth.signOut();
      
      // Tentar login com as novas credenciais
      const { data, error } = await supabase.auth.signInWithPassword({
        email: newEmail,
        password: newPassword,
      });

      if (error) {
        toast({
          title: "Erro ao adicionar conta",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      if (data.user && data.session) {
        // Buscar perfil do usuário
        const { data: profile } = await supabase
          .from('profiles')
          .select('avatar_url, full_name')
          .eq('user_id', data.user.id)
          .single();

        // Salvar conta (tokens de sessão, nunca a senha)
        saveAccount({
          email: newEmail,
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
          user_id: data.user.id,
          avatar_url: profile?.avatar_url || undefined,
          full_name: profile?.full_name || undefined,
          savedAt: new Date().toISOString(),
        });

        toast({
          title: "Conta adicionada!",
          description: `${profile?.full_name || newEmail} foi salva para troca rápida`,
        });

        // Limpar form
        setNewEmail('');
        setNewPassword('');
        setShowAddForm(false);
        
        // Continuar logado na nova conta
        navigate('/');
        window.location.reload();
      }
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message || "Falha ao adicionar conta",
        variant: "destructive",
      });
    } finally {
      setAddingAccount(false);
    }
  };

  const handleRemoveAccount = (email: string) => {
    removeAccount(email);
    toast({
      title: "Conta removida",
      description: "A conta foi removida da lista de troca rápida",
    });
  };

  // Renderizar avatares sobrepostos + botão de adicionar
  const renderTriggerButton = () => {
    // Mostrar até 2 avatares das contas salvas
    const displayAccounts = accounts.slice(0, 2);
    const otherAccount = getOtherAccount();
    
    return (
      <button 
        className="flex items-center"
        onClick={handleQuickSwitch}
      >
        {/* Avatares sobrepostos - clicável para troca rápida */}
        <div className="flex items-center">
          {displayAccounts.map((account, index) => (
            <Avatar
              key={account.email}
              className={`h-11 w-11 border-2 border-background ring-2 ring-primary/50 cursor-pointer hover:ring-primary transition-all ${
                index > 0 ? '-ml-4' : ''
              } ${switching === account.email ? 'opacity-50' : ''}`}
              style={{ zIndex: displayAccounts.length - index }}
              title={`Clique para trocar para ${account.full_name || account.email}`}
            >
              <AvatarImage src={account.avatar_url} />
              <AvatarFallback className="bg-primary text-primary-foreground text-sm font-semibold">
                {account.full_name?.slice(0, 1).toUpperCase() || account.email.slice(0, 1).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          ))}
          
          {/* Botão de adicionar (+) - abre o dialog */}
          <div
            data-add-button
            className={`h-11 w-11 rounded-full bg-muted/80 flex items-center justify-center border-2 border-background hover:bg-muted transition-colors cursor-pointer ${
              displayAccounts.length > 0 ? '-ml-4' : ''
            }`}
            style={{ zIndex: 0 }}
            title="Adicionar conta"
          >
            <Plus className="h-5 w-5 text-muted-foreground" />
          </div>
        </div>
        
        {/* Loading indicator */}
        {switching && (
          <Loader2 className="h-4 w-4 animate-spin ml-2 text-primary" />
        )}
      </button>
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {renderTriggerButton()}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Trocar Conta
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Lista de contas salvas */}
          {accounts.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Contas salvas</Label>
              {accounts.map((account) => (
                <div
                  key={account.email}
                  className={`flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors ${
                    account.user_id === user?.id 
                      ? 'bg-primary/10 border border-primary/30' 
                      : 'bg-muted/50'
                  }`}
                >
                  <button
                    onClick={() => handleSwitchAccount(account)}
                    disabled={switching !== null || account.user_id === user?.id}
                    className="flex items-center gap-3 flex-1"
                  >
                    <Avatar className="h-12 w-12 ring-2 ring-primary/30">
                      <AvatarImage src={account.avatar_url} />
                      <AvatarFallback className="bg-primary text-primary-foreground text-lg font-semibold">
                        {account.full_name?.slice(0, 2).toUpperCase() || account.email.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-left">
                      <p className="font-medium">
                        {account.full_name || 'Usuário'}
                        {account.user_id === user?.id && (
                          <span className="ml-2 text-xs text-primary">(atual)</span>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">{account.email}</p>
                    </div>
                    {switching === account.email && (
                      <Loader2 className="h-4 w-4 animate-spin ml-auto" />
                    )}
                  </button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveAccount(account.email)}
                    className="h-8 w-8 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Formulário para adicionar nova conta */}
          {showAddForm ? (
            <form onSubmit={handleAddAccount} className="space-y-4 border-t pt-4">
              <div className="flex items-center justify-between">
                <Label>Adicionar nova conta</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowAddForm(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="space-y-2">
                <Input
                  type="email"
                  placeholder="Email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Input
                  type="password"
                  placeholder="Senha"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
              
              <Button type="submit" className="w-full" disabled={addingAccount}>
                {addingAccount ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  'Adicionar e Entrar'
                )}
              </Button>
            </form>
          ) : (
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setShowAddForm(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Conta
            </Button>
          )}

          <p className="text-xs text-muted-foreground text-center">
            As credenciais são salvas apenas neste dispositivo
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}