import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useUser } from "@supabase/auth-helpers-react";

const PIN_LENGTH = 4;

export function PinLock({ onUnlock }: { onUnlock: () => void }) {
  const [pin, setPin] = useState("");
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryQuestion, setRecoveryQuestion] = useState("");
  const [recoveryAnswer, setRecoveryAnswer] = useState("");
  const [isSettingUp, setIsSettingUp] = useState(false);
  const [isRecovering, setIsRecovering] = useState(false);
  const [recoveryAttemptAnswer, setRecoveryAttemptAnswer] = useState("");
  const { toast } = useToast();
  const user = useUser();

  useEffect(() => {
    const checkExistingPin = async () => {
      if (!user?.id) return;
      
      try {
        const { data, error } = await supabase
          .from('user_pins')
          .select('pin')
          .eq('user_id', user.id)
          .single();

        if (error) {
          setIsSettingUp(true);
        }
      } catch (error) {
        setIsSettingUp(true);
      }
    };

    checkExistingPin();
  }, [user]);

  const handleNumberClick = async (number: string) => {
    if (!user?.id) {
      toast({
        title: "Erro",
        description: "Usuário não autenticado",
        variant: "destructive",
      });
      return;
    }

    if (pin.length < PIN_LENGTH) {
      const newPin = pin + number;
      setPin(newPin);
      
      if (newPin.length === PIN_LENGTH) {
        if (isSettingUp) {
          try {
            const { error } = await supabase
              .from('user_pins')
              .insert({
                user_id: user.id,
                pin: newPin,
                recovery_email: recoveryEmail,
                recovery_question: recoveryQuestion,
                recovery_answer: recoveryAnswer
              });

            if (error) throw error;

            toast({
              title: "PIN configurado",
              description: "Seu PIN foi configurado com sucesso!",
            });
            onUnlock();
          } catch (error) {
            toast({
              title: "Erro",
              description: "Falha ao configurar o PIN",
              variant: "destructive",
            });
            setPin("");
          }
        } else {
          try {
            const { data, error } = await supabase
              .from('user_pins')
              .select('pin')
              .eq('user_id', user.id)
              .single();

            if (error) throw error;

            if (data.pin === newPin) {
              toast({
                title: "PIN correto",
                description: "Bem-vindo de volta!",
              });
              onUnlock();
            } else {
              toast({
                title: "PIN incorreto",
                description: "Por favor, tente novamente",
                variant: "destructive",
              });
              setPin("");
            }
          } catch (error) {
            setIsSettingUp(true);
            setPin("");
          }
        }
      }
    }
  };

  const handleRecovery = async () => {
    try {
      const { data, error } = await supabase
        .from('user_pins')
        .select('pin, recovery_answer')
        .eq('user_id', user?.id)
        .single();

      if (error) throw error;

      if (data.recovery_answer === recoveryAttemptAnswer) {
        toast({
          title: "Resposta correta",
          description: `Seu PIN é: ${data.pin}`,
        });
        setIsRecovering(false);
      } else {
        toast({
          title: "Resposta incorreta",
          description: "Por favor, tente novamente",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao recuperar o PIN",
        variant: "destructive",
      });
    }
  };

  const handleClear = () => {
    setPin("");
  };

  const renderPinDots = () => {
    return (
      <div className="flex gap-2 mb-8">
        {Array(PIN_LENGTH)
          .fill(0)
          .map((_, index) => (
            <div
              key={index}
              className={`w-3 h-3 rounded-full ${
                pin.length > index ? "bg-primary" : "bg-gray-600"
              }`}
            />
          ))}
      </div>
    );
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-dark"
      style={{
        backgroundImage: "url('/lovable-uploads/cbe80537-ef81-4ae7-9cd7-20046601c3b9.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat"
      }}
    >
      <div className="relative w-full max-w-md space-y-8 px-4 backdrop-blur-sm bg-black/50 rounded-xl p-8">
        {!user ? (
          <div className="text-center text-white">
            <h1 className="text-2xl font-bold">Carregando...</h1>
          </div>
        ) : isSettingUp ? (
          <>
            <h1 className="text-2xl font-bold text-white text-center">Configure seu PIN</h1>
            <Input
              type="email"
              placeholder="Email de recuperação"
              value={recoveryEmail}
              onChange={(e) => setRecoveryEmail(e.target.value)}
              className="mb-4"
            />
            <Input
              placeholder="Pergunta de recuperação"
              value={recoveryQuestion}
              onChange={(e) => setRecoveryQuestion(e.target.value)}
              className="mb-4"
            />
            <Input
              placeholder="Resposta de recuperação"
              value={recoveryAnswer}
              onChange={(e) => setRecoveryAnswer(e.target.value)}
              className="mb-4"
            />
          </>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-4">
            <h1 className="text-2xl font-bold text-white">Digite seu PIN</h1>
            {renderPinDots()}
          </div>
        )}

        {user && (
          <>
            <div className="grid grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
                <Button
                  key={number}
                  onClick={() => handleNumberClick(number.toString())}
                  variant="ghost"
                  className="w-16 h-16 rounded-full text-2xl font-semibold text-white bg-white/10 hover:bg-white/20"
                >
                  {number}
                </Button>
              ))}
              <Button
                onClick={handleClear}
                variant="ghost"
                className="w-16 h-16 rounded-full text-lg font-semibold text-white bg-white/10 hover:bg-white/20"
              >
                Clear
              </Button>
              <Button
                onClick={() => handleNumberClick("0")}
                variant="ghost"
                className="w-16 h-16 rounded-full text-2xl font-semibold text-white bg-white/10 hover:bg-white/20"
              >
                0
              </Button>
            </div>

            {!isSettingUp && (
              <Dialog>
                <DialogTrigger asChild>
                  <Button 
                    variant="link" 
                    className="text-primary mt-4"
                    onClick={() => setIsRecovering(true)}
                  >
                    Esqueceu seu PIN?
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Recuperar PIN</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Input
                      placeholder="Digite a resposta de recuperação"
                      value={recoveryAttemptAnswer}
                      onChange={(e) => setRecoveryAttemptAnswer(e.target.value)}
                    />
                    <Button onClick={handleRecovery}>
                      Recuperar PIN
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </>
        )}
      </div>
    </div>
  );
}