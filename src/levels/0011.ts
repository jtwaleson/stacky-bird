import instructions from '../instructions'
export default {
    displayName: 'Open sesame',
    description: 'Flip the switch and fly through the door.',
    hint: 'true',
    unlocksLevels: ['0012'],
    unlocksInstructions: [],
    bestStats: { blocksUsed: 4, cycles: 13, maxConcurrency: 1 },
    levelTiles: [
        { x: 1, y: 4, ...instructions['STRT'] },
        { x: 3, y: 2, ...instructions['SWCH'] },
        { x: 6, y: 4, ...instructions['DOOR'] },
        { x: 7, y: 4, ...instructions['FINI'] },
        { x: 6, y: 1, ...instructions['BLCK'] },
        { x: 6, y: 2, ...instructions['BLCK'] },
        { x: 6, y: 3, ...instructions['BLCK'] },
        { x: 6, y: 5, ...instructions['BLCK'] },
        { x: 6, y: 6, ...instructions['BLCK'] },
        { x: 6, y: 7, ...instructions['BLCK'] },
    ],
}
