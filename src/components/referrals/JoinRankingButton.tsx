
import { Button } from "@/components/ui/button";

interface JoinRankingButtonProps {
  showButton: boolean;
  onJoinClick: () => void;
}

export function JoinRankingButton({ showButton, onJoinClick }: JoinRankingButtonProps) {
  console.log('🔘 JoinRankingButton render:', { showButton });
  
  if (!showButton) return null;
  
  const handleClick = () => {
    console.log('👆 Join ranking button clicked!');
    onJoinClick();
  };
  
  return (
    <div className="flex justify-center my-4">
      <Button 
        onClick={handleClick}
        className="bg-dark border border-white text-white font-bold py-2 px-6 rounded-lg uppercase
                  transition-all duration-300 hover:shadow-[0_0_15px_rgba(255,255,255,0.7)] 
                  hover:border-opacity-100 hover:scale-105 focus:shadow-[0_0_20px_rgba(255,255,255,0.9)]"
      >
        Participar do Ranking
      </Button>
    </div>
  );
}
