import { test } from 'node:test'
import assert from 'node:assert/strict'
import { useTileDrag } from '../src/useTileDrag.ts'

const cell = { x: 2, y: 3 }
const origin = { x: 1, y: 3 }
const event = (x, options = {}) => ({
    currentTarget: { offsetWidth: 90, setPointerCapture() {} },
    button: 0,
    isPrimary: true,
    pointerId: 1,
    clientX: x,
    clientY: 30,
    ...options,
})
test('Dragging snaps to valid cells, caps the preview and distinguishes move from copy', () => {
    const drops = []
    const { start, preview, listeners } = useTileDrag(
        (x) => (x > 20 ? cell : undefined),
        (...args) => drops.push(args),
    )
    for (const ctrlKey of [false, true]) {
        start(event(10), 'DOWN', origin)
        listeners.pointermove(event(30))
        assert.equal(preview.value.size, 64)
        assert.deepEqual(preview.value.target, cell)
        listeners.pointerup(event(30, { ctrlKey }))
        assert.equal(preview.value, undefined)
    }
    assert.deepEqual(drops, [
        ['DOWN', cell, origin],
        ['DOWN', cell, undefined],
    ])
})
test('Taps, cancellations and invalid drops leave the original in place', () => {
    const { start, preview, listeners } = useTileDrag(
        (x) => (x > 20 ? cell : undefined),
        () => assert.fail('unexpected drop'),
    )
    start(event(30), 'LEFT')
    listeners.pointermove(event(32))
    assert.equal(preview.value, undefined)
    listeners.pointerup(event(32))
    start(event(0), 'LEFT', origin)
    listeners.pointermove(event(30))
    listeners.pointercancel(event(30))
    listeners.pointerup(event(30))
    start(event(0), 'LEFT', origin)
    listeners.pointermove(event(30))
    listeners.pointerup(event(10))
    assert.equal(preview.value, undefined)
})
