import { blockDemos, chapters } from '../src/blockDemos.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { createPinia, setActivePinia } from 'pinia'

// Resolve the extensionless imports Vite handles in the browser.
registerHooks({
    resolve(specifier, context, next) {
        if (!context.parentURL?.endsWith('.ts')) return next(specifier, context)
        if (specifier === 'lodash/isEqual') return next('lodash/isEqual.js', context)
        if (/^\.{1,2}\/(instructions|sounds|util|scoring|progression)$/.test(specifier))
            return next(specifier + '.ts', context)
        return next(specifier, context)
    },
})
const saved = new Map()
Object.defineProperty(globalThis, 'localStorage', {
    value: {
        getItem: (key) => saved.get(key) ?? null,
        setItem: (key, value) => saved.set(key, value),
        removeItem: (key) => saved.delete(key),
    },
})
const { default: ops } = await import('../src/instructions.ts')
const levels = {}
for (const file of readdirSync('src/levels').filter((f) => f.endsWith('.ts'))) {
    levels[file.slice(0, -3)] = (await import('../src/levels/' + file)).default
}
const languages = ['en', 'es', 'nl'].map((lang) =>
    JSON.parse(readFileSync('src/translations/' + lang + '.json', 'utf8')),
)
test('Auto uses the first supported browser language and respects saved choices', async () => {
    const { detectLanguage, useStore } = await import('../src/store.ts')
    assert.equal(detectLanguage(['fr', 'es-MX', 'nl-BE']), 'es')
    assert.equal(detectLanguage(['NL-be', 'en-US']), 'nl')
    assert.equal(detectLanguage(['en-GB', 'es']), 'en')
    assert.equal(detectLanguage(['de-DE', 'fr-FR']), 'en')
    assert.equal(detectLanguage([]), 'en')

    saved.set('language', 'unknown')
    const store = useStore(createPinia())
    store.browserLanguage = 'nl'
    assert.equal(store.locale, 'nl')
    store.setLanguage('es')
    store.browserLanguage = 'en'
    assert.equal(store.locale, 'es')
    const restored = useStore(createPinia())
    assert.equal(restored.languagePreference, 'es')
    restored.browserLanguage = 'nl'
    restored.setLanguage('auto')
    assert.equal(restored.locale, 'nl')
    assert.equal(saved.has('language'), false)
})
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
    const lever = { ...ops.SWCH, name: 'SWCH' }
    assert.equal(lever.symbol, 'bi-toggle-off')
    let reason
    const board = {
        allTiles: [...doors, lever],
        dieBird: (key) => {
            reason = key
        },
    }
    await ops.SWCH.execute({}, board)
    assert.equal(lever.symbol, 'bi-toggle-on')
    assert.ok(doors.every((d) => d.state === 1 && d.symbol === 'bi-door-open-fill'))
    await ops.DOOR.execute({}, board, doors[0])
    assert.equal(reason, undefined)
    await ops.SWCH.execute({}, board)
    await ops.DOOR.execute({}, board, doors[0])
    assert.equal(reason, 'errors.lockedDoor')
    assert.equal(lever.symbol, 'bi-toggle-off')
    assert.ok(doors.every((d) => d.state === 0 && d.symbol === 'bi-door-closed-fill'))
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
test('A flock waiting on the same kind of phone cannot make progress', async () => {
    for (const name of ['CALL', 'PICK']) {
        const birds = [1, 3, 5].map((y) => ({ x: 2, y, stack: [0] }))
        const allTiles = birds.map(({ x, y }) => ({ x, y, name }))
        let error
        const board = {
            birds,
            allTiles,
            dieBird: (reason) => {
                error = reason
            },
        }
        await ops[name].execute(birds[0], board, allTiles[0])
        assert.equal(error, 'errors.noAnswer')

        error = undefined
        if (name === 'PICK') birds[2].answered = true
        else birds[2].x++
        assert.equal(await ops[name].execute(birds[0], board, allTiles[0]), 'NOMOVE')
        assert.equal(error, undefined)
    }
})
test('Transfers deliver numbers only on arrival and keep subtraction in Stack order', async () => {
    const bird = { stack: [] }
    const events = []
    let arrive
    const board = {
        speed: 0,
        input: [0, -7],
        transfer(event) {
            events.push(event)
            return new Promise((resolve) => (arrive = resolve))
        },
    }
    const first = ops.READ.execute(bird, board)
    assert.deepEqual(board.input, [-7])
    assert.deepEqual(bird.stack, [])
    arrive()
    await first
    assert.deepEqual(bird.stack, [0])
    const tile = { state: null }
    for (const code of ['READ', 'MINU', 'DUP1', 'DUMP', 'DUMP', 'PLUS']) {
        const pending = ops[code].execute(bird, board, tile)
        arrive()
        await pending
    }
    assert.deepEqual(events, [
        { kind: 'READ', value: 0 },
        { kind: 'READ', value: -7 },
        { kind: 'MINU', left: 0, right: -7 },
        { kind: 'DUP1', value: 7 },
        { kind: 'deposit', value: 7 },
        { kind: 'pickup', value: 7 },
        { kind: 'PLUS', left: 7, right: 7 },
    ])
    assert.deepEqual(bird.stack, [14])
    assert.equal(tile.state, null)
})
test('Rotation and validation agree about the top of the stack', async () => {
    for (const { input, finalStack } of levels['2018'].validation) {
        const bird = { stack: [...input] }
        await ops.ROTA.execute(bird, {})
        assert.deepEqual(bird.stack.reverse(), finalStack)
    }
})

// Reference programs for deterministic puzzles. Each row is
// [column, row, instruction]. Run the real operations on every test input.
const alternatives = {
    '0010': [
        [
            [3, 4, 'JMP1'],
            [5, 4, 'JMP1'],
        ],
    ],
    '0001': [[[4, 3, 'JMP1']]],
    '0002': [
        [
            [4, 3, 'JMP1'],
            [7, 3, 'DOWN'],
        ],
    ],
    '0006': [
        [
            [2, 1, 'JMP1'],
            [7, 1, 'DOWN'],
            [7, 4, 'JMP1'],
        ],
    ],
    '0007': [
        [
            [7, 1, 'DOWN'],
            [7, 3, 'JMP1'],
            [7, 7, 'LEFT'],
        ],
    ],
    2001: [
        [
            [2, 3, 'READ'],
            [7, 3, 'DOWN'],
        ],
    ],
    2003: [
        [
            [2, 4, 'READ'],
            [7, 4, 'DOWN'],
        ],
    ],
    2004: [
        [
            [2, 4, 'READ'],
            [3, 4, 'DOWN'],
            [3, 5, 'READ'],
            [3, 7, 'RGHT'],
        ],
        [
            [2, 4, 'READ'],
            [5, 4, 'PLUS'],
            [7, 4, 'DOWN'],
        ],
    ],
    2014: [
        [
            [2, 1, 'READ'],
            [3, 1, 'READ'],
            [4, 1, 'ROTA'],
            [5, 1, 'JMP1'],
            [7, 1, 'DOWN'],
        ],
    ],
    2017: [
        [
            [2, 1, 'READ'],
            [3, 1, 'READ'],
            [4, 1, 'DUP2'],
            [7, 1, 'DOWN'],
        ],
    ],
}
const viaCenter = [
    [2, 1, 'READ'],
    [4, 1, 'DOWN'],
    [4, 7, 'RGHT'],
]
const starterRoutes = {
    3001: [
        [3, 2, 'UPWD'],
        [3, 1, 'RGHT'],
        [5, 1, 'DOWN'],
        [4, 6, 'JMP1'],
        [6, 6, 'ADD1'],
        [7, 6, 'DOWN'],
    ],
    3002: [
        [3, 1, 'DUP1'],
        [5, 1, 'JMP1'],
        [7, 1, 'DOWN'],
        [7, 2, 'LEFT'],
        [4, 7, 'MINU'],
        [5, 7, 'UPWD'],
    ],
    3003: [
        [4, 1, 'JMP1'],
        [6, 1, 'DOWN'],
        [4, 4, 'PLUS'],
        [6, 4, 'DOWN'],
        [3, 7, 'JMP1'],
        [6, 7, 'MINU'],
        [7, 7, 'UPWD'],
    ],
    3004: [
        [4, 1, 'DOWN'],
        [4, 2, 'JMP1'],
        [4, 5, 'RGHT'],
        [6, 4, 'DUP2'],
        [7, 4, 'UPWD'],
        [7, 2, 'LEFT'],
    ],
    3005: [
        [4, 2, 'SRT2'],
        [5, 2, 'CALL'],
        [7, 2, 'UPWD'],
        [4, 6, 'PLUS'],
        [5, 6, 'PICK'],
        [6, 6, 'MINU'],
        [7, 6, 'UPWD'],
    ],
    3006: [
        [4, 1, 'JMP1'],
        [6, 1, 'DOWN'],
        [4, 3, 'PLUS'],
        [7, 3, 'UPWD'],
        [5, 5, 'DOWN'],
        [4, 7, 'PLUS'],
        [6, 7, 'SRT2'],
        [7, 7, 'UPWD'],
        [7, 6, 'DUP1'],
        [7, 5, 'SUMA'],
    ],
    '0006': [
        [2, 1, 'DOWN'],
        [2, 2, 'RGHT'],
        [3, 2, 'DOWN'],
        [3, 3, 'RGHT'],
        [4, 3, 'DOWN'],
        [4, 4, 'RGHT'],
        [5, 4, 'DOWN'],
        [5, 5, 'RGHT'],
        [6, 5, 'DOWN'],
        [6, 6, 'RGHT'],
        [7, 6, 'DOWN'],
    ],
    '0007': [
        [7, 1, 'DOWN'],
        [7, 3, 'LEFT'],
        [1, 3, 'DOWN'],
        [1, 5, 'RGHT'],
        [7, 5, 'DOWN'],
        [7, 7, 'LEFT'],
    ],
    '0008': [
        [2, 1, 'DOWN'],
        [2, 3, 'LEFT'],
        [1, 3, 'DOWN'],
        [1, 7, 'RGHT'],
        [3, 7, 'UPWD'],
        [3, 6, 'RGHT'],
        [5, 6, 'DOWN'],
        [5, 7, 'RGHT'],
    ],

    '0101': [
        [3, 1, 'DOWN'],
        [3, 3, 'JMP1'],
        [3, 5, 'RGHT'],
        [5, 5, 'DOWN'],
    ],
    '0009': [
        [2, 1, 'JMP1'],
        [7, 1, 'DOWN'],
    ],
    '0001': [],
    '0002': [[7, 3, 'DOWN']],
    '0003': [
        [5, 1, 'DOWN'],
        [5, 2, 'LEFT'],
    ],
    '0004': [[5, 1, 'LEFT']],
    '0005': [
        [5, 2, 'DOWN'],
        [5, 3, 'LEFT'],
        [4, 3, 'UPWD'],
    ],
    '0011': [
        [3, 4, 'UPWD'],
        [3, 1, 'RGHT'],
        [5, 1, 'DOWN'],
        [5, 4, 'RGHT'],
    ],
    2001: [
        [2, 3, 'UPWD'],
        [2, 1, 'RGHT'],
        [7, 1, 'DOWN'],
    ],
    2002: [[7, 4, 'DOWN']],
    2005: [
        [2, 1, 'READ'],
        [3, 1, 'READ'],
        [4, 1, 'READ'],
        [7, 1, 'DOWN'],
    ],
    '0013': [
        [4, 1, 'DOWN'],
        [6, 7, 'UPWD'],
    ],
    '0012': [
        [5, 2, 'UPWD'],
        [7, 6, 'UPWD'],
    ],
    2006: viaCenter,
    2007: [
        [2, 1, 'READ'],
        [3, 1, 'DOWN'],
        [3, 5, 'RGHT'],
        [7, 3, 'DOWN'],
        [7, 5, 'DOWN'],
    ],
    2008: viaCenter,
    2009: viaCenter,
    2014: [...viaCenter, [3, 1, 'READ']],
    2018: [
        [7, 1, 'DOWN'],
        [7, 3, 'LEFT'],
        [1, 3, 'DOWN'],
        [1, 5, 'RGHT'],
        [7, 5, 'DOWN'],
    ],
}
async function checkRoute(level, placements, goal, demo) {
    assert.equal(placements.length, goal.blocksUsed)
    if (goal.requires)
        assert.deepEqual(new Set(placements.map((p) => p[2])), new Set(goal.requires))
    let cycles = 0
    for (const example of level.validation ?? [undefined]) {
        const tiles = level.levelTiles.map((tile) => ({
            ...tile,
            name: tile.name ?? tile.description.split('.')[1],
        }))
        for (const [x, y, name] of placements) {
            assert.ok(!tiles.some((t) => t.x === x && t.y === y))
            tiles.push({ x, y, name })
        }
        const starts = tiles.filter((t) => t.name === 'STRT')
        const newBird = ({ x, y }) => ({ x, y, direction: 'right', stack: [], birdClasses: [] })
        const birds = starts.map(newBird)
        if (!demo) assert.equal(birds.length, goal.maxConcurrency)
        let demonstrated = false
        let finished = false
        const board = {
            speed: 0,
            allTiles: tiles,
            birds,
            spawnBird() {
                birds.push(newBird(starts[0]))
            },
            removeBird(bird) {
                birds.splice(birds.indexOf(bird), 1)
            },
            selectedTestCase: example,
            input: [...(example?.input ?? [])],
            finish() {
                finished = true
            },
            dieBird(reason) {
                assert.fail(reason)
            },
        }
        while (!finished) {
            assert.ok(++cycles <= goal.cycles, 'Route exceeded its cycle target')
            for (const bird of [...birds]) {
                const tile = tiles.find((t) => bird.x === t.x && bird.y === t.y)
                assert.notEqual(tile?.name, 'FINI', 'A bird should already have landed')
                if (demo && tile?.name === demo) {
                    demonstrated = true
                    // These examples intentionally loop, crash, play sound or pick a random exit.
                    if (['FLP2', 'FLP3', 'FLP4', 'NOTE', 'BLCK', 'YOLO'].includes(demo)) return
                }
                const action = tile && (await ops[tile.name].execute(bird, board, tile))
                if (finished) break
                if (action === 'NOMOVE') continue
                const [dx, dy] = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[
                    bird.direction
                ]
                const distance = action === 'JUMP' ? 2 : 1
                bird.x += dx * distance
                bird.y += dy * distance
                assert.ok(
                    bird.x >= 1 &&
                        bird.x <= (level.cols ?? 7) &&
                        bird.y >= 1 &&
                        bird.y <= (level.rows ?? 7),
                )
            }
            for (const bird of [...birds]) {
                if (!tiles.some((t) => t.name === 'FINI' && t.x === bird.x && t.y === bird.y))
                    continue
                if (demo === 'FINI') demonstrated = true
                if (birds.length === 1) cycles++
                await ops.FINI.execute(bird, board)
            }
        }
        if (demo) assert.ok(demonstrated, 'Reached the flag without showing ' + demo)
    }
    if (!demo) assert.equal(cycles, goal.cycles)
}
test('Block Book gives every instruction its own example in chapter order', () => {
    assert.deepEqual(blockDemos.map((d) => d.name).sort(), Object.keys(ops).sort())
    assert.deepEqual([...new Set(blockDemos.map((d) => d.category))], Object.keys(chapters))
    assert.deepEqual(
        blockDemos.slice(0, 2).map((d) => d.name),
        ['STRT', 'FINI'],
    )
})
for (const { name, scenarios } of blockDemos) {
    test('Block Book demonstrates ' + name, async () => {
        assert.ok(scenarios.length)
        for (const scenario of scenarios) {
            const { tiles, cols, rows } = scenario
            assert.ok(tiles.some((t) => t.name === 'STRT'))
            assert.equal(new Set(tiles.map((t) => [t.x, t.y].join(','))).size, tiles.length)
            for (const tile of tiles) {
                assert.ok(ops[tile.name])
                assert.ok(tile.x >= 1 && tile.x <= cols && tile.y >= 1 && tile.y <= rows)
            }
            await checkRoute(
                { ...scenario, levelTiles: tiles },
                [],
                { blocksUsed: 0, cycles: 40 },
                name,
            )
        }
    })
}
for (const [id, level] of Object.entries(levels)) {
    if (starterRoutes[id])
        test(id + ' starter benchmark', () => checkRoute(level, starterRoutes[id], level.bestStats))
    for (const [i, target] of (level.targets ?? []).entries()) {
        test(id + ' with ' + target.requires.join(', '), () =>
            checkRoute(level, alternatives[id][i], target),
        )
    }
}

test('Progress and records survive reload, earlier stars are kept, and the first jump is The Wall', async () => {
    const { useStore } = await import('../src/store.ts')
    function load() {
        setActivePinia(createPinia())
        const store = useStore()
        for (const [name, op] of Object.entries(ops)) store.registerInstruction({ ...op, name })
        for (const [name, level] of Object.entries(levels)) store.registerLevel({ ...level, name })
        return store
    }
    const first = load()
    assert.deepEqual(first.availableSpeeds, [])
    first.saveLevelStats('0001', { blocksUsed: 0, cycles: 5, maxConcurrency: 1 }, [], 3)
    first.completeLevel({ levelName: '0001', isCompleted: true })
    first.saveLevelStats(
        '0001',
        { blocksUsed: 2, cycles: 8, maxConcurrency: 1 },
        ['DOWN', 'LEFT'],
        1,
    )
    const second = load()
    assert.deepEqual(second.availableSpeeds, [])
    assert.equal(second.unavailableButReachableSpeed, 'play')
    assert.equal(second.totalStars, 3)
    assert.equal(second.levelStats['0001'].blocksUsed, 0)
    assert.equal(second.records['0001'].byInventory['DOWN+LEFT'].blocksUsed, 2)
    assert.equal(second.records['0001'].byInventory.starter.cycles, 5)
    for (const id of ['0002', '0003', '0004', '0005', '0006', '0007', '0008']) {
        second.completeLevel({ levelName: id, isCompleted: true })
    }
    assert.deepEqual(second.availableSpeeds, ['play'])
    assert.ok(second.availableInstructionsMap.JMP1)
    assert.ok(!second.playableOrder.includes('0010'))
    assert.equal(second.playableOrder[0], '0009')
    second.completeLevel({ levelName: '0009', isCompleted: true })
    assert.equal(second.playableOrder[0], '0010')
    second.completeLevel({ levelName: '0010', isCompleted: true })
    assert.equal(second.playableOrder[0], '0101')
    for (const id of ['0011', '2001', '2002', '2003']) {
        second.completeLevel({ levelName: id, isCompleted: true })
        assert.ok(!second.playableOrder.includes('0012'))
        assert.ok(!second.playableOrder.includes('0013'))
    }
    second.completeLevel({ levelName: '2004', isCompleted: true })
    assert.ok(second.availableInstructionsMap.READ)
    assert.ok(second.playableOrder.includes('0013'))
    assert.ok(!second.playableOrder.includes('0012'))
    second.completeLevel({ levelName: '0013', isCompleted: true })
    assert.ok(second.playableOrder.includes('0012'))
})

test('Continue visits every puzzle in map order with the required blocks', async () => {
    const { flightOrder } = await import('../src/progression.ts')
    const { useStore } = await import('../src/store.ts')
    saved.clear()
    setActivePinia(createPinia())
    const store = useStore()
    for (const [name, op] of Object.entries(ops)) store.registerInstruction({ ...op, name })
    for (const [name, level] of Object.entries(levels)) store.registerLevel({ ...level, name })
    assert.deepEqual([...flightOrder].sort(), Object.keys(levels).sort())
    for (const id of flightOrder) {
        assert.equal(store.playableOrder[0], id)
        for (const [, , code] of starterRoutes[id] ?? [])
            assert.ok(store.availableInstructionsMap[code], id + ' requires ' + code)
        for (const code of levels[id].unlocksInstructions)
            assert.ok(!store.availableInstructionsMap[code], id + ' gives a duplicate ' + code)
        store.completeLevel({ levelName: id, isCompleted: true })
    }
    assert.deepEqual(store.playableOrder, [])
})

test('Every puzzle has a replayable, localized guide with valid examples', async () => {
    const { guideFor, lessons } = await import('../src/lessons.ts')
    assert.deepEqual(Object.keys(lessons).sort(), Object.keys(levels).sort())
    for (const id of Object.keys(levels)) {
        const pages = guideFor(id, ['play', 'fast', 'turbo'])
        assert.ok(pages.length)
        for (const { title, text, tiles, label } of pages) {
            for (const tile of tiles) assert.ok(ops[tile], tile)
            for (const key of [title, text, label].filter(Boolean))
                for (const locale of languages)
                    assert.ok(
                        key.split('.').reduce((value, part) => value?.[part], locale),
                        key,
                    )
        }
    }
    assert.deepEqual(
        guideFor('2007', []).map((p) => p.tiles),
        [['GEQ1'], ['VOID']],
    )
})

test('Practice boards announce new tools once and keep familiar hints in the Guide', async () => {
    const { guideFor } = await import('../src/lessons.ts')
    for (const [source, target, earned, hint] of [
        ['2012', '2013', 'SUMA', 'INSZ'],
        ['2015', '2016', 'MINU', 'MINU'],
    ]) {
        const opening = guideFor(target, [], levels[source], 'opening')
        assert.deepEqual(
            opening.map((page) => page.text),
            ['instructions.' + earned],
        )
        assert.ok(opening[0].unlock)
        assert.deepEqual(guideFor(target, [], undefined, 'opening'), [])
        const book = guideFor(target, [])
        assert.deepEqual(
            book.map((page) => page.tiles),
            [[hint]],
        )
        assert.ok(!book[0].unlock)
    }
    const lesson = guideFor('2012', ['turbo'], levels['2011'], 'opening')
    assert.deepEqual(
        lesson.map((page) => page.text),
        ['board.lessons.turbo', 'board.lessons.empty'],
    )
})

test('Speed lessons get their own page, survive map detours and stay on the introductory board', async () => {
    const { guideFor } = await import('../src/lessons.ts')
    for (const [source, next, speed] of [
        ['0002', '0003', 'play'],
        ['0009', '0010', 'fast'],
        ['2011', '2012', 'turbo'],
    ]) {
        assert.equal(levels[source].unlocksSpeed, speed)
        assert.ok(guideFor(next, []).every((page) => !page.label))
        const replay = guideFor(next, [speed])
        assert.equal(replay[0].label, 'board.' + speed + 'Speed')
        assert.ok(!replay[0].unlock)
        for (const target of [next, source, '0001']) {
            const pages = guideFor(target, [speed], levels[source])
            assert.equal(pages[0].label, replay[0].label)
            assert.ok(pages[0].unlock)
            assert.deepEqual(pages[0].tiles, [])
            for (const code of levels[source].unlocksInstructions)
                assert.equal(pages.filter((p) => p.unlock && p.tiles.includes(code)).length, 1)
        }
    }
    assert.equal(guideFor('0009', [], levels['0008']).length, 1)
})

test('Five rescue flags and the ghost patrols have dialogue in every language', async () => {
    const { rescues, rescueAt } = await import('../src/progression.ts')
    assert.equal(new Set(rescues.map((r) => r.chick)).size, 5)
    assert.equal(new Set(rescues.map((r) => r.level)).size, 5)
    for (const { level, chick, flagRow } of rescues) {
        const flags = levels[level].levelTiles.filter(
            (tile) => tile.description === ops.FINI.description && (!flagRow || tile.y === flagRow),
        )
        assert.equal(flags.length, 1, level)
        assert.equal(rescueAt(level).chick, chick)
        for (const lang of languages) {
            assert.ok(lang.menu[chick] && lang.story.trapped[chick] && lang.story.thanks[chick])
        }
    }
    for (const [id, level] of Object.entries(levels)) {
        if (level.creeps?.length)
            for (const lang of languages)
                assert.ok(lang.story.guard[id] && lang.story.chase[id], id)
    }
})

test('Existing saves, branching routes, retries and resets keep the right chicks', async () => {
    const { useStore } = await import('../src/store.ts')
    saved.clear()
    saved.set('completedLevels', JSON.stringify(['0001', '0012', '1004']))
    setActivePinia(createPinia())
    const store = useStore()
    for (const [name, level] of Object.entries(levels)) store.registerLevel({ ...level, name })
    assert.deepEqual(
        store.rescued.map((r) => r.chick),
        ['berry', 'violet'],
    )
    for (const levelName of ['0012', '2017', '0011', '0003', '0003']) {
        store.completeLevel({ levelName, isCompleted: true })
    }
    assert.equal(store.rescued.length, 5)
    for (const { name } of store.completedLevels)
        store.completeLevel({ levelName: name, isCompleted: false })
    assert.equal(store.rescued.length, 0)
    saved.clear()
})
