import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Camera, Loader2 } from "lucide-react";

interface AvatarUploadProps {
  avatar: string | null;
  isPartner?: boolean;
  uploading: boolean;
  onAvatarChange: (event: React.ChangeEvent<HTMLInputElement>, isPartner: boolean) => void;
}

export function AvatarUpload({ avatar, isPartner = false, uploading, onAvatarChange }: AvatarUploadProps) {
  return (
    <div className="relative group">
      <div className="relative">
        <Avatar className="h-28 w-28 ring-4 ring-primary/20 group-hover:ring-primary/40 transition-all">
          <AvatarImage src={avatar || ""} className="object-cover" />
          <AvatarFallback className="bg-dark-lighter text-muted-foreground">
            {avatar ? "👤" : "📷"}
          </AvatarFallback>
        </Avatar>
        
        {/* Upload Overlay */}
        <div className="absolute inset-0 bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          {uploading ? (
            <Loader2 className="h-8 w-8 text-white animate-spin" />
          ) : (
            <Camera className="h-8 w-8 text-white" />
          )}
        </div>
        
        {/* Badge */}
        {!avatar && (
          <div className="absolute -bottom-1 -right-1 bg-primary text-white text-xs px-2 py-1 rounded-full font-medium">
            +
          </div>
        )}
      </div>
      
      <Input
        type="file"
        accept="image/*"
        onChange={(e) => onAvatarChange(e, isPartner)}
        disabled={uploading}
        className="absolute inset-0 opacity-0 cursor-pointer h-28 w-28 rounded-full"
      />
    </div>
  );
}
