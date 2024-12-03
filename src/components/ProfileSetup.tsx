import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { useToast } from "./ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

export const ProfileSetup = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    fullName: "",
    age: "",
    maritalStatus: "single",
    city: "",
    state: "",
  });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAvatarFile(e.target.files[0]);
    }
  };

  const handleGalleryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      if (files.length > 4) {
        toast({
          title: "Limite excedido",
          description: "Por favor, selecione apenas 4 fotos para a galeria.",
          variant: "destructive",
        });
        return;
      }
      setGalleryFiles(files);
    }
  };

  const uploadFile = async (file: File, bucket: string) => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file);

    if (error) throw error;
    
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(fileName);
      
    return publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("No user found");

      // Upload avatar
      const avatarUrl = avatarFile 
        ? await uploadFile(avatarFile, "user-content")
        : null;

      // Create profile
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .insert({
          user_id: user.id,
          full_name: profileData.fullName,
          age: parseInt(profileData.age),
          marital_status: profileData.maritalStatus,
          city: profileData.city,
          state: profileData.state,
          avatar_url: avatarUrl,
        })
        .select()
        .single();

      if (profileError) throw profileError;

      // Upload gallery photos
      const uploadPromises = galleryFiles.map((file) =>
        uploadFile(file, "user-content")
      );
      const photoUrls = await Promise.all(uploadPromises);

      // Create gallery entries
      const galleryData = photoUrls.map((url) => ({
        profile_id: profile.id,
        photo_url: url,
      }));

      const { error: galleryError } = await supabase
        .from("gallery_photos")
        .insert(galleryData);

      if (galleryError) throw galleryError;

      toast({
        title: "Perfil criado com sucesso!",
        description: "Bem-vindo ao BrasilChat!",
      });

      navigate("/salas");
    } catch (error: any) {
      toast({
        title: "Erro ao criar perfil",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-8 text-3xl font-bold text-primary">Complete seu perfil</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="fullName">Nome completo</Label>
              <Input
                id="fullName"
                name="fullName"
                value={profileData.fullName}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <Label htmlFor="age">Idade</Label>
              <Input
                id="age"
                name="age"
                type="number"
                value={profileData.age}
                onChange={handleInputChange}
                required
                min="18"
              />
            </div>

            <div>
              <Label>Estado civil</Label>
              <RadioGroup
                value={profileData.maritalStatus}
                onValueChange={(value) =>
                  setProfileData((prev) => ({ ...prev, maritalStatus: value }))
                }
                className="flex space-x-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="single" id="single" />
                  <Label htmlFor="single">Solteiro(a)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="married" id="married" />
                  <Label htmlFor="married">Casado(a)</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label htmlFor="city">Cidade</Label>
              <Input
                id="city"
                name="city"
                value={profileData.city}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <Label htmlFor="state">Estado</Label>
              <Input
                id="state"
                name="state"
                value={profileData.state}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <Label htmlFor="avatar">Foto de perfil</Label>
              <Input
                id="avatar"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                required
                className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
              />
            </div>

            <div>
              <Label htmlFor="gallery">Fotos da galeria (4 fotos)</Label>
              <Input
                id="gallery"
                type="file"
                accept="image/*"
                multiple
                onChange={handleGalleryChange}
                required
                className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Criando perfil..." : "Concluir cadastro"}
          </Button>
        </form>
      </div>
    </div>
  );
};