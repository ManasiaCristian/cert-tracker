import { DatabaseSync } from 'node:sqlite';

export type Status = 'missing' | 'in_review' | 'approved';

export interface Requirement {
  id: number;
  category: string;
  title: string;
  status: Status;
  evidenceUrl: string | null;
}

// The starting checklist. The items are made-up examples, not a real standard.
const examples = [
  ['Energy', 'Record electricity use for the last 12 months'],
  ['Energy', 'List the machines that use the most energy'],
  ['Emissions', 'Calculate direct CO2 emissions'],
  ['Emissions', 'Set a yearly reduction target'],
  ['Documents', 'Upload the signed environmental policy'],
];

/** Opens the database, and creates and fills the table on the first run. */
export function openDatabase(file: string): DatabaseSync {
  const db = new DatabaseSync(file);

  db.exec(`
    CREATE TABLE IF NOT EXISTS requirements (
      id          INTEGER PRIMARY KEY,
      category    TEXT NOT NULL,
      title       TEXT NOT NULL,
      status      TEXT NOT NULL DEFAULT 'missing'
                  CHECK (status IN ('missing', 'in_review', 'approved')),
      evidenceUrl TEXT
    )`);

  const { count } = db.prepare('SELECT COUNT(*) AS count FROM requirements').get() as { count: number };
  if (count === 0) {
    const insert = db.prepare('INSERT INTO requirements (category, title) VALUES (?, ?)');
    for (const [category, title] of examples) insert.run(category, title);
  }

  return db;
}
