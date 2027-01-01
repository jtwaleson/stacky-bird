export interface Lesson {
    title: string
    text: string
    tiles: string[]
    demo?: 'read' | 'pair' | 'add'
}

// The block library explains individual tools. Pause only for a new mechanic.
export const lessons: Record<string, Lesson> = {
    '0001': { title: 'board.firstFlight', text: 'board.lessons.flight', tiles: ['STRT', 'FINI'] },
    '0002': { title: 'board.lessons.turnTitle', text: 'board.lessons.turn', tiles: ['DOWN'] },
    '0009': {
        title: 'board.lessons.jumpTitle',
        text: 'board.lessons.jump',
        tiles: ['JMP1', 'BLCK'],
    },
    '0010': { title: 'board.lessons.chanceTitle', text: 'board.lessons.chance', tiles: ['YOLO'] },
    '0011': {
        title: 'board.lessons.switchTitle',
        text: 'board.lessons.switch',
        tiles: ['SWCH', 'DOOR'],
    },
    '0012': {
        title: 'board.lessons.phoneTitle',
        text: 'board.lessons.phone',
        tiles: ['CALL', 'PICK'],
    },
    '0013': {
        title: 'board.lessons.pairTitle',
        text: 'board.lessons.pair',
        tiles: ['STRT', 'STRT'],
    },
    '1001': { title: 'board.lessons.ghostTitle', text: 'board.lessons.ghost', tiles: [] },
    '2001': {
        title: 'board.lessons.readTitle',
        text: 'board.lessons.read',
        tiles: ['READ'],
        demo: 'read',
    },
    '2002': {
        title: 'board.lessons.stackTitle',
        text: 'board.lessons.stack',
        tiles: ['READ', 'READ'],
        demo: 'pair',
    },
    '2004': {
        title: 'board.lessons.addTitle',
        text: 'board.lessons.add',
        tiles: ['PLUS'],
        demo: 'add',
    },
    '2007': {
        title: 'board.lessons.splitTitle',
        text: 'board.lessons.split',
        tiles: ['GEQ1', 'VOID'],
    },
    '2011': {
        title: 'board.lessons.loopTitle',
        text: 'board.lessons.loop',
        tiles: ['INSZ', 'GEQ1'],
    },
    '2018': { title: 'board.lessons.rotateTitle', text: 'board.lessons.rotate', tiles: ['ROTA'] },
}
