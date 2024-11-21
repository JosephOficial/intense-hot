import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen pb-16">
      {/* Hero Section */}
      <div className="bg-hero-pattern p-6 text-white">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="mb-4 text-4xl font-bold">Bate-papo Brasileiro</h1>
          <p className="mb-6 text-lg">Converse com pessoas de todo o Brasil</p>
          <Button 
            onClick={() => navigate("/registro")}
            className="bg-white text-primary hover:bg-gray-100"
          >
            Começar Agora
          </Button>
        </div>
      </div>

      {/* Features Section */}
      <div className="p-6">
        <h2 className="mb-6 text-center text-2xl font-semibold text-white">
          Por que escolher nosso app?
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-lg bg-dark-lighter p-4 text-center">
            <h3 className="mb-2 text-lg font-semibold text-white">Salas Temáticas</h3>
            <p className="text-gray-400">Encontre pessoas com interesses em comum</p>
          </div>
          <div className="rounded-lg bg-dark-lighter p-4 text-center">
            <h3 className="mb-2 text-lg font-semibold text-white">Chat em Tempo Real</h3>
            <p className="text-gray-400">Conversas instantâneas e dinâmicas</p>
          </div>
          <div className="rounded-lg bg-dark-lighter p-4 text-center">
            <h3 className="mb-2 text-lg font-semibold text-white">100% Grátis</h3>
            <p className="text-gray-400">Sem custos escondidos</p>
          </div>
        </div>
      </div>

      {/* Premium Banner */}
      <div className="mx-4 my-6 rounded-xl bg-hero-pattern p-6 text-white">
        <h3 className="mb-2 text-xl font-bold">Seja Premium</h3>
        <p className="mb-4">Acesse salas exclusivas e muito mais!</p>
        <Button variant="secondary">Assinar por PIX</Button>
      </div>

      <BottomNav />
    </div>
  );
};

export default Index;