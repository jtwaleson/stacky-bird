import { test } from 'node:test'
import assert from 'node:assert/strict'
import { retryGoal, targetsFor, personalBests, starsFor, inventoryKey } from '../src/scoring.ts'

const run = (blocksUsed, cycles, maxConcurrency = 1) => ({ blocksUsed, cycles, maxConcurrency })
test('Personal records start with the actual run, independently of author benchmarks', () => {
    assert.deepEqual(personalBests(run(7, 50)), run(7, 50))
    assert.deepEqual(personalBests(run(4, 70, 2), run(7, 50)), run(4, 50))
    assert.equal(inventoryKey(['LEFT', 'DOWN']), inventoryKey(['DOWN', 'LEFT']))
})
test('A faster route requiring more blocks is an alternative, not an impossible combined goal', () => {
    const base = run(0, 5)
    const jump = { ...run(1, 4), requires: ['JMP1'] }
    assert.deepEqual(targetsFor(base, [jump], ['LEFT']), [base])
    const goals = targetsFor(base, [jump], ['LEFT', 'JMP1'])
    assert.equal(goals.length, 2)
    assert.equal(starsFor(run(1, 5), goals), 2)
    assert.equal(starsFor(jump, goals), 3)
    assert.equal(starsFor(base, goals), 3)
    assert.equal(starsFor(run(3, 10), goals), 1)
})
test('Only eligible upgrades replace a dominated target', () => {
    const base = run(3, 135)
    const read = { ...run(2, 99), requires: ['DOWN', 'READ'] }
    assert.deepEqual(targetsFor(base, [read], ['DOWN']), [base])
    assert.deepEqual(targetsFor(base, [read], ['DOWN', 'READ']), [read])
})
test('Retry advice respects trade-offs and only names missed targets', () => {
    const slow = run(2, 12)
    const fast = run(4, 8)
    const goals = [slow, fast]
    assert.equal(retryGoal(fast, goals), undefined)
    assert.equal(retryGoal(slow, goals), undefined)
    assert.equal(retryGoal(fast, []), undefined)
    assert.deepEqual(retryGoal(run(3, 12), goals), { target: slow, metrics: ['blocksUsed'] })
    assert.deepEqual(retryGoal(run(2, 15), goals), { target: slow, metrics: ['cycles'] })
    assert.deepEqual(retryGoal(run(4, 8, 2), goals), { target: fast, metrics: ['maxConcurrency'] })
    assert.deepEqual(retryGoal(run(5, 14), goals), {
        target: slow,
        metrics: ['blocksUsed', 'cycles'],
    })
})
