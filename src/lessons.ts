import type { Level, Speed } from './store'

export interface Lesson {
    title: string
    text: string
    tiles: string[]
    demo?: 'read' | 'pair' | 'add'
    icon?: string
    label?: string
    unlock?: boolean
    // Practice hints for familiar blocks belong in the book, not the opening dialog.
    review?: boolean
}

export const lessons: Record<string, Lesson> = {
    '0001': { title: 'board.firstFlight', text: 'board.lessons.flight', tiles: ['STRT', 'FINI'] },
    '0002': { title: 'board.lessons.turnTitle', text: 'board.lessons.turn', tiles: ['DOWN'] },
    '0003': { title: 'board.lessons.leftTitle', text: 'board.lessons.left', tiles: ['LEFT'] },
    '0004': { title: 'board.lessons.crossTitle', text: 'board.lessons.cross', tiles: ['STRT'] },
    '0005': { title: 'board.lessons.wallTitle', text: 'board.lessons.wall', tiles: ['BLCK'] },
    '0006': {
        title: 'board.lessons.stairsTitle',
        text: 'board.lessons.stairs',
        tiles: ['DOWN', 'RGHT'],
    },
    '0007': {
        title: 'board.rewind',
        text: 'board.lessons.rewind',
        tiles: [],
        icon: 'bi-skip-start-fill',
    },
    '0008': {
        title: 'board.breakpoint',
        text: 'board.lessons.breakpoint',
        tiles: [],
        icon: 'bi-record-circle',
    },
    '0009': {
        title: 'board.lessons.jumpTitle',
        text: 'board.lessons.jump',
        tiles: ['JMP1', 'BLCK'],
    },
    '0010': { title: 'board.lessons.chanceTitle', text: 'board.lessons.chance', tiles: ['YOLO'] },
    '0101': {
        title: 'board.lessons.shortcutTitle',
        text: 'board.lessons.shortcut',
        tiles: ['JMP1'],
    },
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
    '1002': { title: 'board.lessons.timingTitle', text: 'board.lessons.timing', tiles: [] },
    '1003': {
        title: 'board.history',
        text: 'board.lessons.history',
        tiles: [],
        icon: 'bi-clock-history',
    },
    '1004': { title: 'board.lessons.rowsTitle', text: 'board.lessons.rows', tiles: ['JMP1'] },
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
    '2003': { title: 'board.lessons.reuseTitle', text: 'board.lessons.reuse', tiles: ['READ'] },
    '2004': {
        title: 'board.lessons.addTitle',
        text: 'board.lessons.add',
        tiles: ['PLUS'],
        demo: 'add',
    },
    '2005': {
        title: 'board.lessons.placeReadTitle',
        text: 'board.lessons.placeRead',
        tiles: ['READ'],
    },
    '2006': { title: 'board.lessons.copyTitle', text: 'board.lessons.copy', tiles: ['DUP1'] },
    '2007': { title: 'board.lessons.splitTitle', text: 'board.lessons.split', tiles: ['GEQ1'] },
    '2008': {
        title: 'board.lessons.incrementTitle',
        text: 'board.lessons.increment',
        tiles: ['ADD1'],
    },
    '2009': {
        title: 'board.lessons.decrementTitle',
        text: 'board.lessons.decrement',
        tiles: ['SUB1'],
    },
    '2010': {
        title: 'board.lessons.countdownTitle',
        text: 'board.lessons.countdown',
        tiles: ['SUB1', 'GEQ1'],
    },
    '2011': { title: 'board.lessons.loopTitle', text: 'board.lessons.loop', tiles: ['INSZ'] },
    '2012': { title: 'board.lessons.emptyTitle', text: 'board.lessons.empty', tiles: ['INSZ'] },
    '2013': {
        title: 'board.lessons.countTitle',
        text: 'board.lessons.count',
        tiles: ['INSZ'],
        review: true,
    },
    '2014': { title: 'board.lessons.swapTitle', text: 'board.lessons.swap', tiles: ['ROT1'] },
    '2015': { title: 'board.lessons.compareTitle', text: 'board.lessons.compare', tiles: ['MINU'] },
    '2016': {
        title: 'board.lessons.minTitle',
        text: 'board.lessons.min',
        tiles: ['MINU'],
        review: true,
    },
    '2017': { title: 'board.lessons.repeatTitle', text: 'board.lessons.repeat', tiles: ['DUP1'] },
    '2018': { title: 'board.lessons.rotateTitle', text: 'board.lessons.rotate', tiles: ['ROTA'] },
    '3001': {
        title: 'board.lessons.crewTitle',
        text: 'board.lessons.crew',
        tiles: ['STRT', 'STRT'],
    },
    '3002': {
        title: 'board.lessons.replyTitle',
        text: 'board.lessons.reply',
        tiles: ['READ', 'READ'],
    },
    '3003': {
        title: 'board.lessons.relayTitle',
        text: 'board.lessons.relay',
        tiles: ['PICK', 'CALL'],
    },
    '3004': {
        title: 'board.lessons.delayTitle',
        text: 'board.lessons.delay',
        tiles: ['PRTI', 'PRTO', 'WAIT'],
    },
    '3005': {
        title: 'board.lessons.distanceTitle',
        text: 'board.lessons.distance',
        tiles: ['SRT2'],
    },
    '3006': {
        title: 'board.lessons.formationTitle',
        text: 'board.lessons.formation',
        tiles: ['STRT', 'STRT', 'STRT', 'STRT'],
    },
}

const speedLessons: Record<Speed, Lesson> = {
    play: {
        title: 'board.lessons.playTitle',
        text: 'board.lessons.play',
        icon: 'bi-play-fill',
        label: 'board.playSpeed',
        tiles: [],
    },
    fast: {
        title: 'board.lessons.fastTitle',
        text: 'board.lessons.fast',
        icon: 'bi-fast-forward-fill',
        label: 'board.fastSpeed',
        tiles: [],
    },
    turbo: {
        title: 'board.lessons.turboTitle',
        text: 'board.lessons.turbo',
        icon: 'bi-lightning-fill',
        label: 'board.turboSpeed',
        tiles: [],
    },
}
const speedIntroductions: Record<string, Speed> = {
    '0003': 'play',
    '0010': 'fast',
    '2012': 'turbo',
}

// Carry a new tool to the next board even if the player takes a detour via the map.
// On later visits the speed lesson stays with its introductory puzzle.
export function guideFor(
    id: string,
    speeds: Speed[],
    reward?: Level,
    mode: 'guide' | 'opening' = 'guide',
): Lesson[] {
    const lesson = lessons[id]
    if (!lesson) return []
    const pages: Lesson[] = []
    const speed = reward?.unlocksSpeed ?? speedIntroductions[id]
    if (speed && speeds.includes(speed))
        pages.push({ ...speedLessons[speed], unlock: speed === reward?.unlocksSpeed })
    const blocks = reward?.unlocksInstructions ?? []
    const includeLesson = mode === 'guide' || !lesson.review
    for (const code of blocks) {
        if (!includeLesson || !lesson.tiles.includes(code))
            pages.push({
                title: 'board.newBlock',
                text: `instructions.${code}`,
                tiles: [code],
                unlock: true,
            })
    }
    if (includeLesson)
        pages.push({ ...lesson, unlock: blocks.some((code) => lesson.tiles.includes(code)) })
    if (id === '2007')
        pages.push({
            title: 'board.lessons.discardTitle',
            text: 'board.lessons.discard',
            tiles: ['VOID'],
        })
    if (id === '3004')
        pages.push({
            title: 'board.lessons.dropTitle',
            text: 'board.lessons.drop',
            tiles: ['DUMP', 'SRT2'],
        })
    return pages
}
