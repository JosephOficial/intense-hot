import { memo, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Message } from "./types";
import { ImageMessage } from "./ImageMessage";
import { AudioMessage } from "./AudioMessage";
import { TextMessage } from "./TextMessage";
import { TemporaryMediaMessage } from "./TemporaryMediaMessage";
import { MSNEmoticonDisplay } from "./MSNEmoticons";
import { CouplePresentationMessage } from "./CouplePresentationMessage";
import { Sparkles, Plus, Check, Unlock } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { parseMediaContent } from "./mediaCaption";
import { LiveSharePreview, parseLiveShare } from "./LiveSharePreview";
import { EventGoingMessage, parseEventGoing } from "./EventGoingMessage";
import { SpotifyTrackMessage, parseSpotifyTrack } from "./SpotifyTrackMessage";

interface MessageContentProps {
  message: Message;
  currentUserId?: string;
  isOwnMessage: boolean;
  isStickerSaved?: boolean;
  onToggleSticker?: () => void;
  isPending?: boolean;
}

export const MessageContent = memo(function MessageContent({
  message,
  currentUserId,
  isOwnMessage,
  isStickerSaved = false,
  onToggleSticker,
  isPending = false
}: MessageContentProps) {
  const navigate = useNavigate();
  const mediaContent = useMemo(() => {
    const contentUrl = message.content || message.file_url || '';
    const isTemporaryByUrl = contentUrl.includes('/temporary/');
    const isTemporaryByFlag = Boolean((message as any).is_temporary);
    const isTempType = message.type === 'temporary_image' || message.type === 'temporary_video';
    const isTemporaryMedia = isTemporaryByUrl || isTemporaryByFlag || isTempType;
    const isImageType = message.type === 'image' || message.type === 'temporary_image';
    const isVideoType = message.type === 'video' || message.type === 'temporary_video';
    
    return { contentUrl, isTemporaryMedia, isImageType, isVideoType };
  }, [message.content, message.file_url, message.type]);

  const { contentUrl, isTemporaryMedia, isImageType, isVideoType } = mediaContent;

  // Live share preview
  const liveShare = parseLiveShare(message.content);
  if (liveShare) {
    return <LiveSharePreview data={liveShare} />;
  }

  const eventGoing = parseEventGoing(message.content);
  if (eventGoing) {
    return <EventGoingMessage data={eventGoing} />;
  }

  // Spotify track preview
  const spotifyTrack = parseSpotifyTrack(message.content);
  if (spotifyTrack) {
    return <SpotifyTrackMessage data={spotifyTrack} />;
  }


  // Couple presentation
  if (message.type === 'couple_presentation') {
    return <CouplePresentationMessage message={message} />;
  }

  // Gallery access notification
  if (message.type === 'gallery_access') {
    const senderId = (message as any).sender_id;
    return (
      <button
        onClick={() => {
          if (senderId && !isOwnMessage) {
            navigate(`/perfil/${senderId}?galeria=privada`);
          }
        }}
        className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-lg p-3 text-left hover:bg-green-500/20 transition-colors"
      >
        <Unlock className="h-5 w-5 text-green-400 flex-shrink-0" />
        <p className="text-sm text-green-300">{message.content}</p>
      </button>
    );
  }

  // Temporary media
  if (isTemporaryMedia && currentUserId && (isImageType || isVideoType)) {
    return <TemporaryMediaMessage message={message} currentUserId={currentUserId} />;
  }

  // Image
  if (isImageType) {
    return <ImageMessage message={message} />;
  }

  // Video
  if (isVideoType) {
    const { url, caption } = parseMediaContent(contentUrl);
    return (
      <div className="flex flex-col gap-1">
        <video
          src={url}
          controls
          className="max-w-[280px] rounded-lg"
          preload="metadata"
        />
        {caption && (
          <p className="text-sm text-white/90 whitespace-pre-wrap break-words max-w-[280px] px-1">
            {caption}
          </p>
        )}
      </div>
    );
  }

  // Audio
  if (message.type === "audio") {
    return <AudioMessage message={message} />;
  }

  // GIF
  if (message.type === "gif") {
    return (
      <img
        src={message.content}
        alt="GIF"
        className="max-h-48 rounded-lg"
        loading="lazy"
      />
    );
  }

  // Premium emoticon
  if (message.type === "premium_emoticon") {
    return (
      <div className="relative">
        <img
          src={message.content}
          alt="Emoticon Premium"
          className="max-h-48 rounded-lg"
          loading="lazy"
        />
        <div className="absolute -top-2 -right-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full p-1">
          <Sparkles className="h-3 w-3 text-white" />
        </div>
      </div>
    );
  }

  // Custom sticker
  if (message.type === "custom_sticker") {
    return (
      <div className="relative group/sticker">
        <img
          src={message.content}
          alt="Figurinha"
          className="max-h-48 rounded-lg"
          loading="lazy"
        />
        {!isOwnMessage && onToggleSticker && (
          <Button
            variant={isStickerSaved ? "default" : "secondary"}
            size="icon"
            className={cn(
              "absolute top-2 right-2 opacity-0 group-hover/sticker:opacity-100 transition-all h-8 w-8 shadow-lg",
              isStickerSaved && "bg-green-600 hover:bg-red-600"
            )}
            onClick={onToggleSticker}
            disabled={isPending}
          >
            {isStickerSaved ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          </Button>
        )}
      </div>
    );
  }

  // MSN emoticon
  if (message.type === "msn_emoticon") {
    return <MSNEmoticonDisplay emoticonId={message.content} />;
  }

  // Text or emoji
  if (message.type === "text" || message.type === "emoji") {
    return <TextMessage message={message} />;
  }

  return null;
});
