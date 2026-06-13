import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ChevronLeft, MoreVertical } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface DirectChatHeaderProps {
  name: string;
  avatarUrl?: string | null;
  backgroundUrl?: string | null;
  isOnline?: boolean;
  userStatus?: { isTyping?: boolean; isRecording?: boolean };
  onOpenSettings?: () => void;
  onAvatarClick?: () => void;
}

/**
 * Header estilo WhatsApp para conversas privadas.
 * - Se o usuário NÃO tem foto de fundo paga: barra simples com avatar redondo + nome.
 * - Se tem foto de fundo (premium): mostra a foto como capa por trás do nome.
 * - SEM letreiro/marquee (isso é só para salas).
 */
export function DirectChatHeader({
  name,
  avatarUrl,
  backgroundUrl,
  isOnline,
  userStatus,
  onOpenSettings,
  onAvatarClick,
}: DirectChatHeaderProps) {
  const navigate = useNavigate();
  const hasBackground = !!backgroundUrl;

  const statusText = userStatus?.isTyping
    ? "digitando..."
    : userStatus?.isRecording
    ? "gravando áudio..."
    : isOnline
    ? "online"
    : "";

  return (
    <div className="fixed top-0 left-0 right-0 z-10 max-w-4xl mx-auto">
      {hasBackground ? (
        <div
          className="relative h-40 bg-cover bg-center"
          style={{ backgroundImage: `url(${backgroundUrl})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/70" />
          <HeaderRow
            name={name}
            avatarUrl={avatarUrl}
            statusText={statusText}
            onBack={() => navigate(-1)}
            onOpenSettings={onOpenSettings}
            onAvatarClick={onAvatarClick}
            tall
          />
        </div>
      ) : (
        <div className="bg-dark border-b border-gray-800">
          <HeaderRow
            name={name}
            avatarUrl={avatarUrl}
            statusText={statusText}
            onBack={() => navigate(-1)}
            onOpenSettings={onOpenSettings}
            onAvatarClick={onAvatarClick}
          />
        </div>
      )}
    </div>
  );
}

function HeaderRow({
  name,
  avatarUrl,
  statusText,
  onBack,
  onOpenSettings,
  onAvatarClick,
  tall,
}: {
  name: string;
  avatarUrl?: string | null;
  statusText: string;
  onBack: () => void;
  onOpenSettings?: () => void;
  onAvatarClick?: () => void;
  tall?: boolean;
}) {
  return (
    <div className={`relative flex items-center gap-2 px-2 ${tall ? "absolute bottom-0 left-0 right-0 py-3" : "py-2.5"}`}>
      <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" onClick={onBack}>
        <ChevronLeft className="h-6 w-6" />
      </Button>
      <button
        type="button"
        onClick={onAvatarClick}
        className="flex items-center gap-3 flex-1 min-w-0 text-left"
      >
        <Avatar className="h-10 w-10 border border-white/20">
          <AvatarImage src={avatarUrl || undefined} />
          <AvatarFallback className="bg-primary/10 text-primary text-sm">
            {name?.[0]?.toUpperCase() || "?"}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h2 className="text-white font-semibold truncate leading-tight">{name}</h2>
          {statusText && (
            <p className="text-[11px] text-gray-200/90 truncate leading-tight">{statusText}</p>
          )}
        </div>
      </button>
      {onOpenSettings && (
        <Button
          variant="ghost"
          size="icon"
          className="text-white hover:bg-white/10"
          onClick={onOpenSettings}
        >
          <MoreVertical className="h-5 w-5" />
        </Button>
      )}
    </div>
  );
}
