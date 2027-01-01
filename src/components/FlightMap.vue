<template>
    <section id="levels-section" :aria-label="$t('menu.levels')">
        <div class="map-header">
            <h2><i class="bi-map-fill" /> {{ $t('menu.levels') }}</h2>
            <div class="family">
                <strong
                    >{{
                        $t(store.rescued.length === rescues.length ? 'story.all' : 'story.count')
                    }}
                    · {{ store.rescued.length }}/{{ rescues.length }}</strong
                >
                <button
                    v-for="rescue in rescues"
                    :key="rescue.level"
                    :aria-label="rescueLabel(rescue)"
                    :title="rescueLabel(rescue)"
                    :aria-pressed="selected === rescue.level"
                    @click="locate(rescue.level)"
                >
                    <ChickBubble :rescue="rescue" :free="store.levels[rescue.level]?.completed" />
                </button>
            </div>
            <div class="chapter-nav">
                <button :disabled="page === 0" @click="page--" :aria-label="$t('menu.previous')">
                    <i class="bi-chevron-left" />
                </button>
                <select v-model="page" :aria-label="$t('menu.chapter')">
                    <option v-for="(chapter, i) of chapters" :key="chapter.title" :value="i">
                        {{ i + 1 }} · {{ $t(chapter.title) }}
                    </option>
                </select>
                <button
                    :disabled="page === chapters.length - 1"
                    @click="page++"
                    :aria-label="$t('menu.next')"
                >
                    <i class="bi-chevron-right" />
                </button>
            </div>
        </div>
        <div class="land" :key="page" :style="{ '--tint': chapter.tint }">
            <svg class="hills" viewBox="0 0 1080 236" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                    <g id="tree">
                        <path d="M0 0V-24" stroke="#396758" stroke-width="6" />
                        <path d="M-17-12L-7-32H-13L0-56L13-32H7L17-12Z" fill="#189174" />
                        <path d="M0-56L13-32H7L17-12H0" fill="#147669" />
                    </g>
                    <g id="flower" fill="#fff">
                        <circle r="6" />
                        <circle fill="#ffb632" r="2.6" />
                    </g>
                    <g
                        id="blades"
                        fill="none"
                        stroke="#68b775"
                        stroke-linecap="round"
                        stroke-width="4"
                    >
                        <path d="M0 0l-3-6M6 0l3-7" />
                    </g>
                </defs>
                <path
                    d="M0 76Q117-48 267 70Q426-48 507 48Q612-12 705 72Q760 27 887 49Q1009-53 1080 55V236H0Z"
                    fill="#8ad6be"
                />
                <path
                    d="M0 64Q133 6 277 87Q457 9 530 46Q646 103 784 45Q952-35 1080 92V236H0Z"
                    fill="#9ae09c"
                />
                <path
                    d="M0 80Q125 31 302 89T550 76Q754 29 883 87Q1021 117 1080 70V236H0Z"
                    fill="#c6ef98"
                />
                <path
                    d="M0 195Q112 128 278 191T541 182Q640 151 816 194Q997 221 1080 138V236H0Z"
                    fill="#a8e487"
                />
                <path
                    d="M0 225Q128 173 249 236M711 236Q820 186 924 214T1080 198V236Z"
                    fill="#8bd077"
                />
                <use
                    v-for="(p, i) in trees"
                    :key="i"
                    href="#tree"
                    :transform="'translate(' + p[0] + ' ' + p[1] + ') scale(' + p[2] + ')'"
                />
                <use
                    v-for="i in 17"
                    :key="'g' + i"
                    :href="i % 3 ? '#blades' : '#flower'"
                    :x="((i * 233) % 1020) + 18"
                    :y="((i * 43) % 162) + 62"
                />
            </svg>
            <svg class="route" viewBox="0 0 1080 236" preserveAspectRatio="none" aria-hidden="true">
                <template v-for="path in links" :key="path.d">
                    <path :d="path.d" stroke="#d3bc7d" stroke-width="25" />
                    <path :d="path.d" stroke="#fff1bc" stroke-width="21" />
                    <path
                        :d="path.d"
                        :stroke="path.done ? '#3ca977' : '#d7b574'"
                        stroke-width="5"
                        stroke-dasharray="3 12"
                    />
                </template>
            </svg>
            <button
                v-for="pin in pins"
                :key="pin.id"
                class="pin"
                :class="{ done: pin.done, locked: !pin.open, here: pin.id === next }"
                :style="{ left: pin.x / 10.8 + '%', top: pin.y / 2.36 + '%' }"
                :aria-label="pin.id + ' ' + $t(`levels.${pin.id}.displayName`)"
                :aria-pressed="selected === pin.id"
                @click="choose(pin.id, pin.open)"
            >
                <ChickBubble v-if="pin.rescue && !pin.done" :rescue="pin.rescue" class="captive" />
                <span class="coin"
                    ><i v-if="!pin.open" class="bi-lock-fill" /><template v-else>{{
                        Number(pin.id)
                    }}</template></span
                >
                <span v-if="pin.done" class="medals"
                    ><i
                        v-for="n in 3"
                        :key="n"
                        :class="
                            n <= (store.records[pin.id]?.stars || 1) ? 'bi-star-fill' : 'bi-star'
                        "
                /></span>
                <span v-else-if="pin.open" class="beacon"><i class="bi-caret-down-fill" /></span>
                <span v-if="!pin.open" class="number">{{ pin.id }}</span>
            </button>
        </div>
        <div class="caption" aria-live="polite">
            <div>
                <b>{{ selected }} · {{ $t(`levels.${selected}.displayName`) }}</b>
                <div v-if="selectedChick" class="location">
                    <i class="bi-heart-fill" /> {{ rescueLabel(selectedChick) }}
                </div>
                <div v-if="canPlay">{{ $t(`levels.${selected}.description`) }}</div>
                <div v-else>{{ $t('menu.requires') }} {{ prerequisites.join(' / ') }}</div>
            </div>
            <div v-if="rewards.length" class="rewards">
                <i class="bi-gift-fill" /> {{ rewards.join(' · ') }}
            </div>
            <button v-if="canPlay" class="launch" @click="start(selected)">
                <i class="bi-play-fill" /> {{ $t('menu.start') }}
            </button>
        </div>
        <div class="pages">
            <button
                v-for="(group, i) in chapters"
                :key="i"
                :aria-label="$t(group.title)"
                :aria-pressed="page === i"
                @click="page = i"
            ></button>
        </div>
    </section>
</template>
<script setup lang="ts">
import ChickBubble from './ChickBubble.vue'
import { chapters, rescues, rescueAt, type Rescue } from '../progression'
import { ref, computed, watch, getCurrentInstance } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from '../store'
const props = defineProps<{ next: string }>()
const store = useStore()
const app = getCurrentInstance()!.proxy!
const router = useRouter()
const trees = [
    [22, 182, 1.3],
    [53, 190, 0.85],
    [193, 72, 0.72],
    [320, 224, 1.1],
    [349, 229, 0.75],
    [508, 80, 0.92],
    [708, 222, 0.7],
    [734, 222, 1.1],
    [922, 61, 0.64],
    [1020, 212, 0.98],
    [1056, 206, 1.6],
]
const page = ref(
    Math.max(
        0,
        chapters.findIndex((c) => c.levels.includes(props.next)),
    ),
)
const chapter = computed(() => chapters[page.value]!)
const selected = ref(props.next)
const selectedChick = computed(() => rescueAt(selected.value))
function rescueLabel(rescue: Rescue) {
    return app.$tr(store.levels[rescue.level]?.completed ? 'story.safe' : 'story.find', {
        name: app.$t(`menu.${rescue.chick}`),
        level: rescue.level,
    })
}
function locate(id: string) {
    page.value = chapters.findIndex((c) => c.levels.includes(id))
    selected.value = id
}
const pins = computed(() =>
    chapter.value.levels.map((id, i, levels) => {
        const done = !!store.levels[id]?.completed
        const open = done || store.availableLevels.some((l) => l.name === id)
        const gap = Math.min(172, 860 / (levels.length - 1))
        return {
            id,
            rescue: rescueAt(id),
            done,
            open,
            x: 540 + gap * (i - (levels.length - 1) / 2),
            y: [141, 82, 136, 79, 140, 83][i]!,
        }
    }),
)
const links = computed(() =>
    pins.value.flatMap((p) =>
        (store.levels[p.id]?.unlocksLevels ?? []).flatMap((id) => {
            const to = pins.value.find((pin) => pin.id === id)
            if (!to) return []
            const mid = (p.x + to.x) / 2
            return [
                {
                    done: p.done,
                    d:
                        'M' +
                        p.x +
                        ' ' +
                        p.y +
                        'C' +
                        mid +
                        ' ' +
                        p.y +
                        ' ' +
                        mid +
                        ' ' +
                        to.y +
                        ' ' +
                        to.x +
                        ' ' +
                        to.y,
                },
            ]
        }),
    ),
)
const canPlay = computed(() => pins.value.find((p) => p.id === selected.value)?.open)
const prerequisites = computed(() =>
    Object.values(store.levels)
        .filter((l) => l.unlocksLevels?.includes(selected.value))
        .map((l) => l.name),
)
const rewards = computed(() => store.levels[selected.value]?.unlocksInstructions ?? [])
function start(id: string) {
    router.push('/level/' + id)
}
function choose(id: string, open: boolean) {
    selected.value = id
    if (open) start(id)
}
watch(
    page,
    () => {
        selected.value = (pins.value.find((p) => p.open && !p.done) ?? pins.value[0]!).id
    },
    { flush: 'sync' },
)
</script>
<style scoped>
#levels-section {
    margin: 0 auto;
    width: min(1080px, 100%);
    position: relative;
}
.family {
    display: flex;
    align-items: center;
    gap: 2px;
    color: #315376;
    font: 550 16px var(--display);
}
.family strong {
    margin-right: 8px;
}
.family button {
    display: grid;
    place-items: center;
    background: none;
    padding: 1px;
    min-height: 44px;
}
.family button:hover,
.family button[aria-pressed='true'] {
    transform: translateY(-4px);
}
.pin .captive {
    position: absolute;
    width: 55%;
    top: -15%;
    left: -18%;
    z-index: 1;
    animation: bob 1.4s ease-in-out infinite alternate;
}
.location {
    color: #6639a1;
    font-weight: 800;
}
.location i {
    color: #e84062;
}
@media (max-width: 930px) {
    .family {
        order: 1;
        width: 100%;
        justify-content: center;
    }
}
@media (max-width: 440px) {
    .family {
        font-size: 14px;
        gap: 0;
    }
    .family .chick {
        width: clamp(31px, 9vw, 40px);
    }
}
.map-header,
.caption,
.chapter-nav,
.pages,
.rewards,
.launch {
    display: flex;
    align-items: center;
    gap: 12px;
}
.map-header {
    justify-content: space-between;
    margin-bottom: 20px;
    flex-wrap: wrap;
}
h2 {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 0;
    font-size: clamp(24px, 3vw, 34px);
    padding: 0;
}
h2 i {
    font-size: 0.77em;
    color: #2988bf;
}
.chapter-nav button,
.launch,
.chapter-nav select {
    background: white;
    border: 2px solid #d5e8f4;
    border-radius: 14px;
    box-shadow: 0 3px #d5e8f4;
    padding: 9px 13px;
    color: var(--heading-color);
    font: 600 17px var(--display);
    cursor: pointer;
}
.chapter-nav button:enabled:hover,
.launch:hover {
    background: #dff5ff;
}
.chapter-nav select {
    appearance: none;
    text-align: center;
    padding-inline: 16px;
}
.land {
    position: relative;
    height: clamp(185px, 21vw, 236px);
    border-radius: 34px;
    background: #c6efff;
    box-shadow: 0 6px #bfdeea;
    isolation: isolate;
    animation: arrive 0.3s ease-out;
}
.hills,
.route {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border-radius: inherit;
}
.hills {
    filter: hue-rotate(var(--tint));
}
.route {
    fill: none;
    stroke-linecap: round;
}
.pin {
    position: absolute;
    translate: -50% -50%;
    width: clamp(49px, 6.65vw, 76px);
    aspect-ratio: 1;
    padding: 0;
    border-radius: 50%;
    background: none;
    display: grid;
    place-items: center;
}
.coin {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: #ff7549;
    color: white;
    font: 650 clamp(15px, 2.1vw, 25px) var(--display);
    border: 4px solid white;
    box-shadow:
        0 6px #c84a33,
        0 11px 0 #1b634231,
        inset 0 5px #ffffff42;
    transition: scale 0.18s;
}
.pin:hover .coin,
.pin[aria-pressed='true']:not(.here) .coin {
    scale: 1.13;
}
.locked .coin {
    background: #f4ffef;
    box-shadow:
        0 5px #83b897,
        0 9px #1b634222,
        inset 0 -4px #d9eeda;
    color: #649289;
    font-size: 1.2rem;
}
.locked {
    width: clamp(44px, 5.1vw, 57px);
}
.done .coin {
    background: #159f85;
    box-shadow:
        0 5px #117468,
        0 9px #1b634222,
        inset 0 4px #ffffff38;
}
.number,
.medals,
.beacon {
    position: absolute;
    top: calc(100% + 10px);
    font: 600 14px var(--display);
    color: #163d50;
}
.medals {
    display: flex;
    gap: 2px;
    font-size: 18px;
    color: #ffcf32;
    -webkit-text-stroke: 1px #94511d;
    top: 83%;
    filter: drop-shadow(0 2px 0 white);
}
.medals i:nth-child(2) {
    translate: 0 4px;
}
.beacon {
    color: #ff6444;
    font-size: 30px;
    top: -39px;
    filter: drop-shadow(0 3px white);
    animation: bob 1s ease-in-out infinite alternate;
}
.caption {
    padding: 21px 9px 0;
    line-height: 1.45;
    color: var(--text-light);
    font-weight: 600;
}
.caption b {
    font: 600 20px var(--display);
    color: var(--heading-color);
}
.caption > div:first-child {
    flex: 1;
}
.rewards {
    font: bold 14px var(--font-mono);
    color: var(--primary-color);
}
.launch {
    display: flex;
    gap: 5px;
}
.pages {
    justify-content: center;
    gap: 4px;
}
.pages button {
    background: transparent;
    padding: 10px 4px;
}
.pages button:before {
    content: '';
    display: block;
    width: 10px;
    height: 10px;
    border-radius: 50px;
    background: #bfd9e9;
}
.pages [aria-pressed='true']:before {
    width: 28px;
    background: #307bd4;
}
@keyframes arrive {
    from {
        transform: translateY(6px);
        opacity: 0.65;
    }
}
@keyframes bob {
    to {
        translate: 0 -7px;
    }
}
@media (max-width: 620px) {
    .land {
        height: 172px;
        border-radius: 22px;
    }
    .map-header {
        gap: 12px;
        margin-bottom: 14px;
    }
    .map-header h2 {
        font-size: 21px;
        gap: 6px;
    }
    .chapter-nav {
        gap: 5px;
    }
    .chapter-nav select,
    .chapter-nav button {
        padding: 8px;
        font-size: 14px;
    }
    .chapter-nav select {
        max-width: 132px;
    }
    .number {
        font-size: 11px;
    }
    .locked .coin {
        font-size: 0.9rem;
    }
    .coin {
        border-width: 3px;
    }
    .caption {
        font-size: 14px;
        align-items: start;
        gap: 8px;
        padding: 20px 2px 4px;
    }
    .caption b {
        font-size: 17px;
    }
    .rewards {
        display: none;
    }
    .medals {
        font-size: 14px;
    }
    .launch {
        padding: 8px;
    }
}
</style>
