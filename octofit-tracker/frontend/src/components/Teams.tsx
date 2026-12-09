import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; members: string[] };
const loadTeams = () => getJson<Record<string, Team[]>>('/api/teams');

export default function Teams() {
  return (
    <CapabilityCard<Team>
      title="Teams"
      description="Manage teams and members."
      load={loadTeams}
      dataKey="teams"
      emptyMessage="No teams yet."
      renderItem={(team) => `${team.name} — ${team.members.length} members`}
    />
  );
}
