import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Users, Lock, Globe, MoreVertical, Settings, Trash2, LogOut } from "lucide-react";
import { UserGroup } from "@/hooks/useUserGroups";

interface GroupCardProps {
  group: UserGroup;
  onEdit: (group: UserGroup) => void;
  onDelete: (groupId: string) => void;
  onLeave: (groupId: string) => void;
  onManageMembers: (group: UserGroup) => void;
  onClick: (group: UserGroup) => void;
}

export function GroupCard({ group, onEdit, onDelete, onLeave, onManageMembers, onClick }: GroupCardProps) {
  return (
    <Card className="group cursor-pointer overflow-hidden transition-all hover:shadow-lg hover:scale-105">
      <div className="relative aspect-video">
        {group.image_url ? (
          <img
            src={group.image_url}
            alt={group.name}
            className="h-full w-full object-cover"
            onClick={() => onClick(group)}
          />
        ) : (
          <div 
            className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/20 to-primary/40"
            onClick={() => onClick(group)}
          >
            <Users className="h-16 w-16 text-primary" />
          </div>
        )}
        
        <div className="absolute top-2 left-2">
          {group.is_private ? (
            <Badge variant="secondary" className="flex items-center gap-1">
              <Lock className="h-3 w-3" />
              Privado
            </Badge>
          ) : (
            <Badge variant="outline" className="flex items-center gap-1 bg-background/80">
              <Globe className="h-3 w-3" />
              Público
            </Badge>
          )}
        </div>

        <div className="absolute top-2 right-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 bg-background/80">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {group.is_admin ? (
                <>
                  <DropdownMenuItem onClick={() => onEdit(group)}>
                    <Settings className="h-4 w-4 mr-2" />
                    Editar
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onManageMembers(group)}>
                    <Users className="h-4 w-4 mr-2" />
                    Gerenciar Membros
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => onDelete(group.id)}
                    className="text-destructive"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Excluir Grupo
                  </DropdownMenuItem>
                </>
              ) : (
                <DropdownMenuItem 
                  onClick={() => onLeave(group.id)}
                  className="text-destructive"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sair do Grupo
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              {group.image_url ? (
                <img
                  src={group.image_url}
                  alt={group.name}
                  className="w-full h-full object-cover rounded-full"
                />
              ) : (
                <Users className="h-4 w-4 text-white" />
              )}
            </div>
            <Badge variant="secondary" className="bg-background/80">
              {group.member_count}/{group.max_members}
            </Badge>
          </div>
        </div>
      </div>

      <CardContent className="p-4" onClick={() => onClick(group)}>
        <div className="space-y-2">
          <h3 className="font-semibold truncate">{group.name}</h3>
          {group.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {group.description}
            </p>
          )}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{group.member_count} membros</span>
            {group.is_admin && (
              <Badge variant="outline" className="text-xs">
                Admin
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}