import { useState } from "react";
import { Header } from "./Header";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Avatar } from "./ui/avatar";
import { Smile, Image, Mic, Send, ChevronLeft, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface Message {
  id: string;
  content: string;
  sender: string;
  timestamp: string;
  type: "text" | "image" | "audio";
}

export function ChatRoom({ groupId, groupName }: { groupId: string; groupName: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [backgroundImage, setBackgroundImage] = useState<string>("");
  const navigate = useNavigate();

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const message: Message = {
      id: Date.now().toString(),
      content: newMessage,
      sender: "You",
      timestamp: new Date().toLocaleTimeString(),
      type: "text"
    };

    setMessages([...messages, message]);
    setNewMessage("");
  };

  const handleBackgroundChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setBackgroundImage(imageUrl);
    }
  };

  return (
    <div className="flex h-screen flex-col bg-dark">
      <div className="fixed top-0 left-0 right-0 z-50 bg-dark-lighter">
        <div className="flex items-center p-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="mr-2"
          >
            <ChevronLeft className="h-6 w-6 text-white" />
          </Button>
          <span className="text-lg font-semibold text-white flex-1">{groupName}</span>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Settings className="h-6 w-6 text-white" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Configurações do Chat</SheetTitle>
              </SheetHeader>
              <div className="mt-6">
                <label className="block text-sm font-medium mb-2">
                  Papel de Parede
                </label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleBackgroundChange}
                  className="w-full"
                />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      
      <div 
        className="flex-1 overflow-y-auto p-4 space-y-4 mt-16 mb-20"
        style={{
          backgroundImage: backgroundImage ? `url(${backgroundImage})` : 'none',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.sender === "You" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[70%] rounded-lg p-3 ${
                message.sender === "You"
                  ? "bg-primary text-white"
                  : "bg-dark-lighter text-white"
              }`}
            >
              <p className="text-sm">{message.content}</p>
              <span className="text-xs opacity-70">{message.timestamp}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-dark-lighter p-4">
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="icon"
            className="text-gray-400 hover:text-primary"
          >
            <Smile className="h-6 w-6" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-gray-400 hover:text-primary"
          >
            <Image className="h-6 w-6" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-gray-400 hover:text-primary"
          >
            <Mic className="h-6 w-6" />
          </Button>
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 bg-dark text-white"
            onKeyPress={(e) => {
              if (e.key === "Enter") {
                handleSendMessage();
              }
            }}
          />
          <Button
            onClick={handleSendMessage}
            variant="ghost"
            size="icon"
            className="text-gray-400 hover:text-primary"
          >
            <Send className="h-6 w-6" />
          </Button>
        </div>
      </div>
    </div>
  );
}