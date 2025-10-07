import { Header } from "@/components/Header";
import { RegisterForm } from "@/components/RegisterForm";

export default function Register() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-dark via-dark-lighter to-dark pb-16 pt-20">
      <Header title="Criar Conta" />
      <div className="container max-w-2xl px-4">
        <div className="mb-8 text-center animate-fade-in">
          <h1 className="text-3xl md:text-4xl font-bold text-primary mb-2">
            Bem-vindo!
          </h1>
          <p className="text-muted-foreground">
            Complete seu perfil para começar
          </p>
        </div>
        <div className="bg-dark-lighter/50 backdrop-blur-sm border border-border/50 rounded-2xl p-6 md:p-8 shadow-2xl">
          <RegisterForm />
        </div>
      </div>
    </div>
  );
}