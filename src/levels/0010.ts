import instructions from '../instructions'

export default {
    displayName: 'You Only Live Once',
    hint: 'true',
    description: 'Find a route that works every time.',
    unlocksLevels: ['0101'],
    unlocksInstructions: [],
    targets: [{ requires: ['JMP1'], blocksUsed: 2, cycles: 5, maxConcurrency: 1 }],
    bestStats: {
        cycles: 9,
        blocksUsed: 3,
        maxConcurrency: 1,
    },
    levelTiles: [
        { x: 1, y: 4, ...instructions['STRT'] },
        { x: 4, y: 4, ...instructions['YOLO'] },
        { x: 2, y: 4, ...instructions['RGHT'] },
        { x: 6, y: 4, ...instructions['LEFT'] },
        { x: 4, y: 6, ...instructions['UPWD'] },
        { x: 4, y: 2, ...instructions['DOWN'] },
        { x: 7, y: 4, ...instructions['FINI'] },
    ],
}
