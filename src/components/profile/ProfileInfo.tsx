import { useState } from "react";
import { useSupabaseClient } from "@supabase/auth-helpers-react";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Profile } from "./types";
import { Badge } from "@/components/ui/badge";
import { Edit2, Save, X } from "lucide-react";

interface ProfileInfoProps {
  profile: Profile;
  isOwnProfile: boolean;
  onProfileUpdate: () => void;
}

export function ProfileInfo({ profile, isOwnProfile, onProfileUpdate }: ProfileInfoProps) {
  const supabase = useSupabaseClient();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState(profile);

  const handleSave = async () => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          bio: editedProfile.bio,
          contact_info: editedProfile.contact_info,
          interests: editedProfile.interests,
        })
        .eq('user_id', profile.user_id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
      
      onProfileUpdate();
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Error",
        description: "Failed to update profile",
        variant: "destructive",
      });
    }
  };

  const handleInterestAdd = (interest: string) => {
    if (!editedProfile.interests) {
      setEditedProfile({
        ...editedProfile,
        interests: [interest],
      });
    } else if (!editedProfile.interests.includes(interest)) {
      setEditedProfile({
        ...editedProfile,
        interests: [...editedProfile.interests, interest],
      });
    }
  };

  const handleInterestRemove = (interest: string) => {
    if (editedProfile.interests) {
      setEditedProfile({
        ...editedProfile,
        interests: editedProfile.interests.filter((i) => i !== interest),
      });
    }
  };

  return (
    <div className="p-4">
      <div className="bg-dark-lighter/50 backdrop-blur-sm rounded-2xl p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-white">Sobre</h2>
          {isOwnProfile && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                if (isEditing) {
                  setEditedProfile(profile);
                }
                setIsEditing(!isEditing);
              }}
            >
              {isEditing ? <X className="h-4 w-4" /> : <Edit2 className="h-4 w-4" />}
            </Button>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400">Bio</label>
              <Textarea
                value={editedProfile.bio || ""}
                onChange={(e) =>
                  setEditedProfile({ ...editedProfile, bio: e.target.value })
                }
                placeholder="Tell us about yourself..."
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-sm text-gray-400">Interests</label>
              <Input
                placeholder="Add interest and press Enter"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    const input = e.currentTarget;
                    handleInterestAdd(input.value);
                    input.value = "";
                  }
                }}
                className="mt-1"
              />
              <div className="flex flex-wrap gap-2 mt-2">
                {editedProfile.interests?.map((interest) => (
                  <Badge
                    key={interest}
                    variant="secondary"
                    className="cursor-pointer"
                    onClick={() => handleInterestRemove(interest)}
                  >
                    {interest} <X className="h-3 w-3 ml-1" />
                  </Badge>
                ))}
              </div>
            </div>

            <Button onClick={handleSave} className="w-full">
              <Save className="h-4 w-4 mr-2" /> Save Changes
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {profile.bio && (
              <div>
                <h3 className="text-sm text-gray-400">Bio</h3>
                <p className="text-white mt-1">{profile.bio}</p>
              </div>
            )}

            {profile.interests && profile.interests.length > 0 && (
              <div>
                <h3 className="text-sm text-gray-400">Interests</h3>
                <div className="flex flex-wrap gap-2 mt-2">
                  {profile.interests.map((interest) => (
                    <Badge key={interest} variant="secondary">
                      {interest}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className="text-sm text-gray-400">Status</h3>
              <Badge
                variant={profile.availability_status === "online" ? "success" : "secondary"}
                className="mt-1"
              >
                {profile.availability_status === "online" ? "Online" : "Offline"}
              </Badge>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}