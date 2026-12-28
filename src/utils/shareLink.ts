import { toast } from "@/hooks/use-toast";

/** Abre o compartilhar do celular; no computador, copia o link. */
export async function shareLink(title: string, path: string) {
  const url = `${window.location.origin}${path}`;
  try {
    if (navigator.share) {
      await navigator.share({ title, url });
      return;
    }
    await navigator.clipboard.writeText(url);
    toast({ title: "Link copiado", description: "É só colar onde quiser enviar." });
  } catch (error) {
    if ((error as Error).name === "AbortError") return;
    toast({ title: "Não foi possível compartilhar", variant: "destructive" });
  }
}
