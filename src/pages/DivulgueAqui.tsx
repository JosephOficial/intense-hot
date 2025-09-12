import { useState } from "react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Upload, Image, Video, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

const DivulgueAqui = () => {
  const [formData, setFormData] = useState({
    displayName: "",
    username: "",
    bio: "",
    price: [700], // Em centavos, padrão R$7,00
    onlyfansUrl: "",
    privacyUrl: "",
    xvideosUrl: "",
    instagramUrl: "",
    telegramUrl: "",
  });
  
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [contentFiles, setContentFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleInputChange = (field: string, value: string | number[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePreviewUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validar tipo e tamanho do arquivo
      const isValidType = file.type.startsWith('image/') || file.type.startsWith('video/');
      const isValidSize = file.size <= 50 * 1024 * 1024; // 50MB max
      
      if (!isValidType) {
        toast({
          title: "Erro",
          description: "Apenas imagens e vídeos são permitidos.",
          variant: "destructive",
        });
        return;
      }
      
      if (!isValidSize) {
        toast({
          title: "Erro", 
          description: "Arquivo muito grande. Máximo 50MB.",
          variant: "destructive",
        });
        return;
      }
      
      setPreviewFile(file);
    }
  };

  const handleContentUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    
    // Validar arquivos
    const validFiles = files.filter(file => {
      const isValidType = file.type.startsWith('image/') || file.type.startsWith('video/');
      const isValidSize = file.size <= 100 * 1024 * 1024; // 100MB max
      return isValidType && isValidSize;
    });
    
    if (validFiles.length !== files.length) {
      toast({
        title: "Atenção",
        description: "Alguns arquivos foram removidos por não atenderem aos requisitos.",
        variant: "destructive",
      });
    }
    
    setContentFiles(prev => [...prev, ...validFiles]);
  };

  const uploadFile = async (file: File, path: string) => {
    const { data, error } = await supabase.storage
      .from('user-content')
      .upload(path, file);
      
    if (error) throw error;
    
    const { data: { publicUrl } } = supabase.storage
      .from('user-content')
      .getPublicUrl(path);
      
    return publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validações básicas
      if (!formData.displayName || !formData.username) {
        throw new Error("Nome de exibição e username são obrigatórios.");
      }

      if (!previewFile) {
        throw new Error("Uma prévia é obrigatória.");
      }

      // Verificar se username está disponível
      const { data: existingProfile } = await supabase
        .from('creator_profiles')
        .select('username')
        .eq('username', formData.username)
        .single();

      if (existingProfile) {
        throw new Error("Este username já está em uso.");
      }

      // Upload da prévia
      const previewPath = `creator-previews/${Date.now()}-${previewFile.name}`;
      const previewUrl = await uploadFile(previewFile, previewPath);

      // Upload dos conteúdos
      const contentUrls = [];
      for (const file of contentFiles) {
        const contentPath = `creator-content/${Date.now()}-${file.name}`;
        const contentUrl = await uploadFile(file, contentPath);
        contentUrls.push({
          url: contentUrl,
          type: file.type.startsWith('video/') ? 'video' : 'image',
        });
      }

      const currentUser = (await supabase.auth.getUser()).data.user;
      
      // Criar perfil de criador
      const { data: profile, error: profileError } = await supabase
        .from('creator_profiles')
        .insert({
          user_id: currentUser?.id,
          display_name: formData.displayName,
          username: formData.username,
          bio: formData.bio,
          price_cents: formData.price[0],
          preview_image_url: previewFile.type.startsWith('image/') ? previewUrl : null,
          preview_video_url: previewFile.type.startsWith('video/') ? previewUrl : null,
          onlyfans_url: formData.onlyfansUrl || null,
          privacy_url: formData.privacyUrl || null,
          xvideos_url: formData.xvideosUrl || null,
          instagram_url: formData.instagramUrl || null,
          telegram_url: formData.telegramUrl || null,
        })
        .select()
        .single();

      if (profileError) throw profileError;

      // Link the creator profile to the user's main profile
      if (currentUser) {
        await supabase
          .from('profiles')
          .update({ creator_profile_id: profile.id })
          .eq('user_id', currentUser.id);
      }

      // Criar itens de conteúdo
      for (const content of contentUrls) {
        await supabase
          .from('content_items')
          .insert({
            creator_id: profile.id,
            title: `Conteúdo de ${formData.displayName}`,
            content_url: content.url,
            content_type: content.type,
            is_preview: false,
          });
      }

      toast({
        title: "Sucesso!",
        description: "Seu perfil foi criado com sucesso!",
      });

      navigate('/divulgacoes');
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark pb-16">
      <Header title="Divulgue Aqui" />
      <ScrollArea className="h-[calc(100vh-120px)]">
        <div className="p-4 max-w-2xl mx-auto">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Informações Básicas */}
            <Card>
              <CardHeader>
                <CardTitle className="text-white">Informações Básicas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="displayName" className="text-white">Nome de Exibição *</Label>
                  <Input
                    id="displayName"
                    value={formData.displayName}
                    onChange={(e) => handleInputChange('displayName', e.target.value)}
                    placeholder="Como você quer aparecer"
                    className="bg-gray-800 border-gray-700 text-white"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="username" className="text-white">Username *</Label>
                  <Input
                    id="username"
                    value={formData.username}
                    onChange={(e) => handleInputChange('username', e.target.value)}
                    placeholder="@seuusername"
                    className="bg-gray-800 border-gray-700 text-white"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="bio" className="text-white">Bio</Label>
                  <Textarea
                    id="bio"
                    value={formData.bio}
                    onChange={(e) => handleInputChange('bio', e.target.value)}
                    placeholder="Conte um pouco sobre você..."
                    className="bg-gray-800 border-gray-700 text-white"
                    rows={3}
                  />
                </div>
                
                <div>
                  <Label className="text-white">Preço (R$ {(formData.price[0] / 100).toFixed(2)})</Label>
                  <Slider
                    value={formData.price}
                    onValueChange={(value) => handleInputChange('price', value)}
                    max={2000}
                    min={700}
                    step={100}
                    className="mt-2"
                  />
                  <div className="flex justify-between text-sm text-gray-400 mt-1">
                    <span>R$ 7,00</span>
                    <span>R$ 20,00</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Upload de Prévia */}
            <Card>
              <CardHeader>
                <CardTitle className="text-white">Prévia do Conteúdo *</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center">
                  <input
                    type="file"
                    accept="image/*,video/*"
                    onChange={handlePreviewUpload}
                    className="hidden"
                    id="preview-upload"
                  />
                  <label htmlFor="preview-upload" className="cursor-pointer">
                    <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <p className="text-white font-medium">Clique para fazer upload da prévia</p>
                    <p className="text-gray-400 text-sm mt-1">Imagem ou vídeo até 50MB</p>
                  </label>
                  {previewFile && (
                    <div className="mt-4 p-2 bg-gray-800 rounded text-white text-sm">
                      <div className="flex items-center justify-center space-x-2">
                        {previewFile.type.startsWith('video/') ? <Video size={16} /> : <Image size={16} />}
                        <span>{previewFile.name}</span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Upload de Conteúdos */}
            <Card>
              <CardHeader>
                <CardTitle className="text-white">Conteúdos Completos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center">
                  <input
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    onChange={handleContentUpload}
                    className="hidden"
                    id="content-upload"
                  />
                  <label htmlFor="content-upload" className="cursor-pointer">
                    <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <p className="text-white font-medium">Clique para fazer upload dos conteúdos</p>
                    <p className="text-gray-400 text-sm mt-1">Múltiplas imagens/vídeos até 100MB cada</p>
                  </label>
                  {contentFiles.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {contentFiles.map((file, index) => (
                        <div key={index} className="p-2 bg-gray-800 rounded text-white text-sm">
                          <div className="flex items-center justify-center space-x-2">
                            {file.type.startsWith('video/') ? <Video size={16} /> : <Image size={16} />}
                            <span>{file.name}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Links Externos */}
            <Card>
              <CardHeader>
                <CardTitle className="text-white">Links Externos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="onlyfans" className="text-white flex items-center space-x-2">
                    <ExternalLink size={16} />
                    <span>OnlyFans</span>
                  </Label>
                  <Input
                    id="onlyfans"
                    value={formData.onlyfansUrl}
                    onChange={(e) => handleInputChange('onlyfansUrl', e.target.value)}
                    placeholder="https://onlyfans.com/..."
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>
                
                <div>
                  <Label htmlFor="privacy" className="text-white flex items-center space-x-2">
                    <ExternalLink size={16} />
                    <span>Privacy</span>
                  </Label>
                  <Input
                    id="privacy"
                    value={formData.privacyUrl}
                    onChange={(e) => handleInputChange('privacyUrl', e.target.value)}
                    placeholder="https://privacy.com.br/..."
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>
                
                <div>
                  <Label htmlFor="xvideos" className="text-white flex items-center space-x-2">
                    <ExternalLink size={16} />
                    <span>Xvideos</span>
                  </Label>
                  <Input
                    id="xvideos"
                    value={formData.xvideosUrl}
                    onChange={(e) => handleInputChange('xvideosUrl', e.target.value)}
                    placeholder="https://xvideos.com/..."
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>
                
                <div>
                  <Label htmlFor="instagram" className="text-white flex items-center space-x-2">
                    <ExternalLink size={16} />
                    <span>Instagram</span>
                  </Label>
                  <Input
                    id="instagram"
                    value={formData.instagramUrl}
                    onChange={(e) => handleInputChange('instagramUrl', e.target.value)}
                    placeholder="https://instagram.com/..."
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>
                
                <div>
                  <Label htmlFor="telegram" className="text-white flex items-center space-x-2">
                    <ExternalLink size={16} />
                    <span>Telegram</span>
                  </Label>
                  <Input
                    id="telegram"
                    value={formData.telegramUrl}
                    onChange={(e) => handleInputChange('telegramUrl', e.target.value)}
                    placeholder="https://t.me/..."
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Botão de Salvar */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-primary-foreground hover:bg-primary-hover py-3 text-lg font-semibold"
            >
              {loading ? "Salvando..." : "Criar Perfil"}
            </Button>
          </form>
        </div>
      </ScrollArea>
      <BottomNav />
    </div>
  );
};

export default DivulgueAqui;