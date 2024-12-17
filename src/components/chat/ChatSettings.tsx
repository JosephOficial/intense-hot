import { useState } from "react";
import { Input } from "@/components/ui/input";
import { SheetHeader, SheetTitle } from "@/components/ui/sheet";

export function ChatSettings() {
  const [backgroundImage, setBackgroundImage] = useState<string>("");

  const handleBackgroundChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setBackgroundImage(imageUrl);
    }
  };

  return (
    <>
      <SheetHeader>
        <SheetTitle>Chat Settings</SheetTitle>
      </SheetHeader>
      <div className="mt-6">
        <label className="block text-sm font-medium mb-2">
          Background Image
        </label>
        <Input
          type="file"
          accept="image/*"
          onChange={handleBackgroundChange}
          className="w-full"
        />
      </div>
    </>
  );
}