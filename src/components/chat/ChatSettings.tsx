import { useState } from "react";
import { Input } from "@/components/ui/input";
import { SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "../ui/use-toast";

export function ChatSettings() {
  const [backgroundImage, setBackgroundImage] = useState<string>("");
  const { toast } = useToast();

  const handleBackgroundChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `chat-backgrounds/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('chat-media')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('chat-media')
          .getPublicUrl(filePath);

        setBackgroundImage(publicUrl);
        
        toast({
          title: "Sucesso",
          description: "Imagem de fundo atualizada com sucesso!",
        });
      } catch (error) {
        console.error('Error uploading background:', error);
        toast({
          title: "Erro",
          description: "Falha ao atualizar imagem de fundo",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <>
      <SheetHeader>
        <SheetTitle>Configurações do Chat</SheetTitle>
      </SheetHeader>
      <div className="mt-6">
        <label className="block text-sm font-medium mb-2">
          Imagem de Fundo
        </label>
        <Input
          type="file"
          accept="image/*"
          onChange={handleBackgroundChange}
          className="w-full"
        />
        {backgroundImage && (
          <div className="mt-4">
            <img 
              src={backgroundImage} 
              alt="Preview" 
              className="w-full h-32 object-cover rounded-lg"
            />
          </div>
        )}
      </div>
    </>
  );
}