import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";

interface AvatarUploadProps {
  avatar: string | null;
  isPartner?: boolean;
  uploading: boolean;
  onAvatarChange: (event: React.ChangeEvent<HTMLInputElement>, isPartner: boolean) => void;
}

export function AvatarUpload({ avatar, isPartner = false, uploading, onAvatarChange }: AvatarUploadProps) {
  return (
    <div className="relative">
      <Avatar className="h-24 w-24">
        <AvatarImage src={avatar || ""} />
        <AvatarFallback>Foto</AvatarFallback>
      </Avatar>
      <Input
        type="file"
        accept="image/*"
        onChange={(e) => onAvatarChange(e, isPartner)}
        disabled={uploading}
        className="absolute inset-0 opacity-0 cursor-pointer"
      />
    </div>
  );
}