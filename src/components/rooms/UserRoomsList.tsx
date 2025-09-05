import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Loader2 } from 'lucide-react';
import { useUserRooms } from '@/hooks/useUserRooms';
import { UserRoomCard } from './UserRoomCard';
import { CreateRoomDialog } from './CreateRoomDialog';
import { EditRoomDialog } from './EditRoomDialog';
import { ManageMembersDialog } from './ManageMembersDialog';
import { DeleteRoomDialog } from './DeleteRoomDialog';

export function UserRoomsList() {
  const { rooms, loading, deleteRoom, leaveRoom } = useUserRooms();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showMembersDialog, setShowMembersDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [roomToDelete, setRoomToDelete] = useState<string | null>(null);

  const handleEdit = (room: any) => {
    setSelectedRoom(room);
    setShowEditDialog(true);
  };

  const handleManageMembers = (room: any) => {
    setSelectedRoom(room);
    setShowMembersDialog(true);
  };

  const handleDelete = (roomId: string) => {
    setRoomToDelete(roomId);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (roomToDelete) {
      await deleteRoom(roomToDelete);
      setShowDeleteDialog(false);
      setRoomToDelete(null);
    }
  };

  const handleLeave = async (roomId: string) => {
    await leaveRoom(roomId);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Meus Grupos</h2>
          <p className="text-sm text-gray-400">
            {rooms.length}/2 grupos criados
          </p>
        </div>
        <Button
          onClick={() => setShowCreateDialog(true)}
          disabled={rooms.filter(room => room.is_admin).length >= 2}
          className="bg-primary text-white hover:bg-primary/90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Novo Grupo
        </Button>
      </div>

      {/* Rooms List */}
      {rooms.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-[#262B38] rounded-full flex items-center justify-center mx-auto mb-4">
            <Plus className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-white mb-2">Nenhum grupo ainda</h3>
          <p className="text-gray-400 mb-4">
            Crie seu primeiro grupo para começar a conversar com outros usuários
          </p>
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="bg-primary text-white hover:bg-primary/90"
          >
            <Plus className="w-4 h-4 mr-2" />
            Criar Primeiro Grupo
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {rooms.map((room) => (
            <UserRoomCard
              key={room.id}
              room={room}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onLeave={handleLeave}
              onManageMembers={handleManageMembers}
            />
          ))}
        </div>
      )}

      {/* Dialogs */}
      <CreateRoomDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
      />

      {selectedRoom && (
        <>
          <EditRoomDialog
            open={showEditDialog}
            onOpenChange={setShowEditDialog}
            room={selectedRoom}
          />
          <ManageMembersDialog
            open={showMembersDialog}
            onOpenChange={setShowMembersDialog}
            room={selectedRoom}
          />
        </>
      )}

      <DeleteRoomDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={confirmDelete}
      />
    </div>
  );
}