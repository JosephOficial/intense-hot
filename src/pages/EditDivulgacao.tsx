import { useState, useEffect } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Trash2, Edit, Star, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { CreatorProfile } from "@/types/divulgacoes";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const EditDivulgacao = () => {
  const [creatorProfile, setCreatorProfile] = useState<CreatorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const user = useUser();

  useEffect(() => {
    if (user) {
      fetchCreatorProfile();
    }
  }, [user]);

  const fetchCreatorProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('creator_profiles')
        .select('*')
        .eq('user_id', user?.id)
        .maybeSingle();

      if (error) throw error;
      setCreatorProfile(data);
    } catch (error) {
      console.error('Error fetching creator profile:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar sua divulgação.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async () => {
    if (!creatorProfile) return;

    try {
      const newStatus = !creatorProfile.is_active;
      const { error } = await supabase
        .from('creator_profiles')
        .update({ is_active: newStatus })
        .eq('id', creatorProfile.id);

      if (error) throw error;

      setCreatorProfile(prev => prev ? { ...prev, is_active: newStatus } : null);

      toast({
        title: newStatus ? "Divulgação ativada!" : "Divulgação desativada!",
        description: newStatus ? 
          "Sua divulgação está visível novamente." : 
          "Sua divulgação foi ocultada temporariamente.",
      });
    } catch (error) {
      console.error('Error toggling profile status:', error);
      toast({
        title: "Erro",
        description: "Não foi possível alterar o status da divulgação.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (!creatorProfile || !user) return;

    try {
      // First, clear the reference in profiles table to avoid FK constraint
      const { error: profileUpdateError } = await supabase
        .from('profiles')
        .update({ creator_profile_id: null })
        .eq('user_id', user.id);

      if (profileUpdateError) {
        console.error('Error clearing profile reference:', profileUpdateError);
      }

      // Delete creator profile (content_items will be deleted via CASCADE)
      const { error } = await supabase
        .from('creator_profiles')
        .delete()
        .eq('id', creatorProfile.id)
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: "Divulgação excluída!",
        description: "Sua divulgação foi removida permanentemente.",
      });

      setCreatorProfile(null);
    } catch (error) {
      console.error('Error deleting profile:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir a divulgação.",
        variant: "destructive",
      });
    }
  };

  const formatPrice = (cents: number) => {
    return `R$ ${(cents / 100).toFixed(2).replace('.', ',')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark pb-16">
        <Header title="Editar Divulgação" />
        <div className="flex items-center justify-center h-64">
          <div className="text-white">Carregando...</div>
        </div>
        <BottomNav />
      </div>
    );
  }

  if (!creatorProfile) {
    return (
      <div className="min-h-screen bg-dark pb-16">
        <Header title="Editar Divulgação" />
        <div className="flex flex-col items-center justify-center h-64 text-center p-6">
          <div className="text-white text-xl mb-4">Você ainda não possui uma divulgação</div>
          <Button 
            onClick={() => window.location.href = '/divulgue-aqui'}
            className="bg-primary hover:bg-primary/90 text-white"
          >
            Criar Divulgação
          </Button>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark pb-16">
      <Header title="Editar Divulgação" />
      <ScrollArea className="h-[calc(100vh-120px)]">
        <div className="p-4 space-y-6">
          {/* Profile Preview */}
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  Sua Divulgação
                  <Badge variant={creatorProfile.is_active ? "default" : "secondary"}>
                    {creatorProfile.is_active ? "Ativa" : "Inativa"}
                  </Badge>
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-2"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="bg-gray-900 border-gray-800">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="text-white">Excluir Divulgação</AlertDialogTitle>
                      <AlertDialogDescription className="text-gray-300">
                        Tem certeza que deseja excluir sua divulgação? Esta ação não pode ser desfeita.
                        Todo seu conteúdo e histórico serão removidos permanentemente.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700">
                        Cancelar
                      </AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDelete}
                        className="bg-red-600 hover:bg-red-700 text-white"
                      >
                        Excluir Permanentemente
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="aspect-[4/5] relative overflow-hidden rounded-lg mb-4">
                {creatorProfile.preview_video_url ? (
                  <video
                    src={creatorProfile.preview_video_url}
                    className="w-full h-full object-cover"
                    autoPlay
                    muted
                    loop
                    playsInline
                  />
                ) : (
                  <img
                    src={creatorProfile.preview_image_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400"}
                    alt={creatorProfile.display_name}
                    className="w-full h-full object-cover"
                  />
                )}
                
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="text-white font-bold text-lg mb-1">{creatorProfile.display_name}</h3>
                  <p className="text-gray-300 text-sm mb-2">@{creatorProfile.username}</p>
                  
                  <div className="flex items-center gap-3 mb-3">
                    {creatorProfile.rating > 0 && (
                      <div className="flex items-center gap-1">
                        <Star size={14} className="text-yellow-400 fill-current" />
                        <span className="text-white text-xs">{creatorProfile.rating.toFixed(1)}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <Users size={14} className="text-gray-400" />
                      <span className="text-white text-xs">{creatorProfile.total_sales}</span>
                    </div>
                  </div>

                  <Badge variant="secondary" className="bg-primary/20 text-primary">
                    {formatPrice(creatorProfile.price_cents)}
                  </Badge>
                </div>
              </div>

              {creatorProfile.bio && (
                <div className="text-gray-300 text-sm mb-4">
                  {creatorProfile.bio}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="space-y-4">
            <Button
              onClick={handleToggleActive}
              variant="outline"
              className="w-full border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              <Edit className="mr-2 h-4 w-4" />
              {creatorProfile.is_active ? "Desativar Divulgação" : "Ativar Divulgação"}
            </Button>

            {/* Seção destacada para exclusão */}
            <Card className="bg-red-950/20 border-red-800/30">
              <CardContent className="pt-6">
                <div className="text-center space-y-3">
                  <div className="text-red-400 text-sm font-medium">
                    Zona de Perigo
                  </div>
                  <p className="text-gray-300 text-xs">
                    Excluir sua divulgação remove permanentemente todo o conteúdo
                  </p>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="destructive"
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 text-base"
                        size="lg"
                      >
                        <Trash2 className="mr-2 h-5 w-5" />
                        Excluir Divulgação Permanentemente
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="bg-gray-900 border-gray-800">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="text-white flex items-center gap-2">
                          <Trash2 className="h-5 w-5 text-red-500" />
                          Excluir Divulgação
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-gray-300">
                          <strong className="text-red-400">Atenção:</strong> Esta ação não pode ser desfeita.
                          <br /><br />
                          Ao confirmar, os seguintes dados serão removidos permanentemente:
                          <ul className="list-disc list-inside mt-2 space-y-1">
                            <li>Sua divulgação e todas as informações</li>
                            <li>Todo o conteúdo postado</li>
                            <li>Histórico de vendas e avaliações</li>
                          </ul>
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700">
                          Cancelar
                        </AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleDelete}
                          className="bg-red-600 hover:bg-red-700 text-white font-semibold"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Sim, Excluir Tudo
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Info Card */}
          <Card className="bg-gray-900 border-gray-800">
            <CardContent className="pt-6">
              <div className="text-gray-300 text-sm space-y-2">
                <p>• Para editar informações como nome, bio ou preço, você precisará criar uma nova divulgação</p>
                <p>• Desativar sua divulgação a tornará invisível para outros usuários temporariamente</p>
                <p>• <span className="text-red-400 font-medium">Excluir remove permanentemente</span> todo seu conteúdo e não pode ser desfeito</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </ScrollArea>
      <BottomNav />
    </div>
  );
};

export default EditDivulgacao;