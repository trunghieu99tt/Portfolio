import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatDuration, formatMonth, monthsBetween } from '../src/lib/dates.ts'

test('job dates', () => {
  assert.equal(monthsBetween('2022-12', '2024-08'), 21)
  assert.equal(monthsBetween('2024-09', '2024-09'), 1)
  assert.deepEqual([1, 12, 21, 28].map(formatDuration), ['1 mo', '1 yr', '1 yr 9 mos', '2 yrs 4 mos'])
  assert.equal(formatMonth('2022-12'), 'Dec 2022')
})
