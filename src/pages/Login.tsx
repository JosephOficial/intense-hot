import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from "@/components/ui/use-toast";
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        navigate('/');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark to-dark-lighter p-4">
      <div className="w-full max-w-xl bg-dark-lighter/80 backdrop-blur-sm p-8 rounded-xl shadow-2xl border border-gray-800">
        <div className="space-y-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-white mb-2">
              Bem-vindo ao App Intense
            </h1>
            <p className="text-gray-400">
              Entre ou crie sua conta para começar
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8">
            <div className="space-y-4">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-gray-700" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 text-gray-400 bg-dark-lighter">
                    Login ou Cadastro
                  </span>
                </div>
              </div>

              <Auth
                supabaseClient={supabase}
                appearance={{
                  theme: ThemeSupa,
                  variables: {
                    default: {
                      colors: {
                        brand: '#ea384c',
                        brandAccent: '#d1293d',
                        brandButtonText: 'white',
                        defaultButtonBackground: '#2A2F3C',
                        defaultButtonBackgroundHover: '#1A1F2C',
                        inputBackground: '#1A1F2C',
                        inputBorder: '#2A2F3C',
                        inputBorderHover: '#ea384c',
                        inputBorderFocus: '#ea384c',
                      },
                    },
                  },
                  className: {
                    container: 'auth-container',
                    button: 'auth-button',
                    input: 'auth-input',
                  },
                }}
                localization={{
                  variables: {
                    sign_in: {
                      email_label: 'Email',
                      password_label: 'Senha',
                      button_label: 'Entrar',
                      loading_button_label: 'Entrando...',
                      social_provider_text: 'Entrar com {{provider}}',
                      link_text: 'Já tem uma conta? Entre',
                    },
                    sign_up: {
                      email_label: 'Email',
                      password_label: 'Senha',
                      button_label: 'Cadastrar',
                      loading_button_label: 'Cadastrando...',
                      social_provider_text: 'Cadastrar com {{provider}}',
                      link_text: 'Não tem uma conta? Cadastre-se',
                    },
                    forgotten_password: {
                      email_label: 'Email',
                      password_label: 'Senha',
                      button_label: 'Recuperar senha',
                      loading_button_label: 'Enviando email...',
                      link_text: 'Esqueceu sua senha?',
                    },
                  },
                }}
                providers={['google']}
                redirectTo={window.location.origin}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;