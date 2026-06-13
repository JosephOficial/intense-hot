import { useCallback, useRef, useState } from "react";
import { MediaEditorDialog } from "./MediaEditorDialog";

interface PendingEdit {
  file: File;
  type: "image" | "video";
  title?: string;
  resolve: (result: { file: File; caption: string } | null) => void;
}

/**
 * Hook reutilizável: abre o MediaEditorDialog (cortar/girar/cortar vídeo)
 * antes de qualquer upload de mídia no app.
 *
 * Uso:
 *   const { editFile, dialog } = useMediaEditor();
 *   const edited = await editFile(file, "image", { title: "Foto de perfil" });
 *   if (!edited) return; // usuário cancelou
 *   upload(edited.file);
 *   // renderize {dialog} no JSX
 */
export function useMediaEditor() {
  const [pending, setPending] = useState<PendingEdit | null>(null);
  const pendingRef = useRef<PendingEdit | null>(null);
  pendingRef.current = pending;

  const editFile = useCallback(
    (file: File, type?: "image" | "video", opts?: { title?: string }) => {
      const mediaType: "image" | "video" =
        type ?? (file.type.startsWith("video/") ? "video" : "image");
      return new Promise<{ file: File; caption: string } | null>((resolve) => {
        setPending({ file, type: mediaType, title: opts?.title, resolve });
      });
    },
    []
  );

  const handleConfirm = useCallback(async (edited: File, caption: string) => {
    const p = pendingRef.current;
    setPending(null);
    p?.resolve({ file: edited, caption });
  }, []);

  const handleCancel = useCallback(() => {
    const p = pendingRef.current;
    setPending(null);
    p?.resolve(null);
  }, []);

  const dialog = (
    <MediaEditorDialog
      file={pending?.file ?? null}
      type={pending?.type ?? "image"}
      title={pending?.title}
      showCaption={false}
      onConfirm={handleConfirm}
      onCancel={handleCancel}
    />
  );

  return { editFile, dialog };
}
