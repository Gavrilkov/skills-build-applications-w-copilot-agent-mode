import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Ranking = { teamName: string; totalPoints: number; rank: number };
const loadLeaderboard = () => getJson<Record<string, Ranking[]>>('/api/leaderboard');

export default function Leaderboard() {
  return (
    <CapabilityCard<Ranking>
      title="Leaderboard"
      description="Compare team point totals."
      load={loadLeaderboard}
      dataKey="leaderboard"
      emptyMessage="No rankings yet."
      renderItem={(ranking) => `#${ranking.rank} ${ranking.teamName} — ${ranking.totalPoints} points`}
    />
  );
}
