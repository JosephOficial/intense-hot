import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CreatorProfile, ContentItem } from "@/types/divulgacoes";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Lock, Play, Image as ImageIcon, ArrowLeft, DollarSign } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface ContentPurchase {
  id: string;
  content_id?: string;
  creator_id: string;
  buyer_id: string;
  status: string;
  amount_cents: number;
  creator_share_cents: number;
  app_share_cents: number;
}

export default function CreatorContent() {
  const { creatorId } = useParams<{ creatorId: string }>();
  const navigate = useNavigate();
  const [creator, setCreator] = useState<CreatorProfile | null>(null);
  const [contents, setContents] = useState<ContentItem[]>([]);
  const [purchases, setPurchases] = useState<ContentPurchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreator, setIsCreator] = useState(false);
  const [creatorBalance, setCreatorBalance] = useState(0);

  useEffect(() => {
    if (creatorId) {
      fetchCreatorAndContent();
    }
  }, [creatorId]);

  const fetchCreatorAndContent = async () => {
    try {
      // Buscar perfil do criador
      const { data: creatorData, error: creatorError } = await supabase
        .from('creator_profiles')
        .select('*')
        .eq('id', creatorId)
        .single();

      if (creatorError) throw creatorError;
      setCreator(creatorData);

      // Verificar se o usuário atual é o criador
      const { data: { user } } = await supabase.auth.getUser();
      setIsCreator(user?.id === creatorData.user_id);

      // Buscar conteúdos do criador
      const { data: contentData, error: contentError } = await supabase
        .from('content_items')
        .select('*')
        .eq('creator_id', creatorId)
        .order('created_at', { ascending: false });

      if (contentError) throw contentError;
      setContents((contentData || []) as ContentItem[]);

      // Buscar compras do usuário atual (se não for o criador)
      if (user && user.id !== creatorData.user_id) {
        const { data: purchaseData } = await supabase
          .from('content_purchases')
          .select('*')
          .eq('creator_id', creatorId)
          .eq('buyer_id', user.id)
          .eq('status', 'completed');

        setPurchases(purchaseData || []);
      }

      // Se for o criador, buscar saldo
      if (user?.id === creatorData.user_id) {
        const { data: salesData } = await supabase
          .from('content_purchases')
          .select('creator_share_cents')
          .eq('creator_id', creatorId)
          .eq('status', 'completed');

        const totalBalance = salesData?.reduce((sum, sale) => sum + sale.creator_share_cents, 0) || 0;
        setCreatorBalance(totalBalance / 100); // Converter de centavos para reais
      }

    } catch (error) {
      console.error('Erro ao buscar dados:', error);
      toast.error('Erro ao carregar conteúdos');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchaseContent = async (contentId: string, price: number) => {
    try {
      const { data, error } = await supabase.functions.invoke('create-content-purchase', {
        body: {
          creator_id: creatorId,
          content_id: contentId,
          amount_cents: price
        }
      });

      if (error) throw error;

      if (data.payment_url) {
        window.open(data.payment_url, '_blank');
        toast.success('Compra iniciada! Complete o pagamento na nova aba.');
      }

    } catch (error) {
      console.error('Erro ao iniciar compra:', error);
      toast.error('Erro ao processar compra');
    }
  };

  const isContentPurchased = (contentId: string) => {
    return purchases.some(purchase => purchase.content_id === contentId);
  };

  const formatPrice = (cents: number) => {
    return `R$ ${(cents / 100).toFixed(2).replace('.', ',')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando conteúdos...</p>
        </div>
      </div>
    );
  }

  if (!creator) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Criador não encontrado</p>
          <Button onClick={() => navigate('/divulgacoes')} className="mt-4">
            Voltar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header title={creator.display_name} />
      
      <ScrollArea className="flex-1 pb-20">
        <div className="container mx-auto p-4 max-w-6xl">
          {/* Header do Criador */}
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/divulgacoes')}
              className="p-2"
            >
              <ArrowLeft size={20} />
            </Button>
            
            <div className="flex-1">
              <div className="flex items-center gap-4">
                <img
                  src={creator.preview_image_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"}
                  alt={creator.display_name}
                  className="w-16 h-16 rounded-full object-cover"
                />
                <div>
                  <h1 className="text-2xl font-bold text-foreground">{creator.display_name}</h1>
                  <p className="text-muted-foreground">@{creator.username}</p>
                  {creator.bio && <p className="text-sm text-muted-foreground mt-1">{creator.bio}</p>}
                </div>
              </div>
            </div>

            {/* Saldo do Criador */}
            {isCreator && (
              <Card className="p-4 bg-primary/10 border-primary/20">
                <div className="flex items-center gap-2">
                  <DollarSign size={16} className="text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Seu Saldo</p>
                    <p className="font-bold text-primary">R$ {creatorBalance.toFixed(2).replace('.', ',')}</p>
                  </div>
                </div>
              </Card>
            )}
          </div>

          {/* Grid de Conteúdos */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {contents.map((content) => {
              const isPurchased = isContentPurchased(content.id);
              const canView = isCreator || content.is_preview || isPurchased;

              return (
                <Card key={content.id} className="relative overflow-hidden bg-gray-900 border-gray-800 hover:border-primary/50 transition-all duration-300">
                  <div className="aspect-[4/5] relative overflow-hidden">
                    {/* Conteúdo */}
                    {content.content_type === 'video' ? (
                      <video
                        src={canView ? content.content_url : undefined}
                        className="w-full h-full object-cover"
                        muted
                        poster={content.content_type === 'video' ? undefined : content.content_url}
                      />
                    ) : (
                      <img
                        src={canView ? content.content_url : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400"}
                        alt={content.title}
                        className="w-full h-full object-cover"
                      />
                    )}

                    {/* Overlay com cadeado para conteúdo pago */}
                    {!canView && (
                      <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
                        <div className="text-center">
                          <Lock size={48} className="text-white mb-4 mx-auto" />
                          <p className="text-white font-semibold mb-2">Conteúdo Bloqueado</p>
                          <Badge variant="secondary" className="bg-primary/20 text-primary mb-4">
                            {formatPrice(creator.price_cents)}
                          </Badge>
                          <Button
                            onClick={() => handlePurchaseContent(content.id, creator.price_cents)}
                            className="bg-primary hover:bg-primary/90 text-white"
                          >
                            Comprar Acesso
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Badge de tipo de conteúdo */}
                    <div className="absolute top-2 left-2">
                      {content.content_type === 'video' ? (
                        <Badge variant="secondary" className="bg-red-500/80 text-white">
                          <Play size={12} className="mr-1" />
                          Vídeo
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-blue-500/80 text-white">
                          <ImageIcon size={12} className="mr-1" />
                          Foto
                        </Badge>
                      )}
                    </div>

                    {/* Badge de preview */}
                    {content.is_preview && (
                      <div className="absolute top-2 right-2">
                        <Badge variant="secondary" className="bg-green-500/80 text-white">
                          Preview
                        </Badge>
                      </div>
                    )}

                    {/* Badge de comprado */}
                    {isPurchased && !isCreator && (
                      <div className="absolute bottom-2 right-2">
                        <Badge variant="secondary" className="bg-green-500/80 text-white">
                          Comprado
                        </Badge>
                      </div>
                    )}
                  </div>

                  {/* Informações do conteúdo */}
                  <div className="p-4">
                    <h3 className="font-semibold text-white mb-1">{content.title}</h3>
                    {content.description && (
                      <p className="text-gray-400 text-sm">{content.description}</p>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Mensagem quando não há conteúdos */}
          {contents.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Nenhum conteúdo disponível</p>
              {isCreator && (
                <Button
                  onClick={() => navigate('/divulgue-aqui')}
                  className="mt-4"
                >
                  Adicionar Conteúdo
                </Button>
              )}
            </div>
          )}
        </div>
      </ScrollArea>

      <BottomNav />
    </div>
  );
}