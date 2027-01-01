import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { registerHooks } from 'node:module'

// Resolve the extensionless imports Vite handles in the browser.
registerHooks({
    resolve(specifier, context, next) {
        if (!context.parentURL?.endsWith('.ts')) return next(specifier, context)
        if (specifier === 'lodash/isEqual') return next('lodash/isEqual.js', context)
        if (/^\.{1,2}\/(instructions|sounds|util|scoring)$/.test(specifier))
            return next(specifier + '.ts', context)
        return next(specifier, context)
    },
})
Object.defineProperty(globalThis, 'localStorage', {
    value: { getItem: () => null, setItem: () => {} },
})
const { default: ops } = await import('../src/instructions.ts')
const levels = {}
for (const file of readdirSync('src/levels').filter((f) => f.endsWith('.ts'))) {
    levels[file.slice(0, -3)] = (await import('../src/levels/' + file)).default
}
const languages = ['en', 'es', 'nl'].map((lang) =>
    JSON.parse(readFileSync('src/translations/' + lang + '.json', 'utf8')),
)
test('Every puzzle can be reached from the first one and has valid tiles and translations', () => {
    const seen = new Set(['0001'])
    for (const id of seen) {
        const level = levels[id]
        assert.ok(level, 'Missing level ' + id)
        for (const target of level.unlocksLevels) seen.add(target)
        for (const code of [
            ...level.unlocksInstructions,
            ...(level.targets ?? []).flatMap((t) => t.requires),
        ])
            assert.ok(ops[code], code)
        for (const lang of languages)
            assert.ok(lang.levels[id]?.displayName && lang.levels[id].description, id)
        const occupied = new Set()
        for (const { x, y, description } of level.levelTiles) {
            assert.ok(x >= 1 && x <= (level.cols ?? 7) && y >= 1 && y <= (level.rows ?? 7), id)
            assert.ok(!occupied.has(x + ',' + y), id + ' duplicate ' + x + ',' + y)
            occupied.add(x + ',' + y)
            assert.ok(ops[description.split('.')[1]], description)
        }
        for (const op of ['STRT', 'FINI'])
            assert.ok(
                level.levelTiles.some((t) => t.description === ops[op].description),
                id,
            )
    }
    assert.equal(seen.size, Object.keys(levels).length)
})
test('Switches update every door, and closing a door blocks the bird', async () => {
    const doors = [{ name: 'DOOR' }, { name: 'DOOR' }]
    let reason
    const board = {
        allTiles: doors,
        dieBird: (key) => {
            reason = key
        },
    }
    await ops.SWCH.execute({}, board)
    assert.ok(doors.every((d) => d.state === 1))
    await ops.DOOR.execute({}, board, doors[0])
    assert.equal(reason, undefined)
    await ops.SWCH.execute({}, board)
    await ops.DOOR.execute({}, board, doors[0])
    assert.equal(reason, 'errors.lockedDoor')
})
test('Phones wait for each other and transfer exactly one item, including zero', async () => {
    const caller = { x: 1, y: 1, stack: [34, 0] }
    const other = { x: 2, y: 2, stack: [] }
    const phone = { name: 'CALL', x: 1, y: 1 }
    const board = { birds: [caller, other], allTiles: [phone, { name: 'PICK', x: 3, y: 2 }] }
    assert.equal(await ops.CALL.execute(caller, board, phone), 'NOMOVE')
    other.x = 3
    assert.equal(await ops.PICK.execute(other, board), 'NOMOVE')
    await ops.CALL.execute(caller, board, phone)
    assert.equal(await ops.PICK.execute(other, board), undefined)
    assert.deepEqual(caller.stack, [34])
    assert.deepEqual(other.stack, [0])
    assert.equal(await ops.PICK.execute(other, board), 'NOMOVE')
})
test('Rotation and validation agree about the top of the stack', async () => {
    for (const { input, finalStack } of levels['2018'].validation) {
        const bird = { stack: [...input] }
        await ops.ROTA.execute(bird, {})
        assert.deepEqual(bird.stack.reverse(), finalStack)
    }
})
