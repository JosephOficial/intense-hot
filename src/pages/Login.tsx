
import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { supabase } from '@/integrations/supabase/client';
import { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    // Add event listener to handle password field visibility toggle
    const setupPasswordToggle = () => {
      const passwordInput = document.querySelector('input[type="password"]');
      const toggleButton = document.querySelector('[data-password-toggle]');
      
      if (passwordInput && !toggleButton) {
        // Create password toggle button
        const button = document.createElement('button');
        button.setAttribute('type', 'button');
        button.setAttribute('data-password-toggle', 'true');
        button.className = 'absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 transition-colors';
        button.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
        
        // Create wrapper for password field if not exists
        const inputParent = passwordInput.parentElement;
        if (inputParent) {
          inputParent.style.position = 'relative';
          inputParent.appendChild(button);
          
          // Add click event to toggle password visibility
          button.addEventListener('click', () => {
            const input = passwordInput as HTMLInputElement;
            if (input.type === 'password') {
              input.type = 'text';
              button.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>';
            } else {
              input.type = 'password';
              button.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
            }
          });
        }
      }
    };

    // We need to wait for Auth UI to render
    const timer = setTimeout(() => {
      setupPasswordToggle();
    }, 1000);

    // Add mutation observer to handle dynamic form changes
    const observer = new MutationObserver(() => {
      setupPasswordToggle();
    });

    const authElement = document.querySelector('.auth-container');
    if (authElement) {
      observer.observe(authElement, { 
        childList: true, 
        subtree: true 
      });
    }

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark to-dark-lighter p-4">
      <div className="w-full max-w-xs sm:max-w-sm md:max-w-md mx-auto bg-dark-lighter/80 backdrop-blur-sm p-5 sm:p-6 rounded-xl shadow-2xl border border-gray-800 
        transition-all duration-300 
        hover:border-white hover:shadow-[0_0_15px_rgba(255,255,255,0.5)] 
        active:border-[#1EAEDB] active:shadow-[0_0_20px_rgba(30,174,219,0.7)] 
        focus:border-[#1EAEDB] focus:shadow-[0_0_20px_rgba(30,174,219,0.7)]">
        <div className="space-y-4 sm:space-y-5">
          <div className="text-center">
            <h1 className="text-xl sm:text-2xl font-bold text-white mb-1 sm:mb-2">
              Bem-vindo ao App Intense
            </h1>
            <p className="text-xs sm:text-sm text-gray-400">
              Entre ou crie sua conta para começar
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:gap-6">
            {/* Login Section */}
            <div className="space-y-3 sm:space-y-4">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-gray-700" />
                </div>
                <div className="relative flex justify-center text-xs sm:text-sm">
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
                redirectTo={`${window.location.origin}/registro`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
