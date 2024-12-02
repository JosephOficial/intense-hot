import { ChevronLeft, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ProfileHeaderProps {
  avatarUrl: string | null;
  fullName: string;
  city?: string | null;
  state?: string | null;
}

export function ProfileHeader({ avatarUrl, fullName, city, state }: ProfileHeaderProps) {
  const navigate = useNavigate();
  
  return (
    <div className="relative h-[70vh]">
      <button 
        onClick={() => navigate(-1)} 
        className="absolute top-4 left-4 z-10 text-white p-2"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>

      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-dark/90">
        {avatarUrl && (
          <img
            src={avatarUrl}
            alt={fullName}
            className="w-full h-full object-cover"
          />
        )}
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
        <h1 className="text-4xl font-bold mb-2">{fullName}</h1>
        
        {(city || state) && (
          <div className="flex items-center text-gray-300">
            <MapPin className="h-5 w-5 mr-1" />
            <span>
              {city}
              {state && `, ${state}`}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}