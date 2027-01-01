import instructions from '../instructions'

export default {
    displayName: 'The Wall',
    hint: 'true',
    description: 'Jump over the wall and turn toward the flag.',
    unlocksLevels: ['0010', '1001', '2001'],
    unlocksInstructions: [],
    unlocksSpeed: 'fast' as const,
    bestStats: {
        cycles: 12,
        blocksUsed: 2,
        maxConcurrency: 1,
    },
    levelTiles: [
        { x: 1, y: 1, ...instructions['STRT'] },
        { x: 3, y: 1, ...instructions['BLCK'] },
        { x: 3, y: 2, ...instructions['BLCK'] },
        { x: 2, y: 2, ...instructions['BLCK'] },
        { x: 1, y: 2, ...instructions['BLCK'] },
        { x: 7, y: 7, ...instructions['FINI'] },
    ],
}
