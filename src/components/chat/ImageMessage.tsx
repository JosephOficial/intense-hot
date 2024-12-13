import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Message } from "./types";

export function ImageMessage({ message }: { message: Message }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <img
          src={message.content}
          alt="Shared image"
          className="max-w-[200px] h-auto rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
        />
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto p-0">
        <img
          src={message.content}
          alt="Shared image"
          className="w-full h-auto"
        />
      </DialogContent>
    </Dialog>
  );
}