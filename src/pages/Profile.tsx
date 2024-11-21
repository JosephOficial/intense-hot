import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen pb-16">
      <div className="flex flex-col items-center justify-center p-8">
        <h2 className="mb-8 text-2xl font-semibold text-white">Criar seu Perfil</h2>
        <p className="mb-8 text-center text-gray-400">
          Para começar a conversar, crie seu perfil personalizado
        </p>
        <Button onClick={() => navigate("/registro")} className="w-full max-w-sm">
          Criar Perfil
        </Button>
      </div>
      <BottomNav />
    </div>
  );
};

export default Profile;