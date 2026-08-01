import { memo } from "react";
import { Button } from "@/components/ui/button";

interface PremiumBannerProps {
  onSubscribeClick: () => void;
}

export const PremiumBanner = memo(function PremiumBanner({ 
  onSubscribeClick 
}: PremiumBannerProps) {
  return (
    <div className="mx-4 mt-5 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600">
      <div className="relative">
        <img
          src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30"
          alt="Premium"
          className="h-48 w-full object-cover opacity-30"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/80 to-purple-600/80" />
        <div className="absolute inset-0 p-6">
          <div className="flex h-full flex-col justify-center">
            <h3 className="mb-2 text-2xl font-bold text-white">Seja Premium!</h3>
            <p className="mb-4 text-gray-200">Acesse salas exclusivas e muito mais!</p>
            <Button 
              onClick={onSubscribeClick}
              className="w-fit bg-white text-primary hover:bg-gray-100"
            >
              Assinar Agora
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
});