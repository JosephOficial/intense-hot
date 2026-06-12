import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Message } from "./types";
import { OptimizedImage } from "@/components/optimized/OptimizedImage";
import { parseMediaContent } from "./mediaCaption";

export function ImageMessage({ message }: { message: Message }) {
  const [isOpen, setIsOpen] = useState(false);
  const { url, caption } = parseMediaContent(message.content);

  return (
    <div className="flex flex-col gap-1">
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <div className="cursor-pointer hover:opacity-90 transition-opacity">
            <OptimizedImage
              src={url}
              alt="Shared image"
              className="max-w-[200px] h-auto rounded-lg"
              width={200}
              quality={85}
            />
          </div>
        </DialogTrigger>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto p-0">
          <OptimizedImage
            src={url}
            alt="Shared image"
            className="w-full h-auto"
            width={800}
            quality={90}
          />
        </DialogContent>
      </Dialog>
      {caption && (
        <p className="text-sm text-white/90 whitespace-pre-wrap break-words max-w-[280px] px-1">
          {caption}
        </p>
      )}
    </div>
  );
}
