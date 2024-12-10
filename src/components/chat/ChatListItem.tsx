interface ChatListItemProps {
  name: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unread: number;
}

export function ChatListItem({ name, avatar, lastMessage, time, unread }: ChatListItemProps) {
  return (
    <div className="flex items-center gap-3 p-3 hover:bg-[#242F3D] cursor-pointer border-b border-[#232E3C] transition-colors">
      <div className="w-12 h-12 rounded-full bg-[#2B5278] flex items-center justify-center text-white font-medium overflow-hidden">
        {typeof avatar === 'string' && avatar.startsWith('http') ? (
          <img src={avatar} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span>{avatar[0].toUpperCase()}</span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-center">
          <h3 className="text-white font-medium truncate">{name}</h3>
          <span className="text-xs text-[#6C7883] flex-shrink-0">{time}</span>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-[#6C7883] truncate">{lastMessage}</p>
          {unread > 0 && (
            <span className="ml-2 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0">
              {unread}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}