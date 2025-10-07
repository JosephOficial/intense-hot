import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Mail, Lock, Loader2, CheckCircle2 } from "lucide-react";

const signUpSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "As senhas não coincidem",
  path: ["confirmPassword"],
});

type SignUpFormValues = z.infer<typeof signUpSchema>;

export function SignUpForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [canResend, setCanResend] = useState(true);
  const [resendCountdown, setResendCountdown] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
  });

  const startResendCountdown = () => {
    setCanResend(false);
    setResendCountdown(60);
    
    const interval = setInterval(() => {
      setResendCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const onSubmit = async (data: SignUpFormValues) => {
    setIsLoading(true);
    
    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const { data: signUpData, error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          emailRedirectTo: redirectUrl,
        },
      });

      if (error) {
        if (error.message.includes("already registered")) {
          toast.error("Este email já está cadastrado");
        } else {
          toast.error(error.message);
        }
        return;
      }

      // Send custom confirmation email
      if (signUpData.user && !signUpData.user.confirmed_at) {
        try {
          const { error: emailError } = await supabase.functions.invoke('send-confirmation-email', {
            body: {
              email: data.email,
              userId: signUpData.user.id,
            },
          });

          if (emailError) {
            console.error("Error sending confirmation email:", emailError);
          }
        } catch (emailError) {
          console.error("Error invoking email function:", emailError);
        }
      }

      setUserEmail(data.email);
      setEmailSent(true);
      startResendCountdown();
      toast.success("Email de confirmação enviado!");
    } catch (error) {
      console.error("Error signing up:", error);
      toast.error("Erro ao criar conta");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendEmail = async () => {
    if (!canResend || !userEmail) return;
    
    setIsLoading(true);
    
    try {
      const { error: emailError } = await supabase.functions.invoke('send-confirmation-email', {
        body: {
          email: userEmail,
        },
      });

      if (emailError) {
        toast.error("Erro ao reenviar email");
        console.error("Error resending email:", emailError);
        return;
      }

      toast.success("Email reenviado com sucesso!");
      startResendCountdown();
    } catch (error) {
      console.error("Error resending email:", error);
      toast.error("Erro ao reenviar email");
    } finally {
      setIsLoading(false);
    }
  };

  if (emailSent) {
    return (
      <div className="space-y-6 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="mx-auto w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8 text-green-500" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">Verifique seu Email</h2>
          <p className="text-muted-foreground">
            Enviamos um email de confirmação para:
          </p>
          <p className="font-semibold text-primary">{userEmail}</p>
        </div>

        <div className="p-4 bg-muted/50 rounded-lg space-y-3">
          <p className="text-sm text-muted-foreground">
            Clique no link que enviamos para confirmar sua conta e começar a usar o Intense Hot.
          </p>
          <p className="text-xs text-muted-foreground">
            Não se esqueça de verificar sua caixa de spam!
          </p>
        </div>

        <Button
          onClick={handleResendEmail}
          disabled={!canResend || isLoading}
          variant="outline"
          className="w-full"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Reenviando...
            </>
          ) : canResend ? (
            <>
              <Mail className="mr-2 h-4 w-4" />
              Reenviar Email de Confirmação
            </>
          ) : (
            `Aguarde ${resendCountdown}s para reenviar`
          )}
        </Button>

        <Button
          onClick={() => {
            setEmailSent(false);
            setUserEmail("");
          }}
          variant="ghost"
          className="w-full"
        >
          Voltar para o cadastro
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              placeholder="seu@email.com"
              className="pl-10"
              {...register("email")}
            />
          </div>
          {errors.email && (
            <p className="text-sm text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Senha</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="password"
              type="password"
              placeholder="Mínimo 6 caracteres"
              className="pl-10"
              {...register("password")}
            />
          </div>
          {errors.password && (
            <p className="text-sm text-destructive">{errors.password.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirmar Senha</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="confirmPassword"
              type="password"
              placeholder="Digite a senha novamente"
              className="pl-10"
              {...register("confirmPassword")}
            />
          </div>
          {errors.confirmPassword && (
            <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>
          )}
        </div>
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Criando conta...
          </>
        ) : (
          "Criar Conta"
        )}
      </Button>
    </form>
  );
}
