import { ChevronLeft, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";

interface Profile {
  avatar_url: string | null;
  full_name: string;
  city?: string | null;
  state?: string | null;
}

interface ProfileHeaderProps {
  profile: Profile;
  onAvatarChange?: (event: React.ChangeEvent<HTMLInputElement>, isPartner?: boolean) => Promise<void>;
  uploading?: boolean;
}

export function ProfileHeader({ profile, onAvatarChange, uploading }: ProfileHeaderProps) {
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
        {profile.avatar_url && (
          <div className="relative w-full h-full">
            <img
              src={profile.avatar_url}
              alt={profile.full_name}
              className="absolute inset-0 w-full h-full object-cover object-center"
              style={{
                objectPosition: '50% 25%'
              }}
            />
          </div>
        )}
      </div>

      {onAvatarChange && (
        <div className="absolute top-4 right-4 z-10">
          <Input
            type="file"
            accept="image/*"
            onChange={(e) => onAvatarChange(e, false)}
            disabled={uploading}
            className="hidden"
            id="avatar-upload"
          />
          <label 
            htmlFor="avatar-upload"
            className="cursor-pointer bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-full backdrop-blur-sm transition-colors"
          >
            Change Photo
          </label>
        </div>
      )}

      <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
        <h1 className="text-4xl font-bold mb-2">{profile.full_name}</h1>
        
        {(profile.city || profile.state) && (
          <div className="flex items-center text-gray-300">
            <MapPin className="h-5 w-5 mr-1" />
            <span>
              {profile.city}
              {profile.state && `, ${profile.state}`}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}