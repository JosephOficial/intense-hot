import { useState } from "react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { CreateGroupDialog } from "@/components/groups/CreateGroupDialog";
import { GroupCard } from "@/components/groups/GroupCard";
import { useUserGroups, UserGroup } from "@/hooks/useUserGroups";
import { Loader2, Users } from "lucide-react";

const MyGroups = () => {
  const { groups, loading, deleteGroup } = useUserGroups();

  const handleGroupUpdate = (updatedGroup: UserGroup) => {
    // The hook will automatically refetch the data
    console.log('Group updated:', updatedGroup);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header title="Meus Grupos" />
        <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-16">
      <Header title="Meus Grupos" />
      
      <div className="mt-16 p-4">
        <div className="mb-6">
          <CreateGroupDialog />
        </div>

        {groups.length === 0 ? (
          <div className="text-center py-12">
            <div className="flex justify-center mb-4">
              <div className="bg-muted p-6 rounded-full">
                <Users className="h-12 w-12 text-muted-foreground" />
              </div>
            </div>
            <h3 className="text-xl font-semibold mb-2">Nenhum grupo criado</h3>
            <p className="text-muted-foreground mb-6">
              Você ainda não criou nenhum grupo. Crie seu primeiro grupo para começar!
            </p>
            <p className="text-sm text-muted-foreground">
              Você pode criar até 1 grupo
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {groups.map((group) => (
              <GroupCard
                key={group.id}
                group={group}
                onEdit={handleGroupUpdate}
                onDelete={deleteGroup}
              />
            ))}
          </div>
        )}

        {groups.length > 0 && (
          <div className="mt-4 text-center">
            <p className="text-sm text-muted-foreground">
              {groups.length}/1 grupos criados
            </p>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
};

export default MyGroups;