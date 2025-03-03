import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
} from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { AvatarUpload } from "./register/AvatarUpload";
import { PersonalInfoFields, formSchema } from "./register/PersonalInfoFields";
import { z } from "zod";

export function RegisterForm() {
  const [avatar, setAvatar] = useState<string | null>(null);
  const [partnerAvatar, setPartnerAvatar] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const user = useUser();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      age: "",
      city: "",
      state: "",
      isCouple: false,
      partnerName: "",
    },
  });

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>, isPartner = false) => {
    try {
      setUploading(true);
      const file = event.target.files?.[0];
      if (!file || !user) return;

      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/${crypto.randomUUID()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('user-content')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('user-content')
        .getPublicUrl(filePath);

      if (isPartner) {
        setPartnerAvatar(publicUrl);
      } else {
        setAvatar(publicUrl);
      }
      
      toast({
        title: "Sucesso",
        description: "Foto de perfil atualizada com sucesso",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao fazer upload da imagem",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) {
      toast({
        title: "Erro",
        description: "Usuário não autenticado",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          user_id: user.id,  // Added this line to set the user_id field
          full_name: values.fullName,
          avatar_url: avatar,
          age: parseInt(values.age),
          city: values.city,
          state: values.state,
          is_couple: values.isCouple,
          partner_name: values.partnerName,
          partner_avatar_url: partnerAvatar,
          marital_status: values.isCouple ? 'couple' : 'single'
        });

      if (error) throw error;

      toast({
        title: "Sucesso!",
        description: "Perfil atualizado com sucesso",
      });

      navigate('/perfil');
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao atualizar perfil",
        variant: "destructive",
      });
    }
  };

  const isCouple = form.watch("isCouple");

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex justify-center">
          <div className="flex space-x-4">
            <AvatarUpload
              avatar={avatar}
              uploading={uploading}
              onAvatarChange={handleAvatarChange}
            />
            {isCouple && (
              <AvatarUpload
                avatar={partnerAvatar}
                isPartner
                uploading={uploading}
                onAvatarChange={handleAvatarChange}
              />
            )}
          </div>
        </div>

        <FormField
          control={form.control}
          name="isCouple"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">
                  Perfil de Casal
                </FormLabel>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <PersonalInfoFields form={form} isCouple={isCouple} />

        <Button type="submit" className="w-full" disabled={uploading}>
          {uploading ? "Enviando..." : "Atualizar Perfil"}
        </Button>
      </form>
    </Form>
  );
}