import instructions from '../instructions'

export default {
    displayName: 'The Drop Box',
    description: 'Sort the pair with the larger number on top, then repeat the pair.',
    hint: 'true',
    unlocksLevels: ['3005'],
    unlocksInstructions: ['SRT2'],
    bestStats: { blocksUsed: 6, cycles: 60, maxConcurrency: 2 },
    levelTiles: [
        { x: 1, y: 1, ...instructions.STRT },
        { x: 2, y: 1, ...instructions.READ },
        { x: 4, y: 3, ...instructions.BLCK },
        { x: 4, y: 4, ...instructions.DUMP },
        { x: 6, y: 5, ...instructions.FINI },
        { x: 1, y: 6, ...instructions.STRT },
        { x: 2, y: 6, ...instructions.READ },
        { x: 3, y: 6, ...instructions.PRTI },
        { x: 1, y: 4, ...instructions.PRTO },
        { x: 3, y: 4, ...instructions.WAIT, state: 2 },
        { x: 5, y: 4, ...instructions.SRT2 },
        { x: 5, y: 2, ...instructions.FINI },
        { x: 2, y: 3, ...instructions.BLCK },
        { x: 2, y: 5, ...instructions.BLCK },
        { x: 6, y: 3, ...instructions.BLCK },
        { x: 4, y: 6, ...instructions.BLCK },
    ],
    validation: [
        { input: [2, 9], finalStack: [9, 2, 9, 2] },
        { input: [8, -1], finalStack: [8, -1, 8, -1] },
        { input: [0, 0], finalStack: [0, 0, 0, 0] },
        { input: [-8, -3], finalStack: [-3, -8, -3, -8] },
    ],
}
