<template>
    <section class="result" aria-labelledby="outcome">
        <div class="confetti" aria-hidden="true">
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
        <div class="summary">
            <div class="stars" :aria-label="stars + ' / 3'">
                <i
                    v-for="i in 3"
                    :key="i"
                    :class="['bi-star-fill', { gold: i <= stars }]"
                    :style="{ '--i': i }"
                />
            </div>
            <h2 id="outcome">
                {{
                    saved
                        ? reunited
                            ? $t('story.all')
                            : $tr('story.saved', { name: $t(`menu.${saved.chick}`) })
                        : record
                          ? $t('board.record')
                          : stars === 3
                            ? $t('board.perfect')
                            : $t('board.levelCompleted')
                }}
            </h2>
            <div v-if="saved" class="rescue" role="status">
                <div class="flock">
                    <ChickBubble
                        v-for="rescue in rescues"
                        :key="rescue.level"
                        :rescue="rescue"
                        :free="store.levels[rescue.level]?.completed"
                        :release="saved.level === rescue.level"
                    />
                </div>
                <strong>{{
                    reunited ? $t('story.reunion') : $t(`story.thanks.${saved.chick}`)
                }}</strong>
                <div>{{ $t('story.count') }} · {{ store.rescued.length }}/{{ rescues.length }}</div>
            </div>
            <GhostLine v-else-if="escaped" line="story.escaped" />
            <div class="rewards">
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
                <div v-if="challenge" class="challenge">
                    <b><i class="bi-star-fill" /> {{ $t(suggestion) }}</b>
                    <div>
                        <span v-for="metric of challenge.metrics" :key="metric">
                            {{ $t(labels[metric]) }} {{ run[metric] }} →
                            {{ challenge.target[metric] }}
                        </span>
                    </div>
                </div>
            </div>
            <details>
                <summary>
                    {{ $t('board.performanceStats') }} · {{ $t('board.blocks') }}
                    {{ run.blocksUsed }} · {{ $t('board.cycles') }} {{ run.cycles }}
                </summary>
                <table>
                    <thead>
                        <tr>
                            <th></th>
                            <th v-for="metric of metrics" :key="metric">
                                {{ $t(labels[metric]) }}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <th>{{ $t('board.this') }}</th>
                            <td v-for="metric of metrics" :key="metric">{{ run[metric] }}</td>
                        </tr>
                        <tr>
                            <th>{{ $t('board.yourBest') }}</th>
                            <td v-for="metric of metrics" :key="metric">{{ best[metric] }}</td>
                        </tr>
                        <tr v-if="different">
                            <th>{{ $t('board.sameKit') }}</th>
                            <td v-for="metric of metrics" :key="metric">{{ sameKit[metric] }}</td>
                        </tr>
                        <tr v-for="(goal, i) of goals" :key="i">
                            <th>{{ $t('board.ourBest') }} {{ goals.length > 1 ? i + 1 : '' }}</th>
                            <td
                                v-for="metric of metrics"
                                :key="metric"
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
import ChickBubble from './ChickBubble.vue'
import GhostLine from './GhostLine.vue'
import { rescues, type Rescue } from '../progression'
import { useStore } from '../store'
import { inventoryKey, retryGoal, type LevelStats } from '../scoring'
import { birds, usePlumage } from '../plumage'
const props = defineProps<{
    saved?: Rescue
    escaped: boolean
    beforeStars: number
    id: string
    inventory: string[]
    stars: number
    run: LevelStats
    goals: LevelStats[]
    record: boolean
    next?: string
}>()
defineEmits(['map', 'retry', 'next'])
const store = useStore()
const reunited = computed(() => store.rescued.length === rescues.length)
const { current, equip } = usePlumage()
const prize = computed(() =>
    birds.find((b) => b.cost > props.beforeStars && b.cost <= store.totalStars),
)
const challenge = computed(() => retryGoal(props.run, props.goals))
const suggestion = computed(() => {
    const missing = challenge.value?.metrics
    if (missing?.length === 1) {
        if (missing[0] === 'cycles') return 'board.retryShorter'
        if (missing[0] === 'blocksUsed') return 'board.retryFewer'
        return 'board.retryBirds'
    }
    return 'board.retryTargets'
})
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
.rescue {
    border-radius: 20px;
    background: linear-gradient(180deg, #ddf5ff, #f0ffeb);
    padding: 14px 8px 10px;
    font-weight: 700;
    line-height: 1.35;
    margin-bottom: 12px;
}
.rescue strong {
    display: block;
    font-size: 17px;
    margin-bottom: 4px;
}
.rescue > div:last-child {
    color: #146952;
    font-size: 14px;
}
.flock {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    margin: 6px 0 12px;
}
.flock .chick {
    width: min(16%, 50px);
}
.flock .release {
    width: min(22%, 68px);
}
.result {
    position: relative;
    width: min(450px, 100vw - 32px);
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
    overflow-x: hidden;
    overflow-y: auto;
    overscroll-behavior: contain;
    overflow-wrap: anywhere;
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
.summary:has(details[open]) .rewards {
    display: none;
}
.confetti {
    position: absolute;
    inset: 0;
    overflow: clip;
    pointer-events: none;
    z-index: 1;
}
.confetti span {
    position: absolute;
    left: 50%;
    top: 56px;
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
.challenge {
    margin-top: 8px;
    color: #694309;
    background: #fff3cc;
    padding: 8px;
    border-radius: 16px;
    line-height: 1.35;
    font-size: 0.96rem;
}
.challenge i {
    color: #d18400;
}
.challenge span {
    display: inline-block;
    font-weight: 750;
    margin: 3px 6px 0;
    font-size: 0.88rem;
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
@media (max-height: 740px), (max-width: 370px) {
    .summary {
        padding: 12px 10px 0;
    }
    .stars {
        height: 54px;
        font-size: 34px;
    }
    .stars i:nth-child(2) {
        font-size: 46px;
    }
    h2 {
        margin: 8px 0;
        font-size: 1.55rem;
    }
    details {
        padding: 8px 10px;
    }
    .color img {
        width: 44px;
    }
    p,
    details {
        margin: 8px 0;
        line-height: 1.35;
    }
    table {
        margin-top: 6px;
        line-height: 1.2;
    }
    td,
    th {
        padding: 3px 1px;
    }
    footer {
        padding-block: 6px 15px;
    }
}
@media (max-height: 510px) and (min-width: 600px) {
    .result {
        width: min(720px, 94vw);
    }
    .summary {
        display: grid;
        grid-template-columns: 30% 1fr;
        grid-template-rows: auto 1fr;
        gap: 0 12px;
    }
    .stars,
    h2 {
        grid-column: 1;
    }
    .stars {
        align-self: end;
    }
    .rewards {
        grid-column: 2;
        grid-row: 1;
    }
    details {
        grid-column: 2;
        grid-row: 2;
    }
    details[open] {
        grid-row: 1/3;
    }
    .confetti {
        width: 30%;
    }
}
</style>
