import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreatorProfile } from "@/types/divulgacoes";
import { ExternalLink, Star, Users, MoreVertical, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { CreatorLinksDialog } from "./CreatorLinksDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

import { Link } from "react-router-dom";

interface CreatorCardProps {
  creator: CreatorProfile;
  position: number;
  onPurchase: () => void;
  onDelete?: () => void;
}

export function CreatorCard({ creator, position, onPurchase, onDelete }: CreatorCardProps) {
  const [showLinks, setShowLinks] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    checkOwnership();
  }, [creator.user_id]);

  const checkOwnership = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      setIsOwner(user?.id === creator.user_id);
    } catch (error) {
      console.error('Error checking ownership:', error);
    }
  };

  const handleDelete = async () => {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) {
        toast({
          title: "Erro",
          description: "Você precisa estar autenticado.",
          variant: "destructive",
        });
        return;
      }

      console.log('Attempting to delete creator profile:', {
        creatorId: creator.id,
        creatorUserId: creator.user_id,
        currentUserId: user.id,
        isOwner: creator.user_id === user.id
      });

      // First, clear the reference in profiles table to avoid FK constraint
      const { error: profileUpdateError } = await supabase
        .from('profiles')
        .update({ creator_profile_id: null })
        .eq('user_id', user.id);

      if (profileUpdateError) {
        console.error('Error clearing profile reference:', profileUpdateError);
      }

      // Delete creator profile (content_items will be deleted via CASCADE)
      const { data, error } = await supabase
        .from('creator_profiles')
        .delete()
        .eq('id', creator.id)
        .eq('user_id', user.id)
        .select('id');

      console.log('Delete result:', { data, error });

      if (error) throw error;

      if (!data || data.length === 0) {
        toast({
          title: "Nada para excluir",
          description: "Perfil não encontrado ou você não é o proprietário.",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Divulgação excluída",
        description: "Sua divulgação foi removida permanentemente.",
      });

      onDelete?.();
      setShowDeleteDialog(false);
    } catch (error) {
      console.error('Error deleting creator profile:', error);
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

  const getPositionColor = (pos: number) => {
    switch (pos) {
      case 1: return "bg-yellow-500";
      case 2: return "bg-green-500";
      case 3: return "bg-orange-500";
      case 4: return "bg-purple-500";
      default: return "bg-gray-500";
    }
  };

  return (
    <>
      <Link to={`/creator/${creator.id}`}>
        <Card className="relative overflow-hidden bg-gray-900 border-gray-800 hover:border-primary/50 transition-all duration-300">
          {/* Position Badge */}
          <div className={`absolute top-3 right-3 z-10 rounded-full w-8 h-8 flex items-center justify-center text-white font-bold text-sm ${getPositionColor(position)}`}>
            {position}°
          </div>

          {/* Owner Menu */}
          {isOwner && (
            <div className="absolute top-3 left-3 z-10">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 w-8 p-0 bg-black/50 hover:bg-black/70 text-white"
                    onClick={(e) => e.preventDefault()}
                  >
                    <MoreVertical size={14} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={(e) => {
                      e.preventDefault();
                      setShowDeleteDialog(true);
                    }}
                  >
                    <Trash2 size={14} className="mr-2" />
                    Excluir divulgação
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}

          {/* Preview Image/Video */}
          <div className="aspect-[4/5] relative overflow-hidden">
            {creator.preview_video_url ? (
              <video
                src={creator.preview_video_url}
                className="w-full h-full object-cover"
                autoPlay
                muted
                loop
                playsInline
              />
            ) : (
              <img
                src={creator.preview_image_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400"}
                alt={creator.display_name}
                className="w-full h-full object-cover"
              />
            )}
            
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            
            {/* Creator Info */}
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <h3 className="text-white font-bold text-lg mb-1">{creator.display_name}</h3>
              <p className="text-gray-300 text-sm mb-2">@{creator.username}</p>
              
              {/* Stats */}
              <div className="flex items-center gap-3 mb-3">
                {creator.rating > 0 && (
                  <div className="flex items-center gap-1">
                    <Star size={14} className="text-yellow-400 fill-current" />
                    <span className="text-white text-xs">{creator.rating.toFixed(1)}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Users size={14} className="text-gray-400" />
                  <span className="text-white text-xs">{creator.total_sales}</span>
                </div>
              </div>

              {/* Price and Actions */}
              <div className="flex items-center justify-between" onClick={(e) => e.preventDefault()}>
                <Badge variant="secondary" className="bg-primary/20 text-primary">
                  {formatPrice(creator.price_cents)}
                </Badge>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.preventDefault();
                      setShowLinks(true);
                    }}
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    <ExternalLink size={14} />
                  </Button>
                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.preventDefault();
                      onPurchase();
                    }}
                    className="bg-primary hover:bg-primary/90 text-white"
                  >
                    Comprar
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </Link>

      <CreatorLinksDialog
        creator={creator}
        open={showLinks}
        onOpenChange={setShowLinks}
      />

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta divulgação? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}