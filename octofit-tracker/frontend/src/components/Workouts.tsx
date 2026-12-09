import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Suggestion = { title: string; reason: string };
const loadSuggestions = () => getJson<Record<string, Suggestion[]>>(
  `/api/workouts/suggestions/${encodeURIComponent('mona@example.com')}`,
);

export default function Workouts() {
  return (
    <CapabilityCard<Suggestion>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      load={loadSuggestions}
      dataKey="suggestions"
      emptyMessage="No workout suggestions yet."
      renderItem={(suggestion) => <>{suggestion.title} — {suggestion.reason}</>}
    />
  );
}
