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

function starsAgainst(run: LevelStats, goal: LevelStats) {
    const compact = run.blocksUsed <= goal.blocksUsed
    const quick = run.cycles <= goal.cycles && run.maxConcurrency <= goal.maxConcurrency
    return 1 + Number(compact) + Number(quick)
}

export function starsFor(run: LevelStats, goals: LevelStats[]) {
    return Math.max(1, ...goals.map((goal) => starsAgainst(run, goal)))
}

// Coach against a single route that earned the displayed stars. Prefer one
// with fewer outstanding changes when two routes award the same score.
export function retryGoal(run: LevelStats, goals: LevelStats[]) {
    const stars = starsFor(run, goals)
    if (stars === 3) return
    const metrics = ['blocksUsed', 'cycles', 'maxConcurrency'] as const
    const candidates = goals.filter((goal) => starsAgainst(run, goal) === stars)
    const misses = (goal: LevelStats) => metrics.filter((key) => run[key] > goal[key])
    const target = candidates.sort((a, b) => misses(a).length - misses(b).length)[0]
    if (target) return { target, metrics: misses(target) }
}

export function inventoryKey(codes: string[]) {
    return [...codes].sort().join('+') || 'starter'
}
