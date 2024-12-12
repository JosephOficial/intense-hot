interface GroupStatsProps {
  onlineUsers: number;
  messageCount: number;
}

export function GroupStats({ onlineUsers, messageCount }: GroupStatsProps) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-gray-300">
        {onlineUsers} {onlineUsers === 1 ? 'participante online' : 'participantes online'}
      </p>
      <p className="text-sm text-gray-300">
        {messageCount} {messageCount === 1 ? 'mensagem' : 'mensagens'}
      </p>
    </div>
  );
}