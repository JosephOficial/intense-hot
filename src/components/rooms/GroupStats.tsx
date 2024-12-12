interface GroupStatsProps {
  onlineUsers: number;
  messageCount: number;
}

export function GroupStats({ onlineUsers, messageCount }: GroupStatsProps) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-gray-300">
        {onlineUsers} participantes online
      </p>
      <p className="text-sm text-gray-300">
        {messageCount} mensagens
      </p>
    </div>
  );
}