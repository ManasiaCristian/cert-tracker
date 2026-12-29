import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Requirement } from './api';

const statusName = { missing: 'Missing', in_review: 'In review', approved: 'Approved' };

interface Props {
  item: Requirement;
  onSubmit: (evidenceUrl: string) => void;
  onReview: (approved: boolean) => void;
}

export function RequirementCard({ item, onSubmit, onReview }: Props) {
  const [url, setUrl] = useState(item.evidenceUrl ?? '');

  function submit(event: FormEvent) {
    event.preventDefault();
    onSubmit(url);
  }

  return (
    <article>
      <header>
        <strong>{item.title}</strong>
        <span className={item.status}>{statusName[item.status]}</span>
      </header>

      <form onSubmit={submit}>
        <input
          type="url"
          required
          aria-label={`Evidence link for: ${item.title}`}
          placeholder="https://… link to the evidence"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
        />
        <button>Send for review</button>
      </form>

      {item.status === 'in_review' && (
        <p>
          <button onClick={() => onReview(true)}>Approve</button>{' '}
          <button className="plain" onClick={() => onReview(false)}>Reject</button>
        </p>
      )}
    </article>
  );
}
