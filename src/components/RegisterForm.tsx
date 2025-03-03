import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useLocation } from "react-router-dom";
import { useUser } from "@supabase/auth-helpers-react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
} from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { AvatarUpload } from "./register/AvatarUpload";
import { PersonalInfoFields, formSchema } from "./register/PersonalInfoFields";
import { z } from "zod";

export function RegisterForm() {
  const [avatar, setAvatar] = useState<string | null>(null);
  const [partnerAvatar, setPartnerAvatar] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [referralCode, setReferralCode] = useState("");
  const [referralError, setReferralError] = useState("");
  const [referralChecked, setReferralChecked] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useUser();
  
  useEffect(() => {
    // Check for referral code in query params
    const queryParams = new URLSearchParams(location.search);
    const code = queryParams.get('ref');
    if (code) {
      setReferralCode(code);
      checkReferralCode(code);
    }
  }, [location]);
  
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

  const checkReferralCode = async (code: string) => {
    if (!code.trim()) {
      setReferralError("");
      setReferralChecked(false);
      return;
    }
    
    try {
      // First check if the column exists
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('id')
          .eq('referral_code', code)
          .single();
        
        if (error || !data) {
          setReferralError("Código de indicação inválido");
          setReferralChecked(false);
        } else {
          setReferralError("");
          setReferralChecked(true);
        }
      } catch (error) {
        // If there's an error, the column might not exist yet
        console.error('Error checking referral code, column might not exist yet:', error);
        setReferralError("Não foi possível verificar o código. Tente novamente mais tarde.");
        setReferralChecked(false);
      }
    } catch (error) {
      console.error('Error checking referral code:', error);
      setReferralError("Erro ao verificar código");
      setReferralChecked(false);
    }
  };

  const generateReferralCode = (): string => {
    // Generate a number between 0 and 100000000000
    const randomPart = Math.floor(Math.random() * 100000000000);
    // Pad with leading zeros to ensure it starts with 00 if small number
    return randomPart.toString().padStart(12, '0');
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
      // Check if the columns exist first
      let columnsExist = true;
      try {
        const { error } = await supabase.rpc('check_column_exists', { 
          table_name: 'profiles', 
          column_name: 'referral_code' 
        });
        if (error) {
          columnsExist = false;
          console.warn('Referral columns might not exist yet:', error);
        }
      } catch (error) {
        columnsExist = false;
        console.warn('Could not check if columns exist:', error);
      }
      
      // Check referral code if provided
      let referrerId = null;
      if (referralCode.trim() && columnsExist) {
        try {
          const { data: referrer } = await supabase
            .from('profiles')
            .select('id')
            .eq('referral_code', referralCode)
            .single();
          
          if (referrer) {
            referrerId = referrer.id;
            
            // Try to update referrer's referrals count
            try {
              await supabase
                .from('profiles')
                .update({ 
                  referrals: supabase.rpc('increment_referrals', { row_id: referrer.id })
                })
                .eq('id', referrer.id);
            } catch (error) {
              console.warn('Could not update referrals count, column might not exist yet:', error);
            }
          } else {
            toast({
              title: "Aviso",
              description: "Código de indicação inválido. Seu perfil será criado sem referência.",
              variant: "default",
            });
          }
        } catch (error) {
          console.warn('Error checking referral code, column might not exist yet:', error);
        }
      }

      // Generate a unique referral code for the new user
      const newReferralCode = generateReferralCode();
      
      // Create base profile data
      const profileData = {
        id: user.id,
        user_id: user.id,
        full_name: values.fullName,
        avatar_url: avatar,
        age: parseInt(values.age),
        city: values.city,
        state: values.state,
        is_couple: values.isCouple,
        partner_name: values.partnerName,
        partner_avatar_url: partnerAvatar,
        marital_status: values.isCouple ? 'couple' : 'single',
      };
      
      // Only add referral fields if the columns exist
      if (columnsExist) {
        try {
          const { error } = await supabase
            .from('profiles')
            .upsert({
              ...profileData,
              referral_code: newReferralCode,
              referrals: 0,
              referred_by: referrerId
            });
            
          if (error) {
            console.error('Error with referral fields, trying without them:', error);
            // Try without referral fields
            const { error: basicError } = await supabase
              .from('profiles')
              .upsert(profileData);
              
            if (basicError) throw basicError;
          }
        } catch (error) {
          // Try without referral fields as a fallback
          const { error: basicError } = await supabase
            .from('profiles')
            .upsert(profileData);
            
          if (basicError) throw basicError;
        }
      } else {
        // Just update the basic profile data without referral fields
        const { error } = await supabase
          .from('profiles')
          .upsert(profileData);
          
        if (error) throw error;
      }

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

        {/* Referral Code Field */}
        <div className="space-y-2">
          <FormLabel>Código de Indicação (opcional)</FormLabel>
          <div className="flex space-x-2">
            <Input
              value={referralCode}
              onChange={(e) => {
                setReferralCode(e.target.value);
                setReferralChecked(false);
                setReferralError("");
              }}
              onBlur={() => checkReferralCode(referralCode)}
              placeholder="Digite o código de quem te indicou"
              className={referralError ? "border-red-500" : referralChecked && referralCode ? "border-green-500" : ""}
            />
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => checkReferralCode(referralCode)}
              disabled={!referralCode.trim()}
            >
              Verificar
            </Button>
          </div>
          {referralError && (
            <p className="text-red-500 text-xs">{referralError}</p>
          )}
          {referralChecked && referralCode && !referralError && (
            <p className="text-green-500 text-xs">Código válido</p>
          )}
          <FormDescription>
            Se alguém te indicou, digite o código de indicação dessa pessoa aqui
          </FormDescription>
        </div>

        <Button type="submit" className="w-full" disabled={uploading}>
          {uploading ? "Enviando..." : "Atualizar Perfil"}
        </Button>
      </form>
    </Form>
  );
}
