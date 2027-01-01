/*
 * Miscellaneous Technical
 * Geometric Shapes
 * Number Forms -> ↂ and ↈ for DUP2 and DUP3
 * Ornamental Dingbats
 * Transport and Map Symbols 🚩
 * Supplemental Arrows-C
 * Geometric Shapes Extended
 * Alchemical Symbols 🜹
 * Miscellaneous Symbols and Pictographs 🏲 🗑
 * Enclosed Alphanumeric Supplement
 * Mende Kikakui
 * Byzantine Musical Symbols
 * Supplemental Punctuation
 * https://www.fileformat.info/info/unicode/block/miscellaneous_symbols_and_arrows/utf8test.htm
 * https://www.fileformat.info/info/unicode/block/supplemental_mathematical_operators/utf8test.htm
 * https://www.fileformat.info/info/unicode/block/miscellaneous_mathematical_symbols_b/utf8test.htm
 * https://www.fileformat.info/info/unicode/block/miscellaneous_mathematical_symbols_a/utf8test.htm
 * https://www.fileformat.info/info/unicode/block/miscellaneous_symbols/utf8test.htm
 * */

import { toRaw } from 'vue'
import isEqual from 'lodash/isEqual'
import { sleep } from './util'
import * as sounds from './sounds'

type Direction = 'up' | 'down' | 'left' | 'right'

interface Bird {
    x: number | null
    y: number | null
    answered?: boolean
    flappingImage: boolean
    direction: Direction
    stack: number[]
    birdClasses: string[]
}

interface TestCase {
    input: number[]
    finalStack: number[]
}

interface BoardObject {
    name: string
    x: number
    y: number
    [key: string]: unknown
}

interface Board {
    selectedTestCase?: TestCase
    input: number[]
    speed: number
    boardObjects?: BoardObject[]
    allTiles?: BoardObject[]
    birds?: Bird[]
    finish: () => Promise<void>
    dieBird: (
        message: string,
        bird: Bird,
        params?: Record<string, string | number>,
    ) => Promise<void>
    spawnBird: () => void
    removeBird: (bird: Bird) => void
    [key: string]: unknown
}

interface Tile {
    x: number
    y: number
    name: string
    state?: number | null
    initialWait?: number
    [key: string]: unknown
}

interface RevMap {
    up: 'down'
    left: 'right'
    right: 'left'
    down: 'up'
}

export default {
    STRT: {
        symbol: '○', // maybe ⌂
        description: 'instructions.STRT',
        outgoingDirections: ['right'] as Direction[], // Default starting direction
        async execute() {},
    },
    FINI: {
        symbol: '◍',
        description: 'instructions.FINI',
        async execute(bird: Bird, board: Board) {
            // Check if there are other birds still in the game
            const otherBirds = (board.birds || []).filter((b) => b !== bird)
            if (otherBirds.length > 0) {
                // Other birds still active, remove this bird and don't finish yet
                if (board.removeBird) {
                    board.removeBird(bird)
                }
                return 'NOMOVE'
            }

            if (board.allTiles?.some((t) => t.name === 'CALL' && !t.state)) {
                return board.dieBird('errors.noAnswer', bird)
            }
            if (board.allTiles?.some((t) => t.name === 'DOOR' && !t.state)) {
                return board.dieBird('errors.lockedDoor', bird)
            }
            // Last bird - don't remove it yet, keep it visible on FINI tile
            if (board.selectedTestCase) {
                const expected = toRaw(board.selectedTestCase.finalStack || [])
                const stack = toRaw(bird.stack).slice().reverse()
                if (isEqual(expected, stack)) {
                    await board.finish()
                    return 'NOMOVE'
                } else {
                    await board.dieBird('errors.unexpectedResult', bird, {
                        expected: JSON.stringify(expected),
                        actual: JSON.stringify(stack),
                    })
                }
            } else {
                await board.finish()
                return 'NOMOVE'
            }
        },
    },
    SWCH: {
        symbol: 'bi-toggle-on',
        description: 'instructions.SWCH',
        instructionClass: 'D',
        async execute(_bird: Bird, board: Board) {
            for (const tile of board.allTiles ?? [])
                if (tile.name === 'DOOR') {
                    tile.state = tile.state ? 0 : 1
                    tile.symbol = tile.state ? 'bi-door-open-fill' : 'bi-door-closed-fill'
                }
        },
    },
    DOOR: {
        symbol: 'bi-door-closed-fill',
        description: 'instructions.DOOR',
        instructionClass: 'D',
        async execute(bird: Bird, board: Board, tile: Tile) {
            if (!tile.state) await board.dieBird('errors.lockedDoor', bird)
        },
    },
    CALL: {
        symbol: 'bi-telephone-outbound-fill',
        description: 'instructions.CALL',
        instructionClass: 'D',
        async execute(bird: Bird, board: Board, tile: Tile) {
            if (!bird.stack.length) return board.dieBird('errors.stackEmpty', bird)
            const receiver = board.birds?.find(
                (other) =>
                    other !== bird &&
                    board.allTiles?.some(
                        (t) =>
                            t.name === 'PICK' &&
                            t.x === other.x &&
                            t.y === other.y &&
                            !other.answered,
                    ),
            )
            if (!receiver) {
                if (!board.birds || board.birds.length < 2)
                    return board.dieBird('errors.noAnswer', bird)
                return 'NOMOVE'
            }
            receiver.stack.push(bird.stack.pop()!)
            receiver.answered = true
            tile.state = 1
        },
    },
    PICK: {
        symbol: 'bi-telephone-inbound-fill',
        description: 'instructions.PICK',
        instructionClass: 'D',
        async execute(bird: Bird, board: Board) {
            if (!bird.answered) {
                if (!board.birds || board.birds.length < 2)
                    return board.dieBird('errors.noAnswer', bird)
                return 'NOMOVE'
            }
            bird.answered = false
        },
    },
    ROTA: {
        symbol: 'bi-arrow-down-up',
        description: 'instructions.ROTA',
        instructionClass: 'B',
        async execute(bird: Bird, board: Board) {
            const top = bird.stack.pop()
            if (top === undefined) return board.dieBird('errors.stackEmpty', bird)
            bird.stack.unshift(top)
        },
    },
    UPWD: {
        symbol: '▲',
        description: 'instructions.UPWD',
        async execute(bird: Bird) {
            bird.direction = 'up'
        },
    },
    DOWN: {
        symbol: '▼',
        description: 'instructions.DOWN',
        async execute(bird: Bird) {
            bird.direction = 'down'
        },
    },
    LEFT: {
        symbol: '◀',
        description: 'instructions.LEFT',
        async execute(bird: Bird) {
            bird.direction = 'left'
        },
    },
    RGHT: {
        symbol: '▶',
        description: 'instructions.RGHT',
        async execute(bird: Bird) {
            bird.direction = 'right'
        },
    },
    REVR: {
        symbol: '↺',
        description: 'instructions.REVR',
        async execute(bird: Bird) {
            const rev: RevMap = {
                up: 'down',
                left: 'right',
                right: 'left',
                down: 'up',
            }
            bird.direction = rev[bird.direction] as Direction
        },
        instructionClass: 'B',
    },
    READ: {
        symbol: '⌬',
        description: 'instructions.READ',
        async execute(bird: Bird, board: Board) {
            if (board.input.length == 0) {
                return await board.dieBird('errors.noMoreNumbers', bird)
            }
            const input = toRaw(board.input.shift())
            if (input !== undefined) {
                bird.stack.push(input)
            }
            await sleep(board.speed)
        },
        instructionClass: 'C',
    },
    DUP1: {
        symbol: 'ↀ',
        description: 'instructions.DUP1',
        async execute(bird: Bird, board: Board) {
            if (bird.stack.length < 1) {
                return await board.dieBird('errors.stackEmptyCannotDuplicate', bird)
            }
            const x = bird.stack.pop()
            if (x === undefined) {
                return await board.dieBird('errors.stackEmptyCannotDuplicate', bird)
            }
            await sleep(board.speed)
            bird.stack.push(x)
            await sleep(board.speed)
            bird.stack.push(x)
            await sleep(board.speed)
        },
        instructionClass: 'D',
    },
    SWAP: {
        symbol: '⎌',
        description: 'instructions.SWAP',
        async execute(bird: Bird, board: Board) {
            if (bird.stack.length < 2) {
                return await board.dieBird('errors.lessThanTwoNumbers', bird)
            }
            const x = bird.stack.pop()
            if (x === undefined) {
                return await board.dieBird('errors.lessThanTwoNumbers', bird)
            }
            await sleep(board.speed)
            const y = bird.stack.pop()
            if (y === undefined) {
                return await board.dieBird('errors.lessThanTwoNumbers', bird)
            }
            await sleep(board.speed)
            bird.stack.push(x)
            await sleep(board.speed)
            bird.stack.push(y)
        },
        instructionClass: 'B',
    },
    YOLO: {
        symbol: '※',
        description: 'instructions.YOLO',
        async execute(bird: Bird) {
            const directions: Direction[] = ['up', 'down', 'left', 'right']
            bird.direction = directions[Math.floor(Math.random() * 4)] as Direction
        },
        instructionClass: 'D',
    },
    EMPT: {
        symbol: '⌿',
        description: 'instructions.EMPT',
        async execute(bird: Bird, board: Board) {
            if (bird.stack.length > 0) {
                bird.stack.push(0)
            } else {
                bird.stack.push(1)
            }
            await sleep(board.speed)
        },
        instructionClass: 'F',
    },
    VOID: {
        symbol: '⌽',
        description: 'instructions.VOID',
        async execute(bird: Bird, board: Board) {
            if (bird.stack.length < 1) {
                return await board.dieBird('errors.stackEmpty', bird)
            }
            bird.stack.pop()
            await sleep(board.speed)
        },
        instructionClass: 'F',
    },
    CLER: {
        symbol: '⌀',
        description: 'instructions.CLER',
        async execute(bird: Bird, board: Board) {
            while (bird.stack.length > 0) {
                bird.stack.pop()
                await sleep(board.speed)
            }
        },
        instructionClass: 'G',
    },
    SIZE: {
        symbol: '⍗',
        description: 'instructions.SIZE',
        async execute(bird: Bird, board: Board) {
            bird.stack.push(bird.stack.length)
            await sleep(board.speed)
        },
        instructionClass: 'G',
    },
    PLUS: {
        symbol: '⊕',
        description: 'instructions.PLUS',
        async execute(bird: Bird, board: Board) {
            if (bird.stack.length < 2) {
                return await board.dieBird('errors.lessThanTwoNumbers', bird)
            }
            const x = bird.stack.pop()
            if (x === undefined) {
                return await board.dieBird('errors.lessThanTwoNumbers', bird)
            }
            await sleep(board.speed)
            const y = bird.stack.pop()
            if (y === undefined) {
                return await board.dieBird('errors.lessThanTwoNumbers', bird)
            }
            await sleep(board.speed)
            bird.stack.push(y + x)
            await sleep(board.speed)
        },
        instructionClass: 'B',
    },
    MINU: {
        symbol: '⊖',
        description: 'instructions.MINU',
        async execute(bird: Bird, board: Board) {
            if (bird.stack.length < 2) {
                return await board.dieBird('errors.lessThanTwoNumbers', bird)
            }
            const x = bird.stack.pop()
            if (x === undefined) {
                return await board.dieBird('errors.lessThanTwoNumbers', bird)
            }
            await sleep(board.speed)
            const y = bird.stack.pop()
            if (y === undefined) {
                return await board.dieBird('errors.lessThanTwoNumbers', bird)
            }
            await sleep(board.speed)
            bird.stack.push(y - x)
            await sleep(board.speed)
        },
        instructionClass: 'B',
    },
    SUMA: {
        symbol: '∑',
        description: 'instructions.SUMA',
        async execute(bird: Bird, board: Board) {
            let sum = 0
            while (bird.stack.length > 0) {
                const popped = bird.stack.pop()
                if (popped !== undefined) {
                    sum += popped
                }
                await sleep(board.speed)
            }
            bird.stack.push(sum)
            await sleep(board.speed)
        },
        instructionClass: 'G',
    },
    BLCK: {
        symbol: '█',
        description: 'instructions.BLCK',
        async execute(bird: Bird, board: Board) {
            return await board.dieBird('errors.hitWall', bird)
        },
        instructionClass: 'Z',
    },
    GEQ1: {
        symbol: '⌥',
        description: 'instructions.GEQ1',
        outgoingDirections: ['down', 'right'] as Direction[], // Conditional: either down or right
        async execute(bird: Bird, board: Board) {
            if (bird.stack.length < 1) {
                return await board.dieBird('errors.atLeastOneNumber', bird)
            }
            const x = bird.stack.pop()
            if (x === undefined) {
                return await board.dieBird('errors.atLeastOneNumber', bird)
            }
            await sleep(board.speed)
            if (x <= 0) {
                bird.direction = 'down'
            } else {
                bird.direction = 'right'
            }
        },
        instructionClass: 'D',
    },
    JMP1: {
        symbol: '⤼',
        description: 'instructions.JMP1',
        async execute(bird: Bird) {
            if (bird.x === null || bird.y === null) {
                return
            }
            // Ensure direction class is set (preserve if already exists)
            const directionIndex = bird.birdClasses.findIndex(
                (cls) => cls === 'up' || cls === 'down' || cls === 'left' || cls === 'right',
            )
            if (directionIndex === -1) {
                bird.birdClasses.push(bird.direction)
            }
            // Add jumping class for animation
            if (!bird.birdClasses.includes('jumping')) {
                bird.birdClasses.push('jumping')
            }
            // Slow down during jump - match animation duration
            await sleep(800)

            const jumpingIndex = bird.birdClasses.indexOf('jumping')
            if (jumpingIndex !== -1) {
                bird.birdClasses.splice(jumpingIndex, 1)
            }
            return 'JUMP'
        },
        instructionClass: 'C',
    },
    ADD1: {
        symbol: '++',
        description: 'instructions.ADD1',
        async execute(bird: Bird, board: Board) {
            if (bird.stack.length < 1) {
                return await board.dieBird('errors.atLeastOneNumber', bird)
            }
            const x = bird.stack.pop()
            if (x === undefined) {
                return await board.dieBird('errors.atLeastOneNumber', bird)
            }
            await sleep(board.speed)
            bird.stack.push(Number(x) + 1)
            await sleep(board.speed)
        },
        instructionClass: 'C',
    },
    SUB1: {
        symbol: '--',
        description: 'instructions.SUB1',
        async execute(bird: Bird, board: Board) {
            if (bird.stack.length < 1) {
                return await board.dieBird('errors.atLeastOneNumber', bird)
            }
            const x = bird.stack.pop()
            if (x === undefined) {
                return await board.dieBird('errors.atLeastOneNumber', bird)
            }
            await sleep(board.speed)
            bird.stack.push(x - 1)
            await sleep(board.speed)
        },
        instructionClass: 'C',
    },
    INSZ: {
        symbol: '⍗',
        description: 'instructions.INSZ',
        async execute(bird: Bird, board: Board) {
            bird.stack.push(board.input.length)
            await sleep(board.speed)
        },
        instructionClass: 'C',
    },
    DUP2: {
        symbol: 'ↂ',
        description: 'instructions.DUP2',
        async execute(bird: Bird, board: Board) {
            if (bird.stack.length < 2) {
                return await board.dieBird('errors.lessThanTwoNumbers', bird)
            }
            const x = bird.stack.pop()
            if (x === undefined) {
                return await board.dieBird('errors.lessThanTwoNumbers', bird)
            }
            await sleep(board.speed)
            const y = bird.stack.pop()
            if (y === undefined) {
                return await board.dieBird('errors.lessThanTwoNumbers', bird)
            }
            await sleep(board.speed)
            bird.stack.push(y)
            await sleep(board.speed)
            bird.stack.push(x)
            await sleep(board.speed)
            bird.stack.push(y)
            await sleep(board.speed)
            bird.stack.push(x)
            await sleep(board.speed)
        },
        instructionClass: 'D',
    },
    ROT1: {
        symbol: '⮃',
        description: 'instructions.ROT1',
        async execute(bird: Bird, board: Board) {
            if (bird.stack.length < 2) {
                return await board.dieBird('errors.lessThanTwoNumbers', bird)
            }
            const x = bird.stack.pop()
            if (x === undefined) {
                return await board.dieBird('errors.lessThanTwoNumbers', bird)
            }
            await sleep(board.speed)
            const y = bird.stack.pop()
            if (y === undefined) {
                return await board.dieBird('errors.lessThanTwoNumbers', bird)
            }
            await sleep(board.speed)
            bird.stack.push(x)
            await sleep(board.speed)
            bird.stack.push(y)
            await sleep(board.speed)
        },
        instructionClass: 'C',
    },
    PRTI: {
        symbol: '⬯',
        description: 'instructions.PRTI',
        async execute(bird: Bird, board: Board) {
            const foundPortals = (board.allTiles || board.boardObjects || []).filter(
                (bo) => bo.name === 'PRTO',
            )
            if (foundPortals.length > 1) {
                return await board.dieBird('errors.multipleBluePortals', bird)
            }
            if (foundPortals.length < 1) {
                return await board.dieBird('errors.noBluePortal', bird)
            }
            const portal = foundPortals[0]
            if (portal) {
                bird.x = portal.x
                bird.y = portal.y
            }
            return 'SKIP'
        },
        instructionClass: 'A2',
    },
    PRTO: {
        symbol: '⬯',
        description: 'instructions.PRTO',
        async execute(bird: Bird, board: Board) {
            const foundPortals = (board.allTiles || board.boardObjects || []).filter(
                (bo) => bo.name === 'PRTI',
            )
            if (foundPortals.length > 1) {
                return await board.dieBird('errors.multipleOrangePortals', bird)
            }
            if (foundPortals.length < 1) {
                return await board.dieBird('errors.noOrangePortal', bird)
            }
            const portal = foundPortals[0]
            if (portal) {
                bird.x = portal.x
                bird.y = portal.y
            }
            return 'SKIP'
        },
        instructionClass: 'A1',
    },
    DUMP: {
        symbol: '⬚', // bootstrap icons mailbox
        description: 'instructions.DUMP',
        async execute(bird: Bird, board: Board, boardObject: Tile) {
            if (boardObject.state === null || typeof boardObject.state === 'undefined') {
                if (bird.stack.length === 0) {
                    return await board.dieBird('errors.atLeastOneNumber', bird)
                }
                const popped = bird.stack.pop()
                if (popped !== undefined) {
                    await sleep(board.speed)
                    boardObject.state = popped
                    await sleep(board.speed)
                }
            } else {
                await sleep(board.speed)
                bird.stack.push(boardObject.state)
                await sleep(board.speed)
                boardObject.state = null
            }
        },
        instructionClass: 'D',
    },
    SPWN: {
        symbol: 'x',
        description: 'instructions.SPWN',
        async execute(bird: Bird, board: Board) {
            board.spawnBird()
        },
        instructionClass: 'D',
    },
    WAIT: {
        symbol: 'bi-stopwatch',
        description: 'instructions.WAIT',
        async execute(bird: Bird, board: Board, boardObject: Tile) {
            if (!Object.prototype.hasOwnProperty.call(boardObject, 'state')) {
                throw new Error('Wait needs state to be defined')
            }
            if (
                !boardObject.initialWait &&
                boardObject.state !== null &&
                boardObject.state !== undefined
            ) {
                boardObject.initialWait = boardObject.state
            }
            if (
                boardObject.state === null ||
                boardObject.state === undefined ||
                boardObject.state <= 0
            ) {
                if (boardObject.initialWait !== undefined) {
                    boardObject.state = boardObject.initialWait
                }
            } else {
                boardObject.state -= 1
                return 'NOMOVE'
            }
        },
        instructionClass: 'D',
    },
    NOTE: {
        symbol: 'bi-bell',
        description: 'instructions.NOTE',
        async execute() {
            //play a middle 'C' for the duration of an 8th note
            void sounds.playNote()
        },
        instructionClass: 'D',
    },
    SRT2: {
        symbol: '⇅',
        description: 'instructions.SRT2',
        async execute(bird: Bird, board: Board) {
            if (bird.stack.length < 2) {
                return await board.dieBird('errors.lessThanTwoNumbers', bird)
            }
            const x = bird.stack.pop()
            if (x === undefined) {
                return await board.dieBird('errors.lessThanTwoNumbers', bird)
            }
            await sleep(board.speed)
            const y = bird.stack.pop()
            if (y === undefined) {
                return await board.dieBird('errors.lessThanTwoNumbers', bird)
            }
            await sleep(board.speed)
            // Sort: push smaller first, then larger
            const sorted = [y, x].sort((a, b) => a - b)
            bird.stack.push(sorted[0]!)
            await sleep(board.speed)
            bird.stack.push(sorted[1]!)
            await sleep(board.speed)
        },
        instructionClass: 'E',
    },
    SRTN: {
        symbol: '⇵',
        description: 'instructions.SRTN',
        async execute(bird: Bird, board: Board) {
            if (bird.stack.length < 1) {
                return await board.dieBird('errors.atLeastOneNumber', bird)
            }
            const n = bird.stack.pop()
            if (n === undefined || n < 0) {
                return await board.dieBird('errors.atLeastOneNumber', bird)
            }
            await sleep(board.speed)
            if (bird.stack.length < n) {
                return await board.dieBird('errors.notEnoughNumbers', bird, { needed: n })
            }
            const items: number[] = []
            for (let i = 0; i < n; i++) {
                const item = bird.stack.pop()
                if (item !== undefined) {
                    items.push(item)
                }
                await sleep(board.speed)
            }
            // Sort and push back
            items.sort((a, b) => a - b)
            for (const item of items) {
                bird.stack.push(item)
                await sleep(board.speed)
            }
        },
        instructionClass: 'E',
    },
    SRTA: {
        symbol: '⇈',
        description: 'instructions.SRTA',
        async execute(bird: Bird, board: Board) {
            if (bird.stack.length === 0) {
                return
            }
            const items: number[] = []
            while (bird.stack.length > 0) {
                const item = bird.stack.pop()
                if (item !== undefined) {
                    items.push(item)
                }
                await sleep(board.speed)
            }
            // Sort and push back
            items.sort((a, b) => a - b)
            for (const item of items) {
                bird.stack.push(item)
                await sleep(board.speed)
            }
        },
        instructionClass: 'G',
    },
    REVA: {
        symbol: '⇄',
        description: 'instructions.REVA',
        async execute(bird: Bird, board: Board) {
            if (bird.stack.length === 0) {
                return
            }
            const items: number[] = []
            while (bird.stack.length > 0) {
                const item = bird.stack.pop()
                if (item !== undefined) {
                    items.push(item)
                }
                await sleep(board.speed)
            }
            // Items are already in reverse order, just push them back
            for (const item of items) {
                bird.stack.push(item)
                await sleep(board.speed)
            }
        },
        instructionClass: 'G',
    },
    REVN: {
        symbol: '⇌',
        description: 'instructions.REVN',
        async execute(bird: Bird, board: Board) {
            if (bird.stack.length < 1) {
                return await board.dieBird('errors.atLeastOneNumber', bird)
            }
            const n = bird.stack.pop()
            if (n === undefined || n < 0) {
                return await board.dieBird('errors.atLeastOneNumber', bird)
            }
            await sleep(board.speed)
            if (bird.stack.length < n) {
                return await board.dieBird('errors.notEnoughNumbers', bird, { needed: n })
            }
            const items: number[] = []
            for (let i = 0; i < n; i++) {
                const item = bird.stack.pop()
                if (item !== undefined) {
                    items.push(item)
                }
                await sleep(board.speed)
            }
            // Items are already in reverse order, just push them back
            for (const item of items) {
                bird.stack.push(item)
                await sleep(board.speed)
            }
        },
        instructionClass: 'E',
    },
    SUMN: {
        symbol: '∑ₙ',
        description: 'instructions.SUMN',
        async execute(bird: Bird, board: Board) {
            if (bird.stack.length < 1) {
                return await board.dieBird('errors.atLeastOneNumber', bird)
            }
            const n = bird.stack.pop()
            if (n === undefined || n < 0) {
                return await board.dieBird('errors.atLeastOneNumber', bird)
            }
            await sleep(board.speed)
            if (bird.stack.length < n) {
                return await board.dieBird('errors.notEnoughNumbers', bird, { needed: n })
            }
            let sum = 0
            for (let i = 0; i < n; i++) {
                const item = bird.stack.pop()
                if (item !== undefined) {
                    sum += item
                }
                await sleep(board.speed)
            }
            bird.stack.push(sum)
            await sleep(board.speed)
        },
        instructionClass: 'E',
    },
    FLP2: {
        symbol: '⇋',
        description: 'instructions.FLP2',
        outgoingDirections: ['left', 'right'] as Direction[],
        async execute(bird: Bird, board: Board, boardObject: Tile) {
            if (!Object.prototype.hasOwnProperty.call(boardObject, 'state')) {
                boardObject.state = 0
            }
            const directions: Direction[] = ['left', 'right']
            const currentState = (boardObject.state ?? 0) as number
            bird.direction = directions[currentState % 2] as Direction
            boardObject.state = (currentState + 1) % 2
        },
        instructionClass: 'E',
    },
    FLP3: {
        symbol: '⥂',
        description: 'instructions.FLP3',
        outgoingDirections: ['left', 'down', 'right'] as Direction[],
        async execute(bird: Bird, board: Board, boardObject: Tile) {
            if (!Object.prototype.hasOwnProperty.call(boardObject, 'state')) {
                boardObject.state = 0
            }
            const directions: Direction[] = ['left', 'down', 'right']
            const currentState = (boardObject.state ?? 0) as number
            bird.direction = directions[currentState % 3] as Direction
            boardObject.state = (currentState + 1) % 3
        },
        instructionClass: 'E',
    },
    FLP4: {
        symbol: '⥁',
        description: 'instructions.FLP4',
        outgoingDirections: ['up', 'right', 'down', 'left'] as Direction[],
        async execute(bird: Bird, board: Board, boardObject: Tile) {
            if (!Object.prototype.hasOwnProperty.call(boardObject, 'state')) {
                boardObject.state = 0
            }
            const directions: Direction[] = ['up', 'right', 'down', 'left']
            const currentState = (boardObject.state ?? 0) as number
            bird.direction = directions[currentState % 4] as Direction
            boardObject.state = (currentState + 1) % 4
        },
        instructionClass: 'E',
    },
}
