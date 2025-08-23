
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
import { safeGet, columnExists, safeUpdateProfile } from "@/utils/supabaseHelpers";

interface FormValues {
  fullName: string;
  age: string;
  city: string;
  state: string;
  isCouple: boolean;
  partnerName: string;
  partnerAge: string;
}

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
    const queryParams = new URLSearchParams(location.search);
    const code = queryParams.get('ref');
    if (code) {
      setReferralCode(code);
      checkReferralCode(code);
    }
  }, [location]);
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      age: "",
      city: "",
      state: "",
      isCouple: false,
      partnerName: "",
      partnerAge: "",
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
        // First check if the referral_code column exists
        const hasReferralCodeColumn = await columnExists('profiles', 'referral_code');
        
        if (!hasReferralCodeColumn) {
          setReferralError("Código de indicação não está disponível no momento");
          setReferralChecked(false);
          return;
        }
        
        // Simple fetch without complex type inference
        const supabaseUrl = "https://zghvcuigadcamheqnaxg.supabase.co";
        const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpnaHZjdWlnYWRjYW1oZXFuYXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzIyMTc2OTgsImV4cCI6MjA0Nzc5MzY5OH0.XYIGNBJhsacK9P_mBtG5jyyubTMoYDlFa84qdE6bp-I";
        
        const response = await fetch(
          `${supabaseUrl}/rest/v1/profiles?referral_code=eq.${encodeURIComponent(code)}&select=id&limit=1`,
          {
            headers: {
              'Authorization': `Bearer ${supabaseKey}`,
              'apikey': supabaseKey,
              'Accept': 'application/json',
            }
          }
        );
        
        const data = response.ok ? await response.json() : null;
        const error = !response.ok ? new Error(`HTTP ${response.status}`) : null;
      
      if (error || !data || data.length === 0) {
        setReferralError("Código de indicação inválido");
        setReferralChecked(false);
      } else {
        setReferralError("");
        setReferralChecked(true);
      }
    } catch (error) {
      console.error('Error checking referral code:', error);
      setReferralError("Erro ao verificar código");
      setReferralChecked(false);
    }
  };

  const generateReferralCode = async (): Promise<string> => {
    try {
      const hasReferralCodeColumn = await columnExists('profiles', 'referral_code');
      
      if (!hasReferralCodeColumn) {
        console.error('referral_code column does not exist');
        return '00';
      }
      
      const { count, error } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });
      
      if (error) {
        console.error('Error counting profiles:', error);
        return '00';
      }
      
      if (count === 0 || count === 1) {
        return '00';
      } else {
        const { data, error: queryError } = await supabase
          .from('profiles')
          .select('referral_code')
          .order('referral_code', { ascending: false })
          .limit(1);
          
        if (queryError || !data || data.length === 0) {
          return '01';
        }
        
        const highestCode = safeGet(data[0], 'referral_code', '00');
        if (!highestCode || !highestCode.match(/^\d+$/)) {
          return '01';
        }
        
        const codeNumber = parseInt(highestCode, 10);
        const nextCode = (codeNumber + 1).toString().padStart(2, '0');
        return nextCode;
      }
    } catch (error) {
      console.error('Error generating sequential code:', error);
      return '00';
    }
  };

  const onSubmit = async (values: FormValues) => {
    if (!user) {
      toast({
        title: "Erro",
        description: "Usuário não autenticado",
        variant: "destructive",
      });
      return;
    }

    try {
      // Check if columns exist
      const hasReferralCodeColumn = await columnExists('profiles', 'referral_code');
      const hasReferralsColumn = await columnExists('profiles', 'referrals');
      const hasReferredByColumn = await columnExists('profiles', 'referred_by');
      
      let referrerId = null;
      
      if (referralCode.trim() && hasReferralCodeColumn) {
        // Use same fetch approach to avoid TypeScript issues
        const supabaseUrl = "https://zghvcuigadcamheqnaxg.supabase.co";
        const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpnaHZjdWlnYWRjYW1oZXFuYXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzIyMTc2OTgsImV4cCI6MjA0Nzc5MzY5OH0.XYIGNBJhsacK9P_mBtG5jyyubTMoYDlFa84qdE6bp-I";
        
        try {
          const response = await fetch(
            `${supabaseUrl}/rest/v1/profiles?referral_code=eq.${encodeURIComponent(referralCode)}&select=id,referrals&limit=1`,
            {
              headers: {
                'Authorization': `Bearer ${supabaseKey}`,
                'apikey': supabaseKey,
                'Accept': 'application/json',
              }
            }
          );
          
          if (response.ok) {
            const referrerData = await response.json();
            if (referrerData && referrerData.length > 0) {
              const referrer = referrerData[0];
              referrerId = referrer.id;
              
              // Update referrer's count if the column exists
              if (hasReferralsColumn && referrerId) {
                const currentReferrals = referrer.referrals || 0;
                const newReferralCount = currentReferrals + 1;
                
                await safeUpdateProfile(referrerId, { referrals: newReferralCount });
              }
            }
          } else {
            toast({
              title: "Aviso",
              description: "Código de indicação inválido. Seu perfil será criado sem referência.",
              variant: "default",
            });
          }
        } catch (error) {
          toast({
            title: "Aviso",
            description: "Código de indicação inválido. Seu perfil será criado sem referência.",
            variant: "default",
          });
        }
      }

      const newReferralCode = hasReferralCodeColumn ? await generateReferralCode() : undefined;
      
      // Create the base profile data without referral fields
      const profileData: any = {
        id: user.id,
        user_id: user.id,
        full_name: values.fullName,
        avatar_url: avatar,
        age: parseInt(values.age),
        city: values.city,
        state: values.state,
        is_couple: values.isCouple,
        partner_name: values.partnerName,
        partner_age: values.partnerAge ? parseInt(values.partnerAge) : null,
        partner_avatar_url: partnerAvatar,
        marital_status: values.isCouple ? 'couple' : 'single',
      };
      
      // Add referral fields only if the columns exist
      if (hasReferralCodeColumn) {
        profileData.referral_code = newReferralCode;
      }
      
      if (hasReferralsColumn) {
        profileData.referrals = 0;
      }
      
      if (hasReferredByColumn && referrerId) {
        profileData.referred_by = referrerId;
      }

      const { error } = await supabase
        .from('profiles')
        .upsert(profileData);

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
