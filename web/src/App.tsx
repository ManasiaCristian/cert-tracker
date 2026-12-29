import { useEffect, useState } from 'react';
import { getChecklist, review, submitEvidence } from './api';
import type { Checklist } from './api';
import { RequirementCard } from './RequirementCard';

export function App() {
  const [checklist, setChecklist] = useState<Checklist | null>(null);
  const [error, setError] = useState('');

  // Runs an action, then loads the checklist again so the page always shows the server's data.
  async function run(action?: () => Promise<unknown>) {
    try {
      setError('');
      await action?.();
      setChecklist(await getChecklist());
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Something went wrong.');
    }
  }

  useEffect(() => {
    void run();
  }, []);

  if (!checklist) return <main>{error ? <p role="alert">{error}</p> : <p>Loading…</p>}</main>;

  const { items, progress } = checklist;
  const categories = [...new Set(items.map((item) => item.category))];

  return (
    <main>
      <h1>Certification Tracker</h1>
      <label>
        {progress.approved} of {progress.total} approved ({progress.percent}%)
        <progress value={progress.approved} max={progress.total} />
      </label>

      {error && <p className="error" role="alert">{error}</p>}

      {categories.map((category) => (
        <section key={category}>
          <h2>{category}</h2>
          {items
            .filter((item) => item.category === category)
            .map((item) => (
              <RequirementCard
                key={item.id}
                item={item}
                onSubmit={(url) => run(() => submitEvidence(item.id, url))}
                onReview={(approved) => run(() => review(item.id, approved))}
              />
            ))}
        </section>
      ))}
    </main>
  );
}
