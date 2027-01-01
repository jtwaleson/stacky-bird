// Level IDs are permanent save keys. Use chapter order for recommendations.
export const chapters = [
    {
        title: 'menu.meadow',
        levels: ['0001', '0002', '0003', '0004', '0005', '0006'],
        tint: '0deg',
    },
    {
        title: 'menu.mazes',
        levels: ['0007', '0008', '0009', '0010', '0101', '0011'],
        tint: '34deg',
    },
    { title: 'menu.ghosts', levels: ['1001', '1002', '1003', '1004'], tint: '160deg' },
    {
        title: 'menu.numbers',
        levels: ['2001', '2002', '2003', '2004', '2005', '2006'],
        tint: '78deg',
    },
    { title: 'menu.relay', levels: ['0013', '0012'], tint: '-34deg' },
    {
        title: 'menu.logic',
        levels: ['2007', '2008', '2009', '2010', '2011', '2012'],
        tint: '-53deg',
    },
    {
        title: 'menu.summit',
        levels: ['2013', '2014', '2018', '2015', '2016', '2017'],
        tint: '104deg',
    },
    {
        title: 'menu.airTraffic',
        levels: ['3001', '3002', '3003', '3004', '3005', '3006'],
        tint: '205deg',
    },
]

export const flightOrder = chapters.flatMap((chapter) => chapter.levels)

// Each chick belongs to one puzzle, independent of stars and cosmetic unlocks.
// The phone puzzle has two flags. Its captive is on the receiving side.
export const rescues = [
    { level: '0003', chick: 'mint' },
    { level: '0011', chick: 'sky' },
    { level: '1004', chick: 'berry' },
    { level: '0012', chick: 'violet', flagRow: 5 },
    { level: '2017', chick: 'sunset' },
] as const

export type Rescue = (typeof rescues)[number]

export function rescueAt(level?: string) {
    return rescues.find((rescue) => rescue.level === level)
}
