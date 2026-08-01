import { memo } from "react";

interface UserCounterProps {
  totalUsers: number;
  onlineUsers: number;
}

export const UserCounter = memo(function UserCounter({ 
  totalUsers, 
  onlineUsers 
}: UserCounterProps) {
  return (
    <div className="mx-auto w-fit mt-5 mb-2">
      <div className="bg-black/30 backdrop-blur-xl rounded-2xl px-5 py-3.5 border border-white/10 shadow-lg transition-all duration-300 hover:border-white hover:border-opacity-70 hover:shadow-white/20">
        <div className="space-y-2 font-mono">
          <div className="flex items-center justify-between gap-4">
            <div className="text-primary text-lg">
              <span className="opacity-70">Total:</span>
              <span className="ml-2 text-xl">{totalUsers.toString().padStart(2, '0')}</span>
            </div>
            <div className="w-px h-6 bg-primary/20" />
            <div className="text-primary text-lg">
              <span className="opacity-70">Online:</span>
              <span className="ml-2 text-xl">{onlineUsers.toString().padStart(2, '0')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});