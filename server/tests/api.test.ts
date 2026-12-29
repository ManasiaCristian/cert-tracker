import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, test } from 'node:test';
import { createApp } from '../src/app.ts';
import { openDatabase } from '../src/database.ts';

let server: Server;
let baseUrl: string;

// Every test gets a fresh in-memory database, so the order of the tests does not matter.
beforeEach(async () => {
  await new Promise<void>((ready) => {
    server = createApp(openDatabase(':memory:')).listen(0, () => ready());
  });
  baseUrl = `http://localhost:${(server.address() as AddressInfo).port}/api/requirements`;
});

afterEach(() => {
  server.closeAllConnections();
  server.close();
});

async function put(path: string, body: unknown) {
  const response = await fetch(`${baseUrl}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

const getAll = async () => (await fetch(baseUrl)).json();

test('the checklist starts with nothing approved', async () => {
  const { items, progress } = await getAll();
  assert.equal(items.length, 5);
  assert.deepEqual(progress, { approved: 0, total: 5, percent: 0 });
});

test('evidence moves a requirement to review, and approval raises the progress', async () => {
  const sent = await put('/1/evidence', { evidenceUrl: 'https://example.com/energy.pdf' });
  assert.equal(sent.body.status, 'in_review');

  const approved = await put('/1/review', { approved: true });
  assert.equal(approved.body.status, 'approved');
  assert.equal((await getAll()).progress.percent, 20);
});

test('a requirement without evidence cannot be approved', async () => {
  const result = await put('/2/review', { approved: true });
  assert.equal(result.status, 409);
});

test('new evidence on an approved requirement needs a new review', async () => {
  await put('/1/evidence', { evidenceUrl: 'https://example.com/old.pdf' });
  await put('/1/review', { approved: true });

  const updated = await put('/1/evidence', { evidenceUrl: 'https://example.com/new.pdf' });

  assert.equal(updated.body.status, 'in_review');
  assert.equal((await getAll()).progress.approved, 0);
});

test('evidence must be a web link', async () => {
  for (const evidenceUrl of ['', 'energy.pdf', 'javascript:alert(1)', 42, undefined]) {
    assert.equal((await put('/1/evidence', { evidenceUrl })).status, 400, String(evidenceUrl));
  }
});

test('a missing requirement returns 404 and broken JSON returns 400', async () => {
  assert.equal((await put('/99/evidence', { evidenceUrl: 'https://example.com' })).status, 404);
  assert.equal((await put('/1/evidence', '{ not json')).status, 400);
});
