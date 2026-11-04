import { useUser } from "@supabase/auth-helpers-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { useIsPromoter, useSetPromoter } from "@/hooks/usePromoter";

/** Visible only to admins: grant/revoke the Promoter permission for this user. */
export function PromoterAdminToggle({ userId }: { userId: string }) {
  const me = useUser();
  const { data: admin } = useAdminCheck(me?.id);
  const { data: isPromoter } = useIsPromoter(userId);
  const set = useSetPromoter();
  if (!admin?.isAdmin) return null;

  const toggle = async () => {
    try {
      await set.mutateAsync({ userId, grant: !isPromoter });
      toast.success(isPromoter ? "Promoter removido" : "Usuário agora é PROMOTER");
    } catch (e: any) { toast.error(e.message); }
  };

  return (
    <div className="container max-w-md px-6 pt-4">
      <Button className="w-full" variant={isPromoter ? "outline" : "default"} onClick={toggle} disabled={set.isPending}>
        {isPromoter ? "Remover PROMOTER" : "Conceder SER PROMOTER"}
      </Button>
    </div>
  );
}
