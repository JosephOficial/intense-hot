import { Crown, MapPin } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ProfileHeaderProps {
  profile: {
    full_name: string;
    avatar_url: string | null;
    is_couple: boolean;
    partner_name: string | null;
    partner_avatar_url: string | null;
    city: string | null;
    state: string | null;
    is_premium?: boolean;
  };
  onAvatarChange: (event: React.ChangeEvent<HTMLInputElement>, isPartner: boolean) => void;
  uploading: boolean;
  isViewOnly?: boolean;
}

export function ProfileHeader({ profile, onAvatarChange, uploading, isViewOnly }: ProfileHeaderProps) {
  return (
    <div className="relative px-6 py-8 bg-gradient-to-b from-dark/80 to-dark">
      <div className="flex flex-col items-center">
        <div className="relative flex -space-x-4">
          {profile.is_couple ? (
            <>
              <div className="relative">
                <div className="absolute -top-1 -right-1 text-yellow-500">👑</div>
                <Avatar className="h-20 w-20 border-4 border-primary">
                  <AvatarImage src={profile.avatar_url || ""} />
                  <AvatarFallback>{profile.full_name?.[0]?.toUpperCase()}</AvatarFallback>
                </Avatar>
                {!isViewOnly && (
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => onAvatarChange(e, false)}
                    disabled={uploading}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                )}
              </div>
              <div className="relative">
                <div className="absolute -top-1 -right-1 text-yellow-500">👑</div>
                <Avatar className="h-20 w-20 border-4 border-primary">
                  <AvatarImage src={profile.partner_avatar_url || ""} />
                  <AvatarFallback>{profile.partner_name?.[0]?.toUpperCase()}</AvatarFallback>
                </Avatar>
                {!isViewOnly && (
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => onAvatarChange(e, true)}
                    disabled={uploading}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                )}
              </div>
            </>
          ) : (
            <div className="relative">
              <Avatar className="h-20 w-20 border-4 border-primary">
                <AvatarImage src={profile.avatar_url || ""} />
                <AvatarFallback>{profile.full_name?.[0]?.toUpperCase()}</AvatarFallback>
              </Avatar>
              {!isViewOnly && (
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => onAvatarChange(e, false)}
                  disabled={uploading}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              )}
            </div>
          )}
        </div>

        <h1 className="mt-4 text-2xl font-bold text-white">
          {profile.full_name}
          {profile.is_couple && profile.partner_name && (
            <span className="text-gray-400"> & {profile.partner_name}</span>
          )}
        </h1>

        {(profile.city || profile.state) && (
          <div className="flex items-center mt-2 text-gray-400">
            <MapPin className="h-4 w-4 mr-1" />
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