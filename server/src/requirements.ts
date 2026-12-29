import type { DatabaseSync } from 'node:sqlite';
import type { Requirement } from './database.ts';

/** Thrown when a request breaks a rule. The app turns it into an HTTP error. */
export class RuleError extends Error {
  readonly httpStatus: number;

  constructor(httpStatus: number, message: string) {
    super(message);
    this.httpStatus = httpStatus;
  }
}

/** The checklist and its rules. It knows nothing about HTTP, so it is easy to test. */
export class Requirements {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  list(): Requirement[] {
    return this.db
      .prepare('SELECT * FROM requirements ORDER BY category, id')
      .all() as unknown as Requirement[];
  }

  progress() {
    const all = this.list();
    const approved = all.filter((item) => item.status === 'approved').length;
    return {
      approved,
      total: all.length,
      percent: all.length === 0 ? 0 : Math.round((approved / all.length) * 100),
    };
  }

  /** Adding evidence always sends the requirement to review, even if it was approved before. */
  submitEvidence(id: number, evidenceUrl: unknown): Requirement {
    this.find(id);
    if (typeof evidenceUrl !== 'string' || !isWebLink(evidenceUrl)) {
      throw new RuleError(400, 'Evidence must be a link that starts with http:// or https://');
    }
    this.db
      .prepare(`UPDATE requirements SET evidenceUrl = ?, status = 'in_review' WHERE id = ?`)
      .run(evidenceUrl, id);
    return this.find(id);
  }

  /** Only a requirement that is in review can be approved or sent back. */
  review(id: number, approved: unknown): Requirement {
    if (typeof approved !== 'boolean') throw new RuleError(400, '"approved" must be true or false');
    if (this.find(id).status !== 'in_review') {
      throw new RuleError(409, 'Only a requirement that is in review can be approved or rejected');
    }
    this.db
      .prepare('UPDATE requirements SET status = ? WHERE id = ?')
      .run(approved ? 'approved' : 'missing', id);
    return this.find(id);
  }

  private find(id: number): Requirement {
    const row = this.db.prepare('SELECT * FROM requirements WHERE id = ?').get(id);
    if (!row) throw new RuleError(404, 'This requirement does not exist');
    return row as unknown as Requirement;
  }
}

function isWebLink(text: string): boolean {
  return URL.canParse(text) && ['http:', 'https:'].includes(new URL(text).protocol);
}
