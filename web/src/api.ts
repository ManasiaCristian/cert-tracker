export interface Requirement {
  id: number;
  category: string;
  title: string;
  status: 'missing' | 'in_review' | 'approved';
  evidenceUrl: string | null;
}

export interface Checklist {
  items: Requirement[];
  progress: { approved: number; total: number; percent: number };
}

async function send<T>(url: string, body?: unknown): Promise<T> {
  const response = await fetch(url, body === undefined ? undefined : {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.error ?? `The server answered ${response.status}.`);
  return result;
}

export const getChecklist = () => send<Checklist>('/api/requirements');

export const submitEvidence = (id: number, evidenceUrl: string) =>
  send<Requirement>(`/api/requirements/${id}/evidence`, { evidenceUrl });

export const review = (id: number, approved: boolean) =>
  send<Requirement>(`/api/requirements/${id}/review`, { approved });
