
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
      
      // @ts-ignore
      const response = await supabase
        .from('profiles')
        .select('id')
        .eq('referral_code', code)
        .single();
      
      if (response.error || !response.data) {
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
    console.log('Form submitted with values:', values);
    
    if (!user) {
      console.error('User not authenticated');
      toast({
        title: "Erro",
        description: "Usuário não autenticado",
        variant: "destructive",
      });
      return;
    }

    console.log('User authenticated:', user.id);

    try {
      // Check if columns exist
      const hasReferralCodeColumn = await columnExists('profiles', 'referral_code');
      const hasReferralsColumn = await columnExists('profiles', 'referrals');
      const hasReferredByColumn = await columnExists('profiles', 'referred_by');
      
      let referrerId = null;
      
      if (referralCode.trim() && hasReferralCodeColumn) {
        const { data: referrer, error } = await supabase
          .from('profiles')
          .select('id, referrals')
          .eq('referral_code', referralCode)
          .single();
        
        if (error) {
          toast({
            title: "Aviso",
            description: "Código de indicação inválido. Seu perfil será criado sem referência.",
            variant: "default",
          });
        } else if (referrer) {
          referrerId = safeGet(referrer, 'id', null);
          
          // Update referrer's count if the column exists
          if (hasReferralsColumn && referrerId) {
            const currentReferrals = safeGet(referrer, 'referrals', 0);
            const newReferralCount = currentReferrals + 1;
            
            await safeUpdateProfile(referrerId, { referrals: newReferralCount });
          }
        }
      }

      const newReferralCode = hasReferralCodeColumn ? await generateReferralCode() : undefined;
      
      // Create the base profile data without referral fields
      const profileData: any = {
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

      console.log('Creating profile with data:', profileData);
      
      // Ensure single profile per user: update if exists, else insert
      const { data: existing, error: existingError } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', user.id)
        .limit(1);

      if (existingError) {
        console.error('Existing profile check error:', existingError);
      }

      let mutationError: any = null;

      if (Array.isArray(existing) && existing.length > 0) {
        const { error: updErr } = await supabase
          .from('profiles')
          .update(profileData)
          .eq('user_id', user.id);
        mutationError = updErr || null;
      } else {
        const { error: insErr } = await supabase
          .from('profiles')
          .insert(profileData);
        mutationError = insErr || null;
      }

      if (mutationError) {
        console.error('Profile save error:', mutationError);
        throw mutationError;
      }
      
      console.log('Profile created successfully');

      toast({
        title: "Sucesso!",
        description: "Perfil criado com sucesso",
      });

      // Aguardar um momento para garantir que o perfil foi criado
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Redirecionar para tela de pagamento
      navigate('/payment');
    } catch (error) {
      console.error('Form submission error:', error);
      toast({
        title: "Erro",
        description: error instanceof Error ? error.message : "Falha ao criar perfil",
        variant: "destructive",
      });
    }
  };

  const isCouple = form.watch("isCouple");

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {/* Avatar Section */}
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-foreground mb-2">Foto de Perfil</h3>
            <p className="text-sm text-muted-foreground">Adicione sua foto para personalizar seu perfil</p>
          </div>
          <div className="flex justify-center gap-6">
            <div className="text-center space-y-2">
              <AvatarUpload
                avatar={avatar}
                uploading={uploading}
                onAvatarChange={handleAvatarChange}
              />
              <p className="text-xs text-muted-foreground">Você</p>
            </div>
            {isCouple && (
              <div className="text-center space-y-2">
                <AvatarUpload
                  avatar={partnerAvatar}
                  isPartner
                  uploading={uploading}
                  onAvatarChange={handleAvatarChange}
                />
                <p className="text-xs text-muted-foreground">Parceiro(a)</p>
              </div>
            )}
          </div>
        </div>

        {/* Couple Toggle */}
        <FormField
          control={form.control}
          name="isCouple"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-xl border border-border/50 bg-dark/30 p-5 hover:border-primary/30 transition-all">
              <div className="space-y-0.5">
                <FormLabel className="text-base font-medium">
                  💑 Perfil de Casal
                </FormLabel>
                <p className="text-sm text-muted-foreground">
                  Ative se deseja criar um perfil compartilhado
                </p>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  className="data-[state=checked]:bg-primary"
                />
              </FormControl>
            </FormItem>
          )}
        />

        {/* Personal Info Section */}
        <div className="space-y-4">
          <div className="text-center mb-4">
            <h3 className="text-lg font-semibold text-foreground">Informações Pessoais</h3>
          </div>
          <PersonalInfoFields form={form} isCouple={isCouple} />
        </div>

        {/* Referral Section */}
        <div className="space-y-3 p-5 rounded-xl bg-dark/30 border border-border/50">
          <div className="flex items-center gap-2">
            <span className="text-lg">🎁</span>
            <FormLabel className="text-base font-medium">Código de Indicação</FormLabel>
          </div>
          <div className="flex gap-2">
            <Input
              value={referralCode}
              onChange={(e) => {
                setReferralCode(e.target.value);
                setReferralChecked(false);
                setReferralError("");
              }}
              onBlur={() => checkReferralCode(referralCode)}
              placeholder="Digite o código (opcional)"
              className={`flex-1 ${referralError ? "border-destructive focus:border-destructive" : referralChecked && referralCode ? "border-green-500 focus:border-green-500" : ""}`}
            />
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => checkReferralCode(referralCode)}
              disabled={!referralCode.trim()}
              className="px-6"
            >
              Verificar
            </Button>
          </div>
          {referralError && (
            <div className="flex items-center gap-2 text-destructive text-sm">
              <span>❌</span>
              <p>{referralError}</p>
            </div>
          )}
          {referralChecked && referralCode && !referralError && (
            <div className="flex items-center gap-2 text-green-500 text-sm">
              <span>✅</span>
              <p>Código válido! Você receberá benefícios</p>
            </div>
          )}
          <FormDescription className="text-xs">
            Possui um código de indicação? Insira aqui para ganhar vantagens
          </FormDescription>
        </div>

        {/* Submit Button */}
        <div className="space-y-4 pt-4">
          <Button 
            type="submit" 
            className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 transition-all hover:scale-[1.02] active:scale-[0.98]" 
            disabled={uploading}
          >
            {uploading ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Criando perfil...
              </span>
            ) : (
              <>
                ✨ Criar Meu Perfil
              </>
            )}
          </Button>
          
          {Object.keys(form.formState.errors).length > 0 && (
            <div className="flex items-center gap-2 justify-center text-destructive text-sm bg-destructive/10 p-3 rounded-lg">
              <span>⚠️</span>
              <p>Por favor, preencha todos os campos obrigatórios</p>
            </div>
          )}
        </div>
      </form>
    </Form>
  );
}
