import { flightOrder, rescues } from './progression'
import { inventoryKey, personalBests, type LevelStats, type Target } from './scoring'
export type { LevelStats } from './scoring'
import { defineStore } from 'pinia'
import { toRaw } from 'vue'

const languages = { en: 'English', nl: 'Nederlands', es: 'Español' }
type Language = keyof typeof languages

function languagePreference(code: string | null): Language | 'auto' {
    return code && Object.hasOwn(languages, code) ? (code as Language) : 'auto'
}

export function detectLanguage(
    preferences: readonly string[] = navigator.languages?.length
        ? navigator.languages
        : [navigator.language],
): Language {
    for (const tag of preferences) {
        const code = languagePreference(tag.toLowerCase().split('-')[0]!)
        if (code !== 'auto') return code
    }
    return 'en'
}

type Direction = 'up' | 'down' | 'left' | 'right'

interface Instruction {
    name?: string
    symbol: string
    description: string
    execute?: unknown
    instructionClass?: string
    outgoingDirections?: Direction[]
    [key: string]: unknown
}

export type Speed = 'play' | 'fast' | 'turbo'

interface RecordBook {
    stars: number
    byInventory: Record<string, LevelStats>
}

function readRecords<T>(key: string): Record<string, T> {
    try {
        const records = JSON.parse(localStorage.getItem(key) || '{}')
        if (records && typeof records === 'object' && !Array.isArray(records)) return records
    } catch {
        /* Start fresh if the stored JSON was damaged. */
    }
    return {}
}

export interface Level {
    name: string
    completed?: boolean
    displayName?: string
    description?: string
    hint?: string
    unlocksInstructions?: string[]
    unlocksLevels?: string[]
    unlocksSpeed?: Speed
    stats?: LevelStats
    bestStats?: LevelStats
    targets?: Target[]
    [key: string]: unknown
}

export const useStore = defineStore('main', {
    state: () => ({
        instructions: {} as Record<string, Instruction>,
        levels: {} as Record<string, Level>,
        languagePreference: languagePreference(localStorage.getItem('language')),
        browserLanguage: detectLanguage(),
        levelStats: readRecords<LevelStats>('levelStats'),
        records: readRecords<RecordBook>('flightRecords'),
    }),
    getters: {
        languages() {
            return languages
        },
        locale(state): Language {
            return state.languagePreference === 'auto'
                ? state.browserLanguage
                : state.languagePreference
        },
        completedLevels(state): Level[] {
            const result: Level[] = []
            for (const level of Object.values(state.levels)) {
                if (level.completed) {
                    result.push(level)
                }
            }
            return result
        },
        rescued(state) {
            return rescues.filter(({ level }) => state.levels[level]?.completed)
        },
        totalStars(): number {
            return this.completedLevels.reduce(
                (sum, level) => sum + (this.records[level.name]?.stars ?? 1),
                0,
            )
        },
        availableInstructionsMap(): Record<string, Instruction> {
            const result: Record<string, Instruction> = {}
            const completedLevels = this.completedLevels
            for (const level of completedLevels) {
                for (const instructionCode of level.unlocksInstructions || []) {
                    const instruction = this.instructions[instructionCode]
                    if (instruction) {
                        result[instructionCode] = instruction
                    }
                }
            }
            return result
        },
        availableInstructions(): Instruction[] {
            return Object.values(this.availableInstructionsMap)
        },
        availableLevels(): Level[] {
            const result: Record<string, Level> = {}
            if (this.levels['0001'] && !this.levels['0001']?.completed) {
                result['0001'] = this.levels['0001']
            }
            const completedLevels = this.completedLevels
            for (const level of completedLevels) {
                if (level && level.unlocksLevels) {
                    for (const unlocksLevelCode of level.unlocksLevels) {
                        const unlocksLevel = this.levels[unlocksLevelCode]
                        if (unlocksLevel && !unlocksLevel.completed) {
                            result[unlocksLevelCode] = unlocksLevel
                        }
                    }
                }
            }
            return Object.values(result).filter((level) => level !== undefined && level !== null)
        },
        playableOrder(): string[] {
            const available = new Set(this.availableLevels.map((level) => level.name))
            return flightOrder.filter((id) => available.has(id))
        },
        unavailableButReachableInstructions(): Instruction[] {
            const result: Instruction[] = []
            const availableLevels = this.availableLevels
            for (const level of availableLevels) {
                for (const instructionName of level.unlocksInstructions || []) {
                    const instruction = this.instructions[instructionName]
                    if (
                        instruction &&
                        instruction.name &&
                        !(instruction.name in this.availableInstructionsMap)
                    ) {
                        result.push(instruction)
                    }
                }
            }
            return result
        },
        availableSpeeds(): Speed[] {
            const speeds: Speed[] = []
            const completedLevels = this.completedLevels
            for (const level of completedLevels) {
                if (level.unlocksSpeed && !speeds.includes(level.unlocksSpeed)) {
                    speeds.push(level.unlocksSpeed)
                }
            }
            return speeds
        },
        unavailableButReachableSpeed(): Speed | null {
            const availableLevels = this.availableLevels
            const availableSpeeds = this.availableSpeeds
            for (const level of availableLevels) {
                if (level.unlocksSpeed && !availableSpeeds.includes(level.unlocksSpeed)) {
                    return level.unlocksSpeed
                }
            }
            return null
        },
    },
    actions: {
        registerInstruction(instruction: Instruction) {
            if (!instruction.name) {
                throw new Error('Instruction must have a name')
            }
            if (instruction.name in this.instructions) {
                throw new Error(`instruction ${instruction.name} is already registered`)
            }
            this.instructions[instruction.name] = instruction
        },
        setLanguage(languageCode: string) {
            this.languagePreference = languagePreference(languageCode)
            if (this.languagePreference === 'auto') localStorage.removeItem('language')
            else localStorage.setItem('language', this.languagePreference)
        },
        registerLevel(level: Level) {
            if (level.name in this.levels) {
                throw new Error(`level ${level.name} is already registered`)
            }

            let completedLevels: string[] = []
            try {
                const stored = localStorage.getItem('completedLevels')
                if (stored) {
                    completedLevels = JSON.parse(stored)
                }
            } catch (e) {
                // If localStorage is corrupted, clear it and start fresh
                console.warn('Failed to parse completedLevels from localStorage, clearing it', e)
                localStorage.removeItem('completedLevels')
            }

            this.levels[level.name] = {
                ...level,
                completed: completedLevels.indexOf(level.name) > -1,
                stats: this.levelStats[level.name],
            }
        },
        completeLevel({ levelName, isCompleted }: { levelName: string; isCompleted: boolean }) {
            if (!(levelName in this.levels)) {
                throw new Error(`level ${levelName} not found, can not unlock`)
            }
            const level = this.levels[levelName]
            if (level) {
                level.completed = toRaw(isCompleted)
            }
            const completedLevels: string[] = []
            for (const level of Object.values(this.levels)) {
                if (level.completed && level.name) {
                    completedLevels.push(level.name)
                }
            }
            localStorage.setItem('completedLevels', JSON.stringify(completedLevels))
        },
        saveLevelStats(levelName: string, stats: LevelStats, inventory: string[], stars: number) {
            const level = this.levels[levelName]
            if (!level) throw new Error('Unknown level ' + levelName)
            const best = personalBests(stats, this.levelStats[levelName])
            this.levelStats[levelName] = best
            level.stats = best
            const book = this.records[levelName] ?? {
                stars: 0,
                byInventory: {} as Record<string, LevelStats>,
            }
            const key = inventoryKey(inventory)
            book.byInventory[key] = personalBests(stats, book.byInventory[key])
            book.stars = Math.max(book.stars, stars)
            this.records[levelName] = book
            localStorage.setItem('levelStats', JSON.stringify(this.levelStats))
            localStorage.setItem('flightRecords', JSON.stringify(this.records))
        },
    },
})
