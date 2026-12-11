import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { table } from '../src/data.ts';

const headers = html => [...html.matchAll(/<th scope="col">([^<]*)<\/th>/g)].map(m => m[1]);
const columns = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`column${i + 1}`, i]));

test('the published S10 study shows both confidence bounds after its provenance columns', () => {
  const { studies } = JSON.parse(readFileSync(new URL('../public/data/studies.json', import.meta.url), 'utf8'));
  const [{ table: rows }] = studies.filter(study => study.id === 'S10');
  const labels = headers(table(rows, 1));
  assert.deepEqual(labels.slice(0, 10), Object.keys(rows[0]).slice(0, 10).map(k => k.replaceAll('_', ' ')));
  assert.deepEqual(labels.slice(10), ['lower', 'upper']);
});

test('a bound already in the ten-column window remains adjacent to its peer', () => {
  const { column10, ...nine } = columns;
  const labels = headers(table([{ ...nine, lower: 2, column10, upper: 4 }]));
  assert.deepEqual(labels, [...Object.keys(nine), 'lower', 'upper']);
});

test('rows without paired bounds keep the existing ten-column limit', () => {
  assert.deepEqual(headers(table([{ ...columns, extra: 'not shown' }])), Object.keys(columns));
});
