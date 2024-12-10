import { BottomNav } from "@/components/BottomNav";
import { ChatLayout } from "@/components/chat/ChatLayout";

const Chat = () => {
  return (
    <div className="min-h-screen bg-dark">
      <ChatLayout>
        {/* Chat list items will be rendered here */}
        <div className="flex flex-col">
          {/* Example chat items - these will be dynamic later */}
          <div className="flex items-center gap-3 p-3 hover:bg-[#242F3D] cursor-pointer border-b border-[#232E3C]">
            <div className="w-12 h-12 rounded-full bg-[#2B5278] flex items-center justify-center text-white">
              JJ
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-center">
                <h3 className="text-white font-medium">J.J.</h3>
                <span className="text-xs text-[#6C7883]">17:03</span>
              </div>
              <p className="text-sm text-[#6C7883] truncate">📷 Foto</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 hover:bg-[#242F3D] cursor-pointer border-b border-[#232E3C]">
            <div className="w-12 h-12 rounded-full bg-[#2B5278] flex items-center justify-center text-white">
              IN
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-center">
                <h3 className="text-white font-medium">INTENSE</h3>
                <span className="text-xs text-[#6C7883]">11:42</span>
              </div>
              <p className="text-sm text-[#6C7883] truncate">📷 Foto</p>
            </div>
          </div>
        </div>
      </ChatLayout>
      <BottomNav />
    </div>
  );
};

export default Chat;