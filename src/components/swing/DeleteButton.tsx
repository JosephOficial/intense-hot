import { useState } from "react";
import { Button } from "@/components/ui/button";

interface DeleteButtonProps {
  confirmLabel: string;
  disabled?: boolean;
  onDelete: () => void;
}

/** Exclui só no segundo toque. */
export function DeleteButton({ confirmLabel, disabled, onDelete }: DeleteButtonProps) {
  const [asking, setAsking] = useState(false);
  return (
    <Button type="button" variant="destructive" disabled={disabled} onClick={() => (asking ? onDelete() : setAsking(true))} onBlur={() => setAsking(false)}>
      {asking ? confirmLabel : "Excluir"}
    </Button>
  );
}
