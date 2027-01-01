<template>
    <section class="result" aria-labelledby="outcome">
        <div class="summary">
            <div class="stars" :aria-label="stars + ' / 3'">
                <i
                    v-for="i in 3"
                    :key="i"
                    :class="['bi-star-fill', { gold: i <= stars }]"
                    :style="{ '--i': i }"
                />
                <span
                    v-for="i in 24"
                    :key="'spark' + i"
                    :style="{
                        '--angle': i * 15 + 'deg',
                        '--distance': 75 + (i % 5) * 21 + 'px',
                        '--color': ['#fc6f4a', '#19c5ab', '#617ae9', '#ffba13'][i % 4],
                    }"
                />
            </div>
            <h2 id="outcome">
                {{
                    record
                        ? $t('board.record')
                        : stars === 3
                          ? $t('board.perfect')
                          : $t('board.levelCompleted')
                }}
            </h2>
            <div v-if="blocks.length" class="prize">
                <b>{{ $t('board.unlockedBlocks') }}</b>
                <div v-for="code of blocks" :key="code" class="block">
                    <Instruction v-bind="store.instructions[code]" unlocked class="icon" />
                    {{ $t(`instructions.${code}`) }}
                </div>
            </div>
            <p v-if="levels[0]">
                <i class="bi-unlock-fill" /> {{ $t('board.unlockedLevels') }} ·
                {{ levels.map((id) => $t(`levels.${id}.displayName`)).join(' · ') }}
            </p>
            <p v-if="speed">
                <i class="bi-lightning-fill" /> {{ $t('board.unlockedSpeed') }} ·
                {{
                    speed === 'fast'
                        ? $t('board.fastSpeed')
                        : speed === 'turbo'
                          ? $t('board.turboSpeed')
                          : $t('board.playSpeed')
                }}
            </p>
            <button
                class="color"
                v-if="prize"
                @click="equip(prize)"
                :aria-pressed="prize === current"
            >
                <img :src="prize.src" alt="" /><span
                    >{{ $t('menu.newBird') }} · {{ $t(prize.name) }}</span
                >
                <b>{{ prize === current ? $t('menu.equipped') : $t('menu.equip') }}</b>
            </button>
            <details>
                <summary>
                    {{ $t('board.performanceStats') }} · {{ $t('board.blocks') }}
                    {{ run.blocksUsed }} · {{ $t('board.cycles') }} {{ run.cycles }}
                </summary>
                <table>
                    <thead>
                        <tr>
                            <th></th>
                            <th>{{ $t('board.this') }}</th>
                            <th>{{ $t('board.yourBest') }}</th>
                            <th v-if="different">{{ $t('board.sameKit') }}</th>
                            <th v-for="(_, i) of goals" :key="i">
                                {{ $t('board.ourBest') }} {{ goals.length > 1 ? i + 1 : '' }}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="metric of metrics" :key="metric">
                            <th>{{ $t(labels[metric]) }}</th>
                            <td>{{ run[metric] }}</td>
                            <td>{{ best[metric] }}</td>
                            <td v-if="different">{{ sameKit[metric] }}</td>
                            <td
                                v-for="(goal, i) of goals"
                                :key="i"
                                :class="{ met: run[metric] <= goal[metric] }"
                            >
                                {{ goal[metric] }}
                            </td>
                        </tr>
                    </tbody>
                </table>
                <p>{{ $t('board.futureBlocksHint') }} {{ $t('board.starRule') }}</p>
            </details>
        </div>
        <footer>
            <button @click="$emit('map')"><i class="bi-map-fill" /> {{ $t('board.map') }}</button>
            <button @click="$emit('retry')">
                <i class="bi-arrow-repeat" /> {{ $t('board.retry') }}
            </button>
            <button v-if="next" class="action" @click="$emit('next')">
                {{ $t('board.next') }} <i class="bi-arrow-right" />
            </button>
        </footer>
    </section>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { useStore } from '../store'
import { inventoryKey, type LevelStats } from '../scoring'
import { birds, usePlumage } from '../plumage'
import Instruction from './Instruction.vue'
const props = defineProps<{
    beforeStars: number
    id: string
    inventory: string[]
    stars: number
    run: LevelStats
    goals: LevelStats[]
    record: boolean
    blocks: string[]
    levels: string[]
    speed?: string
    next?: string
}>()
defineEmits(['map', 'retry', 'next'])
const store = useStore()
const { current, equip } = usePlumage()
const prize = computed(() =>
    birds.find((b) => b.cost > props.beforeStars && b.cost <= store.totalStars),
)
const best = computed(() => store.levelStats[props.id] ?? props.run)
const sameKit = computed(
    () => store.records[props.id]?.byInventory[inventoryKey(props.inventory)] ?? props.run,
)
const metrics = ['blocksUsed', 'cycles', 'maxConcurrency'] as const
const different = computed(() => metrics.some((key) => best.value[key] !== sameKit.value[key]))
const labels = {
    blocksUsed: 'board.blocks',
    cycles: 'board.cycles',
    maxConcurrency: 'board.maxConcurrency',
}
</script>
<style scoped>
.result {
    width: min(450px, 91vw);
    border-radius: 30px;
    display: flex;
    flex-direction: column;
    min-height: 0;
    max-height: 88dvh;
    background: white;
    overflow: hidden;
    text-align: center;
    box-shadow: 0 12px 0 #0e345844;
    color: var(--heading-color);
}
.summary {
    padding: 24px 20px 4px;
    overflow: auto;
    background: linear-gradient(#fff4d0, white 170px);
}
.stars {
    position: relative;
    display: flex;
    align-items: end;
    justify-content: center;
    gap: 12px;
    height: 76px;
    font-size: 46px;
    color: #dce4ef;
    line-height: 1;
}
.stars i:nth-child(2) {
    font-size: 64px;
    align-self: start;
}
.stars i.gold {
    color: #ffcb27;
    filter: drop-shadow(0 4px #ec8c10);
    -webkit-text-stroke: 2px #db8008;
    animation: pop 0.45s calc(0.14s * var(--i)) backwards;
}
.stars span {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 7px;
    height: 13px;
    border-radius: 4px;
    background: var(--color);
    animation: burst 0.9s 0.38s both;
    pointer-events: none;
}
@keyframes pop {
    from {
        transform: scale(0) rotate(-30deg);
    }
    65% {
        transform: scale(1.24);
    }
}
@keyframes burst {
    from {
        transform: rotate(var(--angle)) translateY(36px);
        opacity: 0;
    }
    20% {
        opacity: 1;
    }
    to {
        transform: rotate(var(--angle)) translateY(var(--distance)) rotate(225deg);
        opacity: 0;
    }
}
h2 {
    font: 600 clamp(1.7rem, 6vw, 2.25rem) var(--display);
    margin: 14px 0;
}
.prize {
    border-radius: 20px;
    background: #d8f8ed;
    padding: 12px 16px;
    color: #105443;
}
.block {
    display: flex;
    align-items: center;
    text-align: left;
    gap: 14px;
    margin-top: 8px;
    font-weight: 700;
}
.icon {
    width: 58px;
    flex: none;
    aspect-ratio: 1;
}
p {
    font-weight: 700;
    font-size: 0.95rem;
    margin: 14px 0;
}
details {
    border-radius: 16px;
    background: #edf5fc;
    margin: 14px 0 6px;
    padding: 12px;
    text-align: left;
}
summary {
    font-weight: 800;
    cursor: pointer;
    text-align: center;
    font-size: 0.92rem;
}
table {
    width: 100%;
    margin-top: 12px;
    border-spacing: 2px;
    font-size: clamp(0.72rem, 2.8vw, 0.9rem);
    text-align: center;
}
td,
th {
    padding: 4px 1px;
}
th:first-child {
    text-align: left;
}
td {
    font-weight: 800;
    background: white;
    border-radius: 6px;
}
.met {
    color: #08634b;
    background: #b8f3d9;
}
details p {
    font-size: 0.84rem;
    margin-bottom: 0;
}
footer {
    padding: 12px 16px 21px;
    display: flex;
    align-items: center;
    justify-content: space-evenly;
    gap: 6px;
}
button:not(.action) {
    border: none;
    background: none;
    padding: 10px 4px;
}
button:not(.action):hover {
    background: #edf5fc;
    border-radius: 14px;
}
button.action {
    padding: 11px 16px;
    font-size: 1.15rem;
}
@media (max-width: 420px) {
    .summary {
        padding: 16px 10px 2px;
    }
    footer {
        padding-inline: 6px;
    }
    button {
        font-size: 0.9rem;
    }
    button:not(.action) i {
        display: none;
    }
    button.action {
        padding-inline: 10px;
        font-size: 1rem;
    }
}
button.color {
    display: flex;
    width: 100%;
    align-items: center;
    gap: 8px;
    background: #efe5ff;
    border-radius: 16px;
    padding: 8px 12px;
    color: #60329a;
    font-size: 0.92rem;
    text-align: left;
}
.color img {
    width: 54px;
}
.color b {
    margin-left: auto;
    background: white;
    border-radius: 12px;
    padding: 6px 9px;
}
button.color[aria-pressed='true'] {
    background: #d8f8ed;
    color: #105443;
}
</style>
