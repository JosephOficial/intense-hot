import { forwardRef } from "react";

interface FileUploadHandlerProps {
  onFileSelect: (file: File) => void;
  accept: string;
}

export const FileUploadHandler = forwardRef<HTMLInputElement, FileUploadHandlerProps>(
  ({ onFileSelect, accept }, ref) => {
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        onFileSelect(file);
      }
    };

    return (
      <input
        type="file"
        ref={ref}
        onChange={handleChange}
        accept={accept}
        style={{ display: 'none' }}
      />
    );
  }
);

FileUploadHandler.displayName = 'FileUploadHandler';