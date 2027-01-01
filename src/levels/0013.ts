import instructions from '../instructions'

export default {
    displayName: 'Flying partners',
    description: 'Guide both birds to their flags.',
    hint: 'true',
    unlocksLevels: ['0012'],
    unlocksInstructions: [],
    bestStats: { blocksUsed: 2, cycles: 7, maxConcurrency: 2 },
    levelTiles: [
        { x: 1, y: 1, ...instructions.STRT },
        { x: 4, y: 3, ...instructions.FINI },
        { x: 1, y: 7, ...instructions.STRT },
        { x: 6, y: 6, ...instructions.FINI },
        ...Array.from({ length: 7 }, (_, i) => ({ x: i + 1, y: 4, ...instructions.BLCK })),
    ],
}
