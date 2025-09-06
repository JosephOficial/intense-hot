import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Settings, 
  Trash2, 
  Lock,
  Globe,
  MoreVertical,
  MessageSquare
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserGroup } from "@/hooks/useUserGroups";
import { useState } from "react";
import { EditGroupDialog } from "./EditGroupDialog";
import { DeleteGroupDialog } from "./DeleteGroupDialog";
import { ManageGroupMembersDialog } from "./ManageGroupMembersDialog";

interface GroupCardProps {
  group: UserGroup;
  onEdit: (group: UserGroup) => void;
  onDelete: (groupId: string) => void;
}

export function GroupCard({ group, onEdit, onDelete }: GroupCardProps) {
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showMembersDialog, setShowMembersDialog] = useState(false);

  return (
    <>
      <Card className="group relative overflow-hidden transition-all hover:scale-[1.02] hover:shadow-lg">
        <div className="aspect-video relative">
          {group.image_url ? (
            <img
              src={group.image_url}
              alt={group.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
              <Users className="h-12 w-12 text-primary/60" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          
          {/* Privacy indicator */}
          <div className="absolute top-2 left-2">
            <Badge variant={group.is_private ? "destructive" : "secondary"} className="text-xs">
              {group.is_private ? (
                <>
                  <Lock className="h-3 w-3 mr-1" />
                  Privado
                </>
              ) : (
                <>
                  <Globe className="h-3 w-3 mr-1" />
                  Público
                </>
              )}
            </Badge>
          </div>

          {/* Actions menu */}
          <div className="absolute top-2 right-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="bg-black/20 hover:bg-black/40 text-white">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setShowMembersDialog(true)}>
                  <Users className="mr-2 h-4 w-4" />
                  Gerenciar Membros
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShowEditDialog(true)}>
                  <Settings className="mr-2 h-4 w-4" />
                  Editar Grupo
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => setShowDeleteDialog(true)}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Excluir Grupo
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg truncate">{group.name}</h3>
              {group.description && (
                <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                  {group.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center text-sm text-muted-foreground">
              <Users className="h-4 w-4 mr-1" />
              {group.member_count}/{group.max_members} membros
            </div>
            
            <Button variant="outline" size="sm">
              <MessageSquare className="h-4 w-4 mr-1" />
              Abrir Chat
            </Button>
          </div>
        </CardContent>
      </Card>

      <EditGroupDialog
        group={group}
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        onUpdate={onEdit}
      />

      <DeleteGroupDialog
        groupName={group.name}
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={() => onDelete(group.id)}
      />

      <ManageGroupMembersDialog
        group={group}
        open={showMembersDialog}
        onOpenChange={setShowMembersDialog}
      />
    </>
  );
}