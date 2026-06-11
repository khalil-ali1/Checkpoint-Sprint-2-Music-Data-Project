import assert from "node:assert";
import test from "node:test";
import { isFridayNight } from "./analytics.mjs";
import { getListenEvents } from './data.mjs';

// Friday Night Verification Utility Test:
test('Should flag exactly 5:00 PM on Friday as true', () => {
  assert.equal(isFridayNight('2026-06-05T17:00:00'), true);
});

test('Should flag 11:30 PM on Friday night as true', () => {
  assert.equal(isFridayNight('2026-06-05T23:30:00'), true);
});

test('Should flag Saturday morning 3:59 AM as true', () => {
  assert.equal(isFridayNight('2026-06-06T03:59:00'), true);
});

test('Should flag Saturday morning 4:01 AM as false', () => {
  assert.equal(isFridayNight('2026-06-06T04:01:00'), false);
});

test('Should flag Thursday afternoon as false', () => {
  assert.equal(isFridayNight('2026-06-04T15:00:00'), false);
});


// User 4 has no data:
test('User 4 did not listen to music', () => {
  assert.equal(getListenEvents('4')?.length || 0, 0)
});