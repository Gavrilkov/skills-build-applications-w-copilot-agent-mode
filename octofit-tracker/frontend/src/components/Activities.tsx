import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = { type: string; minutes: number; points: number };
const loadActivities = () => getJson<Record<string, Activity[]>>('/api/activities');

export default function Activities() {
  return (
    <CapabilityCard<Activity>
      title="Activities"
      description="Track student activity minutes and points."
      load={loadActivities}
      dataKey="activities"
      emptyMessage="No activities yet."
      renderItem={(activity) => `${activity.type} — ${activity.minutes} minutes, ${activity.points} points`}
    />
  );
}
