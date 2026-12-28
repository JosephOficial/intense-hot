import { Heart, MessageCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

interface Person {
  full_name: string;
  avatar_url: string | null;
}

interface MatchDialogProps {
  me: Person | null;
  other: Person | null;
  onChat: () => void;
  onClose: () => void;
}

function Photo({ person, className }: { person: Person | null; className: string }) {
  return (
    <Avatar className={`h-28 w-28 border-4 border-primary shadow-xl ${className}`}>
      <AvatarImage src={person?.avatar_url || undefined} alt={person?.full_name || ""} className="object-cover" />
      <AvatarFallback className="text-3xl font-bold">{person?.full_name?.[0]?.toUpperCase() || "?"}</AvatarFallback>
    </Avatar>
  );
}

export function MatchDialog({ me, other, onChat, onClose }: MatchDialogProps) {
  return (
    <Dialog open={!!other} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[calc(100vw-1.5rem)] max-w-sm justify-items-center gap-5 rounded-lg border-primary/40 bg-dark py-8 text-center">
        <div className="relative flex">
          <Photo person={me} className="-rotate-6" />
          <Photo person={other} className="-ml-5 rotate-6" />
          <span className="absolute bottom-0 left-1/2 flex h-11 w-11 -translate-x-1/2 translate-y-1/3 items-center justify-center rounded-full bg-primary">
            <Heart className="h-6 w-6 fill-white text-white" />
          </span>
        </div>
        <div className="space-y-1 pt-2">
          <DialogTitle className="text-3xl font-bold text-white">Deu match!</DialogTitle>
          <DialogDescription className="text-gray-300">Você e {other?.full_name} se curtiram.</DialogDescription>
        </div>
        <div className="w-full space-y-2">
          <Button className="w-full gap-2" onClick={onChat}><MessageCircle className="h-4 w-4" />Mandar mensagem</Button>
          <Button variant="ghost" className="w-full" onClick={onClose}>Continuar vendo perfis</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
