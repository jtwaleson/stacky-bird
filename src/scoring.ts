export interface LevelStats {
    cycles: number
    blocksUsed: number
    maxConcurrency: number
}

export interface Target extends LevelStats {
    requires: string[]
}

// Each target represents one achievable run. Keep trade-offs intact rather
// than combining the smallest block count and time from different solutions.
export function targetsFor(base: LevelStats, variants: Target[], unlocked: string[]) {
    const candidates = [
        base,
        ...variants.filter((t) => t.requires.every((code) => unlocked.includes(code))),
    ]
    return candidates.filter(
        (t) =>
            !candidates.some(
                (other) =>
                    improves(other, t) &&
                    other.blocksUsed <= t.blocksUsed &&
                    other.cycles <= t.cycles &&
                    other.maxConcurrency <= t.maxConcurrency,
            ),
    )
}

export function improves(run: LevelStats, previous: LevelStats) {
    return (
        run.blocksUsed < previous.blocksUsed ||
        run.cycles < previous.cycles ||
        run.maxConcurrency < previous.maxConcurrency
    )
}

export function personalBests(run: LevelStats, previous?: LevelStats): LevelStats {
    if (!previous) return { ...run }
    return {
        blocksUsed: Math.min(run.blocksUsed, previous.blocksUsed),
        cycles: Math.min(run.cycles, previous.cycles),
        maxConcurrency: Math.min(run.maxConcurrency, previous.maxConcurrency),
    }
}

export function starsFor(run: LevelStats, goals: LevelStats[]) {
    return Math.max(
        1,
        ...goals.map((goal) => {
            const compact = run.blocksUsed <= goal.blocksUsed
            const quick = run.cycles <= goal.cycles && run.maxConcurrency <= goal.maxConcurrency
            return 1 + Number(compact) + Number(quick)
        }),
    )
}

export function inventoryKey(codes: string[]) {
    return [...codes].sort().join('+') || 'starter'
}
