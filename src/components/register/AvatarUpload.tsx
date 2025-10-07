import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Camera, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

interface AvatarUploadProps {
  avatar: string | null;
  isPartner?: boolean;
  uploading: boolean;
  onAvatarChange: (event: React.ChangeEvent<HTMLInputElement>, isPartner: boolean) => void;
}

export function AvatarUpload({ avatar, isPartner = false, uploading, onAvatarChange }: AvatarUploadProps) {
  // Preview local instantâneo ao selecionar um arquivo
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setPreview((old) => {
        if (old) URL.revokeObjectURL(old);
        return url;
      });
    }
    onAvatarChange(e, isPartner);
  };

  return (
    <div className="relative group">
      <div className="relative">
        <Avatar className="h-28 w-28 ring-4 ring-primary/20 group-hover:ring-primary/40 transition-all">
          <AvatarImage src={preview || avatar || ""} className="object-cover" />
          <AvatarFallback className="bg-dark-lighter text-muted-foreground">
            {preview || avatar ? "👤" : "📷"}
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
        {!preview && !avatar && (
          <div className="absolute -bottom-1 -right-1 bg-primary text-white text-xs px-2 py-1 rounded-full font-medium">
            +
          </div>
        )}
      </div>
      
      <Input
        type="file"
        accept="image/*"
        onChange={handleChange}
        disabled={uploading}
        className="absolute inset-0 opacity-0 cursor-pointer h-28 w-28 rounded-full"
      />
    </div>
  );
}
