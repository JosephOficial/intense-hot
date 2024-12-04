import { GroupCard } from "./GroupCard";

interface GroupListProps {
  groups: Array<{
    id: string;
    name: string;
    members: number;
    image: string;
    isHot?: boolean;
  }>;
  messageCount: Record<string, number>;
  onGroupClick: (groupId: string, groupName: string) => void;
}

export function GroupList({ groups, messageCount, onGroupClick }: GroupListProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-theme-fade mt-4">
      {groups.map((group) => (
        <GroupCard
          key={group.id}
          group={group}
          messageCount={messageCount[group.id] || 0}
          onClick={() => onGroupClick(group.id, group.name)}
        />
      ))}
    </div>
  );
}