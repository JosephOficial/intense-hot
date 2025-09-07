import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CreatorProfile } from "@/types/divulgacoes";
import { ExternalLink } from "lucide-react";

interface CreatorLinksDialogProps {
  creator: CreatorProfile;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreatorLinksDialog({ creator, open, onOpenChange }: CreatorLinksDialogProps) {
  const links = [
    { name: "OnlyFans", url: creator.onlyfans_url, color: "bg-blue-600" },
    { name: "Privacy", url: creator.privacy_url, color: "bg-purple-600" },
    { name: "Xvideos", url: creator.xvideos_url, color: "bg-red-600" },
    { name: "Instagram", url: creator.instagram_url, color: "bg-pink-600" },
    { name: "Telegram", url: creator.telegram_url, color: "bg-blue-500" },
  ].filter(link => link.url);

  const handleLinkClick = (url: string) => {
    window.open(url, '_blank');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-gray-900 border-gray-800">
        <DialogHeader>
          <DialogTitle className="text-white text-center">
            Links de {creator.display_name}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-3">
          {creator.bio && (
            <p className="text-gray-300 text-sm text-center mb-4">{creator.bio}</p>
          )}
          
          {links.length > 0 ? (
            links.map((link) => (
              <Button
                key={link.name}
                onClick={() => handleLinkClick(link.url!)}
                className={`w-full ${link.color} hover:opacity-90 text-white`}
              >
                <ExternalLink size={16} className="mr-2" />
                {link.name}
              </Button>
            ))
          ) : (
            <p className="text-gray-400 text-center">Nenhum link disponível</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}