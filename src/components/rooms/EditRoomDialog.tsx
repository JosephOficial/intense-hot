import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Loader2, Upload, Image as ImageIcon } from 'lucide-react';
import { useUserRooms, UserRoom } from '@/hooks/useUserRooms';

interface EditRoomDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  room: UserRoom;
}

export function EditRoomDialog({ open, onOpenChange, room }: EditRoomDialogProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image_url: '',
    room_type: 'public' as 'public' | 'private'
  });
  const { updateRoom } = useUserRooms();
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (room) {
      setFormData({
        name: room.name,
        description: room.description || '',
        image_url: room.image_url || '',
        room_type: room.room_type
      });
    }
  }, [room]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) return;

    setUpdating(true);
    const success = await updateRoom(room.id, formData);
    if (success) {
      onOpenChange(false);
    }
    setUpdating(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setFormData(prev => ({ ...prev, image_url: imageUrl }));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-[#1A1F2C] border-white/10">
        <DialogHeader>
          <DialogTitle className="text-white">Editar Grupo</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-white">Nome do Grupo *</Label>
            <Input
              id="name"
              placeholder="Digite o nome do grupo"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="bg-[#262B38] border-white/10 text-white placeholder:text-gray-400"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-white">Descrição</Label>
            <Textarea
              id="description"
              placeholder="Descreva seu grupo (opcional)"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="bg-[#262B38] border-white/10 text-white placeholder:text-gray-400 resize-none"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-white">Imagem do Grupo</Label>
            <div className="flex items-center gap-2">
              {formData.image_url ? (
                <div className="relative w-16 h-16 rounded-lg overflow-hidden">
                  <img 
                    src={formData.image_url} 
                    alt="Preview" 
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, image_url: '' }))}
                    className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-xs"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <div className="w-16 h-16 bg-[#262B38] border border-white/10 rounded-lg flex items-center justify-center">
                  <ImageIcon className="w-6 h-6 text-gray-400" />
                </div>
              )}
              <div className="flex-1">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                />
                <Label 
                  htmlFor="image-upload"
                  className="inline-flex items-center gap-2 px-3 py-2 bg-[#262B38] border border-white/10 rounded-md text-white cursor-pointer hover:bg-white/5 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  Alterar Imagem
                </Label>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-white">Tipo de Grupo</Label>
            <RadioGroup
              value={formData.room_type}
              onValueChange={(value: 'public' | 'private') => 
                setFormData(prev => ({ ...prev, room_type: value }))
              }
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="public" id="public" />
                <Label htmlFor="public" className="text-white cursor-pointer">
                  Pública - Qualquer pessoa pode entrar
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="private" id="private" />
                <Label htmlFor="private" className="text-white cursor-pointer">
                  Privada - Precisa de autorização para entrar
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="text-white hover:bg-white/10"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={updating || !formData.name.trim()}
              className="bg-primary text-white hover:bg-primary/90"
            >
              {updating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                'Salvar Alterações'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}