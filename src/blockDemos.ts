export interface Scenario {
    cols: number
    rows: number
    tiles: Array<{ name: string; x: number; y: number; [key: string]: unknown }>
    validation?: Array<{ input: number[]; finalStack: number[] }>
}

export interface BlockDemo {
    name: string
    category: Chapter
    scenarios: Scenario[]
}

export const chapters = {
    navigation: 'wiki.navigation',
    stack: 'wiki.stack',
    math: 'wiki.math',
    teamwork: 'wiki.teamwork',
    logic: 'wiki.logic',
    advanced: 'wiki.advanced',
} as const
type Chapter = keyof typeof chapters

const gateDemo: Scenario = {
    cols: 4,
    rows: 1,
    tiles: [
        { name: 'STRT', x: 1, y: 1 },
        { name: 'SWCH', x: 2, y: 1 },
        { name: 'DOOR', x: 3, y: 1 },
        { name: 'FINI', x: 4, y: 1 },
    ],
}
const phoneDemo: Scenario = {
    cols: 5,
    rows: 3,
    tiles: [
        { name: 'STRT', x: 1, y: 1 },
        { name: 'READ', x: 2, y: 1 },
        { name: 'CALL', x: 3, y: 1 },
        { name: 'FINI', x: 4, y: 1 },
        { name: 'STRT', x: 1, y: 3 },
        { name: 'PICK', x: 3, y: 3 },
        { name: 'FINI', x: 5, y: 3 },
    ],
    validation: [{ input: [7], finalStack: [7] }],
}
export const blockDemos: BlockDemo[] = [
    {
        name: 'STRT',
        category: 'navigation',
        scenarios: [
            {
                cols: 4,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'FINI', x: 4, y: 2 },
                ],
                validation: [{ input: [], finalStack: [] }],
            },
        ],
    },
    {
        name: 'FINI',
        category: 'navigation',
        scenarios: [
            {
                cols: 4,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 1 },
                    { name: 'DOWN', x: 4, y: 1 },
                    { name: 'FINI', x: 4, y: 3 },
                ],
            },
        ],
    },
    {
        name: 'DOWN',
        category: 'navigation',
        scenarios: [
            {
                cols: 4,
                rows: 4,
                tiles: [
                    { name: 'STRT', x: 2, y: 1 },
                    { name: 'DOWN', x: 3, y: 1 },
                    { name: 'FINI', x: 3, y: 4 },
                ],
                validation: [{ input: [], finalStack: [] }],
            },
        ],
    },
    {
        name: 'LEFT',
        category: 'navigation',
        scenarios: [
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 2, y: 1 },
                    { name: 'DOWN', x: 5, y: 1 },
                    { name: 'LEFT', x: 5, y: 2 },
                    { name: 'FINI', x: 1, y: 2 },
                ],
                validation: [{ input: [], finalStack: [] }],
            },
        ],
    },
    {
        name: 'UPWD',
        category: 'navigation',
        scenarios: [
            {
                cols: 4,
                rows: 4,
                tiles: [
                    { name: 'STRT', x: 2, y: 4 },
                    { name: 'UPWD', x: 3, y: 4 },
                    { name: 'FINI', x: 3, y: 1 },
                ],
                validation: [{ input: [], finalStack: [] }],
            },
        ],
    },
    {
        name: 'RGHT',
        category: 'navigation',
        scenarios: [
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 1 },
                    { name: 'DOWN', x: 2, y: 1 },
                    { name: 'RGHT', x: 2, y: 2 },
                    { name: 'FINI', x: 5, y: 2 },
                ],
                validation: [{ input: [], finalStack: [] }],
            },
        ],
    },
    {
        name: 'BLCK',
        category: 'navigation',
        scenarios: [
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 1 },
                    { name: 'DOWN', x: 2, y: 1 },
                    { name: 'BLCK', x: 2, y: 2 },
                    { name: 'FINI', x: 2, y: 3 },
                ],
                validation: [{ input: [], finalStack: [] }],
            },
        ],
    },
    { name: 'SWCH', category: 'navigation', scenarios: [gateDemo] },
    { name: 'DOOR', category: 'navigation', scenarios: [gateDemo] },
    {
        name: 'YOLO',
        category: 'navigation',
        scenarios: [
            {
                cols: 5,
                rows: 5,
                tiles: [
                    { name: 'STRT', x: 3, y: 3 },
                    { name: 'YOLO', x: 4, y: 3 },
                    { name: 'FINI', x: 5, y: 3 },
                ],
                validation: [{ input: [], finalStack: [] }],
            },
        ],
    },
    {
        name: 'JMP1',
        category: 'navigation',
        scenarios: [
            {
                cols: 6,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'JMP1', x: 2, y: 2 },
                    { name: 'BLCK', x: 3, y: 2 },
                    { name: 'FINI', x: 4, y: 2 },
                ],
                validation: [{ input: [], finalStack: [] }],
            },
        ],
    },
    {
        name: 'REVR',
        category: 'navigation',
        scenarios: [
            {
                cols: 6,
                rows: 3,
                tiles: [
                    { name: 'FINI', x: 1, y: 2 },
                    { name: 'STRT', x: 2, y: 2 },
                    { name: 'REVR', x: 5, y: 2 },
                ],
                validation: [{ input: [], finalStack: [] }],
            },
        ],
    },
    {
        name: 'WAIT',
        category: 'navigation',
        scenarios: [
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'WAIT', x: 3, y: 2, state: 3 },
                    { name: 'FINI', x: 5, y: 2 },
                ],
                validation: [{ input: [], finalStack: [] }],
            },
        ],
    },
    {
        name: 'READ',
        category: 'stack',
        scenarios: [
            {
                cols: 4,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'FINI', x: 4, y: 2 },
                ],
                validation: [{ input: [5], finalStack: [5] }],
            },
            {
                cols: 4,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'READ', x: 3, y: 2 },
                    { name: 'FINI', x: 4, y: 2 },
                ],
                validation: [{ input: [3, 7], finalStack: [7, 3] }],
            },
        ],
    },
    {
        name: 'DUP1',
        category: 'stack',
        scenarios: [
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'DUP1', x: 3, y: 2 },
                    { name: 'FINI', x: 5, y: 2 },
                ],
                validation: [{ input: [4], finalStack: [4, 4] }],
            },
        ],
    },
    {
        name: 'VOID',
        category: 'stack',
        scenarios: [
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'READ', x: 3, y: 2 },
                    { name: 'VOID', x: 4, y: 2 },
                    { name: 'FINI', x: 5, y: 2 },
                ],
                validation: [{ input: [3, 7], finalStack: [3] }],
            },
        ],
    },
    {
        name: 'SWAP',
        category: 'stack',
        scenarios: [
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'READ', x: 3, y: 2 },
                    { name: 'SWAP', x: 4, y: 2 },
                    { name: 'FINI', x: 5, y: 2 },
                ],
                validation: [{ input: [2, 5], finalStack: [2, 5] }],
            },
        ],
    },
    {
        name: 'ROT1',
        category: 'stack',
        scenarios: [
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'READ', x: 3, y: 2 },
                    { name: 'ROT1', x: 4, y: 2 },
                    { name: 'FINI', x: 5, y: 2 },
                ],
                validation: [{ input: [3, 7], finalStack: [3, 7] }],
            },
        ],
    },
    {
        name: 'ROTA',
        category: 'stack',
        scenarios: [
            {
                cols: 5,
                rows: 1,
                tiles: [
                    { name: 'STRT', x: 1, y: 1 },
                    { name: 'READ', x: 2, y: 1 },
                    { name: 'READ', x: 3, y: 1 },
                    { name: 'ROTA', x: 4, y: 1 },
                    { name: 'FINI', x: 5, y: 1 },
                ],
                validation: [{ input: [2, 6], finalStack: [2, 6] }],
            },
        ],
    },
    {
        name: 'DUP2',
        category: 'stack',
        scenarios: [
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'READ', x: 3, y: 2 },
                    { name: 'DUP2', x: 4, y: 2 },
                    { name: 'FINI', x: 5, y: 2 },
                ],
                validation: [{ input: [3, 7], finalStack: [7, 3, 7, 3] }],
            },
        ],
    },
    {
        name: 'SIZE',
        category: 'stack',
        scenarios: [
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'READ', x: 3, y: 2 },
                    { name: 'SIZE', x: 4, y: 2 },
                    { name: 'FINI', x: 5, y: 2 },
                ],
                validation: [{ input: [3, 7], finalStack: [2, 7, 3] }],
            },
        ],
    },
    {
        name: 'EMPT',
        category: 'stack',
        scenarios: [
            {
                cols: 4,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'EMPT', x: 2, y: 2 },
                    { name: 'FINI', x: 4, y: 2 },
                ],
                validation: [{ input: [], finalStack: [1] }],
            },
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'EMPT', x: 3, y: 2 },
                    { name: 'FINI', x: 5, y: 2 },
                ],
                validation: [{ input: [5], finalStack: [0, 5] }],
            },
        ],
    },
    {
        name: 'INSZ',
        category: 'stack',
        scenarios: [
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'INSZ', x: 2, y: 2 },
                    { name: 'READ', x: 3, y: 2 },
                    { name: 'INSZ', x: 4, y: 2 },
                    { name: 'FINI', x: 5, y: 2 },
                ],
                validation: [{ input: [7, 9], finalStack: [1, 7, 2] }],
            },
        ],
    },
    {
        name: 'CLER',
        category: 'stack',
        scenarios: [
            {
                cols: 6,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'READ', x: 3, y: 2 },
                    { name: 'READ', x: 4, y: 2 },
                    { name: 'CLER', x: 5, y: 2 },
                    { name: 'FINI', x: 6, y: 2 },
                ],
                validation: [{ input: [3, 7, 9], finalStack: [] }],
            },
        ],
    },
    {
        name: 'DUMP',
        category: 'stack',
        scenarios: [
            {
                cols: 6,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'DUMP', x: 4, y: 2, state: null },
                    { name: 'FINI', x: 6, y: 2 },
                ],
                validation: [{ input: [7], finalStack: [] }],
            },
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'DUMP', x: 2, y: 2, state: 5 },
                    { name: 'FINI', x: 5, y: 2 },
                ],
                validation: [{ input: [], finalStack: [5] }],
            },
        ],
    },
    {
        name: 'PLUS',
        category: 'math',
        scenarios: [
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'READ', x: 3, y: 2 },
                    { name: 'PLUS', x: 4, y: 2 },
                    { name: 'FINI', x: 5, y: 2 },
                ],
                validation: [{ input: [3, 4], finalStack: [7] }],
            },
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'READ', x: 3, y: 2 },
                    { name: 'PLUS', x: 4, y: 2 },
                    { name: 'FINI', x: 5, y: 2 },
                ],
                validation: [{ input: [10, 20], finalStack: [30] }],
            },
        ],
    },
    {
        name: 'ADD1',
        category: 'math',
        scenarios: [
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'ADD1', x: 3, y: 2 },
                    { name: 'FINI', x: 5, y: 2 },
                ],
                validation: [{ input: [5], finalStack: [6] }],
            },
        ],
    },
    {
        name: 'SUB1',
        category: 'math',
        scenarios: [
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'SUB1', x: 3, y: 2 },
                    { name: 'FINI', x: 5, y: 2 },
                ],
                validation: [{ input: [5], finalStack: [4] }],
            },
        ],
    },
    {
        name: 'MINU',
        category: 'math',
        scenarios: [
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'READ', x: 3, y: 2 },
                    { name: 'MINU', x: 4, y: 2 },
                    { name: 'FINI', x: 5, y: 2 },
                ],
                validation: [{ input: [10, 3], finalStack: [7] }],
            },
        ],
    },
    {
        name: 'SUMA',
        category: 'math',
        scenarios: [
            {
                cols: 6,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'READ', x: 3, y: 2 },
                    { name: 'READ', x: 4, y: 2 },
                    { name: 'SUMA', x: 5, y: 2 },
                    { name: 'FINI', x: 6, y: 2 },
                ],
                validation: [{ input: [3, 4, 5], finalStack: [12] }],
            },
        ],
    },
    {
        name: 'SUMN',
        category: 'math',
        scenarios: [
            {
                cols: 7,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'READ', x: 3, y: 2 },
                    { name: 'READ', x: 4, y: 2 },
                    { name: 'READ', x: 5, y: 2 },
                    { name: 'SUMN', x: 6, y: 2 },
                    { name: 'FINI', x: 7, y: 2 },
                ],
                validation: [{ input: [5, 10, 15, 2], finalStack: [25, 5] }],
            },
        ],
    },
    {
        name: 'SPWN',
        category: 'teamwork',
        scenarios: [
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 2, y: 1 },
                    { name: 'DOWN', x: 3, y: 1 },
                    { name: 'FLP2', x: 3, y: 2 },
                    { name: 'SPWN', x: 2, y: 2 },
                    { name: 'FINI', x: 1, y: 2 },
                    { name: 'FINI', x: 5, y: 2 },
                ],
                validation: [{ input: [], finalStack: [] }],
            },
        ],
    },
    { name: 'CALL', category: 'teamwork', scenarios: [phoneDemo] },
    { name: 'PICK', category: 'teamwork', scenarios: [phoneDemo] },
    {
        name: 'GEQ1',
        category: 'logic',
        scenarios: [
            {
                cols: 4,
                rows: 4,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'GEQ1', x: 3, y: 2 },
                    { name: 'FINI', x: 4, y: 2 },
                ],
                validation: [{ input: [5], finalStack: [] }],
            },
            {
                cols: 4,
                rows: 4,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'GEQ1', x: 3, y: 2 },
                    { name: 'FINI', x: 3, y: 4 },
                ],
                validation: [{ input: [0], finalStack: [] }],
            },
        ],
    },
    {
        name: 'FLP2',
        category: 'logic',
        scenarios: [
            {
                cols: 5,
                rows: 5,
                tiles: [
                    { name: 'STRT', x: 2, y: 3 },
                    { name: 'FLP2', x: 3, y: 3, state: 0 },
                    { name: 'REVR', x: 1, y: 3 },
                    { name: 'REVR', x: 3, y: 1 },
                    { name: 'REVR', x: 3, y: 5 },
                    { name: 'REVR', x: 5, y: 3 },
                ],
                validation: [{ input: [], finalStack: [] }],
            },
        ],
    },
    {
        name: 'FLP3',
        category: 'logic',
        scenarios: [
            {
                cols: 5,
                rows: 5,
                tiles: [
                    { name: 'STRT', x: 2, y: 3 },
                    { name: 'FLP3', x: 3, y: 3, state: 0 },
                    { name: 'REVR', x: 1, y: 3 },
                    { name: 'REVR', x: 3, y: 1 },
                    { name: 'REVR', x: 3, y: 5 },
                    { name: 'REVR', x: 5, y: 3 },
                ],
                validation: [{ input: [], finalStack: [] }],
            },
        ],
    },
    {
        name: 'FLP4',
        category: 'logic',
        scenarios: [
            {
                cols: 5,
                rows: 5,
                tiles: [
                    { name: 'STRT', x: 2, y: 3 },
                    { name: 'FLP4', x: 3, y: 3, state: 0 },
                    { name: 'REVR', x: 1, y: 3 },
                    { name: 'REVR', x: 3, y: 1 },
                    { name: 'REVR', x: 3, y: 5 },
                    { name: 'REVR', x: 5, y: 3 },
                ],
                validation: [{ input: [], finalStack: [] }],
            },
        ],
    },
    {
        name: 'PRTI',
        category: 'advanced',
        scenarios: [
            {
                cols: 6,
                rows: 4,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'PRTI', x: 3, y: 2 },
                    { name: 'BLCK', x: 4, y: 2 },
                    { name: 'PRTO', x: 3, y: 4 },
                    { name: 'FINI', x: 6, y: 4 },
                ],
                validation: [{ input: [], finalStack: [] }],
            },
            {
                cols: 5,
                rows: 5,
                tiles: [
                    { name: 'STRT', x: 2, y: 1 },
                    { name: 'DOWN', x: 3, y: 1 },
                    { name: 'PRTI', x: 3, y: 3 },
                    { name: 'BLCK', x: 3, y: 4 },
                    { name: 'PRTO', x: 1, y: 3 },
                    { name: 'FINI', x: 1, y: 5 },
                ],
                validation: [{ input: [], finalStack: [] }],
            },
        ],
    },
    {
        name: 'PRTO',
        category: 'advanced',
        scenarios: [
            {
                cols: 6,
                rows: 4,
                tiles: [
                    { name: 'STRT', x: 1, y: 4 },
                    { name: 'PRTO', x: 3, y: 4 },
                    { name: 'BLCK', x: 4, y: 4 },
                    { name: 'PRTI', x: 3, y: 2 },
                    { name: 'FINI', x: 6, y: 2 },
                ],
                validation: [{ input: [], finalStack: [] }],
            },
        ],
    },
    {
        name: 'SRT2',
        category: 'advanced',
        scenarios: [
            {
                cols: 5,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'READ', x: 3, y: 2 },
                    { name: 'SRT2', x: 4, y: 2 },
                    { name: 'FINI', x: 5, y: 2 },
                ],
                validation: [{ input: [7, 3], finalStack: [7, 3] }],
            },
        ],
    },
    {
        name: 'SRTA',
        category: 'advanced',
        scenarios: [
            {
                cols: 6,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'READ', x: 3, y: 2 },
                    { name: 'READ', x: 4, y: 2 },
                    { name: 'SRTA', x: 5, y: 2 },
                    { name: 'FINI', x: 6, y: 2 },
                ],
                validation: [{ input: [9, 3, 7], finalStack: [9, 7, 3] }],
            },
        ],
    },
    {
        name: 'SRTN',
        category: 'advanced',
        scenarios: [
            {
                cols: 7,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'READ', x: 3, y: 2 },
                    { name: 'READ', x: 4, y: 2 },
                    { name: 'READ', x: 5, y: 2 },
                    { name: 'SRTN', x: 6, y: 2 },
                    { name: 'FINI', x: 7, y: 2 },
                ],
                validation: [{ input: [9, 3, 7, 3], finalStack: [9, 7, 3] }],
            },
        ],
    },
    {
        name: 'REVA',
        category: 'advanced',
        scenarios: [
            {
                cols: 6,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'READ', x: 3, y: 2 },
                    { name: 'READ', x: 4, y: 2 },
                    { name: 'REVA', x: 5, y: 2 },
                    { name: 'FINI', x: 6, y: 2 },
                ],
                validation: [{ input: [1, 2, 3], finalStack: [1, 2, 3] }],
            },
        ],
    },
    {
        name: 'REVN',
        category: 'advanced',
        scenarios: [
            {
                cols: 7,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'READ', x: 2, y: 2 },
                    { name: 'READ', x: 3, y: 2 },
                    { name: 'READ', x: 4, y: 2 },
                    { name: 'READ', x: 5, y: 2 },
                    { name: 'REVN', x: 6, y: 2 },
                    { name: 'FINI', x: 7, y: 2 },
                ],
                validation: [{ input: [1, 2, 3, 2], finalStack: [2, 3, 1] }],
            },
        ],
    },
    {
        name: 'NOTE',
        category: 'advanced',
        scenarios: [
            {
                cols: 4,
                rows: 3,
                tiles: [
                    { name: 'STRT', x: 1, y: 2 },
                    { name: 'NOTE', x: 2, y: 2 },
                    { name: 'FINI', x: 4, y: 2 },
                ],
                validation: [{ input: [], finalStack: [] }],
            },
        ],
    },
]
