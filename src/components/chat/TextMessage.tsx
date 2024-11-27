import { Message } from "./types";

export function TextMessage({ message }: { message: Message }) {
  return (
    <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
      {message.content}
    </p>
  );
}