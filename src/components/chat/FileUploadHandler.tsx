import { useRef } from "react";

interface FileUploadHandlerProps {
  onFileSelect: (file: File) => void;
  accept: string;
}

export function FileUploadHandler({ onFileSelect, accept }: FileUploadHandlerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
    // Reset input value so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <input
      type="file"
      ref={fileInputRef}
      onChange={handleFileChange}
      accept={accept}
      className="hidden"
    />
  );
}