import test from 'node:test';
import assert from 'node:assert/strict';
import { allocateUniquePublicId, generatePublicId, isValidPublicId } from './publicId';

test('generatePublicId returns 12 numeric digits without leading zero', () => {
  for (let i = 0; i < 50; i += 1) {
    const id = generatePublicId();
    assert.equal(id.length, 12);
    assert.equal(isValidPublicId(id), true);
    assert.notEqual(id[0], '0');
  }
});

test('allocateUniquePublicId retries when collision occurs', async () => {
  const taken = new Set<string>();
  let calls = 0;
  let seq = 0;
  const deterministicRandom = () => {
    seq += 1;
    return seq <= 12 ? 0.2 : 0.7;
  };
  const firstCandidate = generatePublicId(() => 0.2);
  taken.add(firstCandidate);

  const allocated = await allocateUniquePublicId(
    async (candidate) => {
      calls += 1;
      return taken.has(candidate);
    },
    10,
    deterministicRandom
  );

  assert.equal(calls, 2);
  assert.notEqual(allocated, firstCandidate);
  assert.equal(isValidPublicId(allocated), true);
});
