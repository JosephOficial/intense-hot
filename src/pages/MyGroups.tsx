import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { CreateGroupDialog } from "@/components/groups/CreateGroupDialog";
import { EditGroupDialog } from "@/components/groups/EditGroupDialog";
import { DeleteGroupDialog } from "@/components/groups/DeleteGroupDialog";
import { ManageGroupMembersDialog } from "@/components/groups/ManageGroupMembersDialog";
import { GroupCard } from "@/components/groups/GroupCard";
import { useUserGroups, UserGroup } from "@/hooks/useUserGroups";
import { useNavigate } from "react-router-dom";

export default function MyGroups() {
  const navigate = useNavigate();
  const { groups, loading } = useUserGroups();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [membersDialogOpen, setMembersDialogOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<UserGroup | null>(null);

  const handleEditGroup = (group: UserGroup) => {
    setSelectedGroup(group);
    setEditDialogOpen(true);
  };

  const handleDeleteGroup = (groupId: string) => {
    const group = groups.find(g => g.id === groupId);
    if (group) {
      setSelectedGroup(group);
      setDeleteDialogOpen(true);
    }
  };

  const handleLeaveGroup = (groupId: string) => {
    // Implement leave group logic
    console.log('Leave group:', groupId);
  };

  const handleManageMembers = (group: UserGroup) => {
    setSelectedGroup(group);
    setMembersDialogOpen(true);
  };

  const handleGroupClick = (group: UserGroup) => {
    navigate(`/groups/${group.id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen pb-16 bg-background">
        <div className="p-6">
          <div className="flex justify-center items-center h-64">
            <div className="text-muted-foreground">Carregando grupos...</div>
          </div>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16 bg-background">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Meus Grupos</h1>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Criar Grupo
          </Button>
        </div>

        {groups.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-muted-foreground mb-4">
              Você ainda não faz parte de nenhum grupo
            </div>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Criar Primeiro Grupo
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groups.map((group) => (
              <GroupCard
                key={group.id}
                group={group}
                onEdit={handleEditGroup}
                onDelete={handleDeleteGroup}
                onLeave={handleLeaveGroup}
                onManageMembers={handleManageMembers}
                onClick={handleGroupClick}
              />
            ))}
          </div>
        )}
      </div>

      <CreateGroupDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />

      {selectedGroup && (
        <>
          <EditGroupDialog
            group={selectedGroup}
            open={editDialogOpen}
            onOpenChange={setEditDialogOpen}
          />
          <DeleteGroupDialog
            group={selectedGroup}
            open={deleteDialogOpen}
            onOpenChange={setDeleteDialogOpen}
          />
          <ManageGroupMembersDialog
            group={selectedGroup}
            open={membersDialogOpen}
            onOpenChange={setMembersDialogOpen}
          />
        </>
      )}

      <BottomNav />
    </div>
  );
}