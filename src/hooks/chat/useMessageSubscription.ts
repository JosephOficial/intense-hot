
// This is a mock file to fix the type errors
import { Message } from "./types";

export const useMessageSubscription = (
  roomId: string, 
  onNewMessage: (message: Message) => void
) => {
  // This is just a mock implementation
  return {
    unsubscribe: () => {}
  };
};
