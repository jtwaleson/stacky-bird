<template>
    <FlightLesson
        v-if="guide.length"
        v-model="showLesson"
        :pages="guide"
        :introduction="name === '0001' && !store.completedLevels.length"
        :captive="captive"
    />
    <ConfirmDialog
        v-if="!wikiMode"
        v-model="confirmClear"
        :title="$t('board.clearTitle')"
        :message="$t('board.resetConfirm')"
        :action="$t('board.clear')"
        @accept="clear"
    />
    <vue-final-modal
        v-model="showLevelCompletedModal"
        class="modal-container"
        content-class="modal-content"
        :click-to-close="false"
        :esc-to-close="false"
    >
        <FlightResult
            v-if="showLevelCompletedModal && name"
            :id="name"
            :inventory="runInventory"
            :run="runStats"
            :stars="earnedStars"
            :goals="goals"
            :before-stars="beforeStars"
            :record="record"
            :saved="savedChick"
            :escaped="!!creeps.length"
            :next="nextLevel"
            @retry="retry"
            @map="openMap"
            @next="handleLevelCompletedNavigation"
        />
    </vue-final-modal>

    <vue-final-modal
        v-model="showBlockSelectionModal"
        class="modal-container"
        content-class="modal-content"
        @opened="picker?.focusSearch()"
        @update:model-value="!$event && closeBlockSelectionModal()"
    >
        <BlockPicker
            v-if="showBlockSelectionModal"
            ref="picker"
            @choose="selectBlock"
            @cancel="closeBlockSelectionModal"
        />
    </vue-final-modal>

    <div :inert="showLesson" class="game-layout" :class="{ 'wiki-mode': wikiMode }">
        <SkyScene v-if="!wikiMode" />
        <header v-if="!wikiMode" class="game-header">
            <button class="home-button" @click="$router.push('/')" :aria-label="$t('menu.levels')">
                <i class="bi-chevron-left" /> <span>{{ $t('menu.levels') }}</span>
            </button>
            <div v-if="name" class="mission">
                <h1>
                    <span>{{ name }}</span> {{ $t(`levels.${name}.displayName`) }}
                </h1>
                <p v-if="ghostLine" class="banter">
                    <GhostLine :line="ghostLine" />
                    <span v-if="failure" class="caught">{{ failure.message }}</span>
                </p>
                <p v-else-if="failure" class="collision" role="status">{{ failure.message }}</p>
                <p v-else>{{ $t(`levels.${name}.description`) }}</p>
            </div>
            <h1 v-else>{{ $t('board.title') }}</h1>
            <div class="options">
                <button
                    v-if="name && lessons[name]"
                    class="guide"
                    :title="$t('board.guide')"
                    :aria-label="$t('board.guide')"
                    @click="openGuide"
                >
                    <i class="bi-book-half" /> <span>{{ $t('board.guide') }}</span>
                </button>
                <button
                    class="hint"
                    v-if="hint"
                    :aria-label="$t('board.showHint')"
                    :title="$t('board.showHint')"
                    :aria-pressed="showHintPanel"
                    @click="showHint"
                >
                    <i class="bi-lightbulb-fill" />
                </button>
                <button
                    :aria-label="$t('board.sound')"
                    :aria-pressed="!sounds.muted.value"
                    @click="sounds.toggleSound"
                >
                    <i :class="sounds.muted.value ? 'bi-volume-mute-fill' : 'bi-volume-up-fill'" />
                </button>
            </div>
        </header>
        <Teleport to="body">
            <Instruction
                v-if="preview && store.availableInstructionsMap[preview.code]"
                v-bind="store.availableInstructionsMap[preview.code]"
                class="drag-preview"
                aria-hidden="true"
                unlocked
                :style="{
                    width: preview.size + 'px',
                    left: preview.x + 'px',
                    top: preview.y + 'px',
                }"
            />
        </Teleport>
        <main
            class="game-main"
            :inert="showLevelCompletedModal || confirmClear"
            v-on="dragListeners"
            @click.capture="beforeClick"
        >
            <TransferTrail ref="transfers" />
            <aside class="tools" v-if="!wikiMode">
                <template v-if="store.availableInstructions.length">
                    <div class="tool-header">
                        <h3><i class="bi-grid-fill" /> {{ $t('board.blocks') }}</h3>
                        <button
                            :disabled="birdIsLoaded || stepping || !userPlacedTiles.length"
                            @click="confirmClear = true"
                            :aria-label="$t('board.clear')"
                            :title="$t('board.clear')"
                        >
                            <i class="bi-trash" />
                        </button>
                    </div>
                    <div class="palette" :aria-label="$t('board.blocks')">
                        <button
                            v-for="op in store.availableInstructions"
                            :key="op.name"
                            :disabled="birdIsLoaded || stepping"
                            :aria-pressed="brush === op.name"
                            :aria-label="op.name"
                            @click="chooseBrush(op.name)"
                        >
                            <Instruction
                                v-bind="op"
                                unlocked
                                :draggable="!birdIsLoaded && !stepping"
                                @pointerdown="
                                    !birdIsLoaded && !stepping && startDrag($event, op.name)
                                "
                            />
                        </button>
                        <button
                            class="eraser"
                            :aria-label="$t('board.erase')"
                            :title="$t('board.erase')"
                            :aria-pressed="brush === 'erase'"
                            @click="chooseBrush('erase')"
                            :disabled="birdIsLoaded || stepping"
                        >
                            <i class="bi-eraser-fill" />
                        </button>
                    </div>
                    <p class="tool-hint">
                        {{
                            brush === 'erase'
                                ? $t('board.erase')
                                : brush
                                  ? $t(`instructions.${brush}`)
                                  : $t('board.dragHint')
                        }}
                    </p>
                </template>
                <div v-else class="welcome">
                    <img :src="plumage.src" alt="" /><b>{{ $t('board.firstFlight') }}</b>
                    <p>{{ $t('levels.0001.hint') }}</p>
                </div>
                <button v-if="devMode" class="dev" @click="toggleLevelCompleteDevMode">
                    {{ completed ? 'Uncomplete [dev]' : 'Complete [dev]' }}
                </button>
            </aside>

            <aside class="instruments" v-if="!wikiMode || showValidationPanel">
                <div class="validation-panel" v-if="showValidationPanel">
                    <div class="test-cases-header" v-if="!wikiMode">
                        <span class="label">
                            <T textKey="board.testCases" />
                        </span>
                        <ul class="test-case-tabs">
                            <li
                                @click="selectTest(testCase)"
                                v-for="(testCase, idx) in validation"
                                :key="idx"
                                :class="{
                                    selected: toRaw(testCase) === toRaw(selectedTestCase),
                                    completed: idx in completedTestCases,
                                }"
                            >
                                <i v-if="idx in completedTestCases" class="bi-check-lg" />{{
                                    idx + 1
                                }}
                            </li>
                        </ul>
                    </div>

                    <div class="test-case-details" v-if="selectedTestCase">
                        <div class="io-group">
                            <span class="label"> <T textKey="board.input" />: </span>
                            <div class="stack-view">
                                <template v-if="birdIsLoaded && originalInput.length > 0">
                                    <span
                                        v-for="(val, idx) in originalInput"
                                        :key="'in-orig' + idx"
                                        class="stack-item"
                                        :class="{
                                            consumed: idx < originalInput.length - input.length,
                                            'next-item':
                                                idx === originalInput.length - input.length,
                                        }"
                                        >{{ val }}</span
                                    >
                                </template>
                                <template v-else>
                                    <span
                                        v-for="(val, idx) in selectedTestCase.input"
                                        :key="'in-s' + idx"
                                        class="stack-item"
                                        >{{ val }}</span
                                    >
                                </template>
                            </div>
                        </div>
                        <div class="io-group" v-if="!wikiMode">
                            <span class="label"> <T textKey="board.expected" />: </span>
                            <div class="stack-view">
                                <span
                                    v-for="(val, idx) in selectedTestCase.finalStack"
                                    :key="'out' + idx"
                                    class="stack-item"
                                    >{{ val }}</span
                                >
                            </div>
                        </div>
                    </div>
                </div>

                <div v-if="!wikiMode" class="debug-tools">
                    <button
                        :disabled="stepping || !frames.length"
                        @click="rewind()"
                        :title="$t('board.rewind')"
                    >
                        <i class="bi-skip-start-fill" /> {{ $t('board.rewind') }}
                    </button>
                    <button :aria-pressed="marking" @click="marking = !marking">
                        <i class="bi-record-circle" /> {{ $t('board.breakpoint') }}
                        <b v-if="breakpoints.size">{{ breakpoints.size }}</b>
                    </button>
                    <button :aria-expanded="historyOpen" @click="historyOpen = !historyOpen">
                        <i class="bi-clock-history" /> {{ $t('board.history') }} ·
                        {{ failure ? (frames.at(-1)?.cycle ?? 0) + 1 : cyclesCount }}
                    </button>
                    <button
                        v-if="breakpoints.size"
                        @click="clearPoints"
                        :title="$t('board.removePoints')"
                        :aria-label="$t('board.removePoints')"
                    >
                        <i class="bi-x-circle" />
                    </button>
                </div>
                <div class="debug-note" role="status" v-if="marking || pausedAt">
                    {{ marking ? $t('board.markHelp') : $t('board.pausedAt') + ' ' + pausedAt }}
                </div>
                <div v-if="historyOpen" class="flight-log">
                    <small>{{ $t('board.logHelp') }}</small>
                    <button
                        v-for="(frame, i) in frames.slice().reverse()"
                        :key="frame.cycle"
                        :disabled="stepping"
                        @click="rewind(frames.length - i - 1)"
                    >
                        <b>#{{ frame.cycle + 1 }}</b>
                        <span v-for="(bird, j) in frame.birds" :key="j"
                            >{{ frame.actions[j] }} ({{ frame.positions[j] }}) · [{{
                                bird.stack.slice().reverse().join(', ')
                            }}]</span
                        >
                    </button>
                </div>
                <div v-if="!wikiMode && birds.some((b) => b.stack.length)" class="live-stacks">
                    <div v-for="bird of birds" :key="bird.id">
                        <img v-if="starts.length > 1" :src="forStart(bird.startIndex).src" alt="" />
                        <b
                            >{{ $t('board.stack') }}
                            {{ starts.length > 1 ? bird.startIndex + 1 : '' }}</b
                        >
                        <span
                            v-for="(v, j) in bird.stack.slice().reverse()"
                            :key="bird.stack.length - j + ':' + v"
                            >{{ v }}</span
                        >
                    </div>
                </div>
                <div v-if="!wikiMode && name && goals.length" class="targets">
                    <b><i class="bi-bullseye" /> {{ $t('board.ourBest') }}</b>
                    <span v-for="(goal, i) of goals" :key="i"
                        >{{ $t('board.blocksUsed') }} {{ goal.blocksUsed }} ·
                        {{ $t('board.cycles') }} {{ goal.cycles }}</span
                    >
                </div>
            </aside>
            <section class="stage">
                <div v-if="showHintPanel && name && hint" class="hint-panel">
                    <i class="bi-lightbulb-fill" /> {{ $t(`levels.${name}.hint`) }}
                </div>
                <div class="board-container">
                    <div
                        ref="boardElement"
                        class="board"
                        :class="{ running: birdIsLoaded }"
                        :style="boardStyle"
                        tabindex="-1"
                    >
                        <template v-if="!wikiMode">
                            <template v-for="x in cols" :key="x">
                                <div
                                    v-for="y in rows"
                                    :key="y"
                                    class="trace"
                                    :class="{
                                        marking,
                                        visited: trail.get(address(x, y)) === 1,
                                        occupied: allTiles.some(
                                            (tile) => tile.x === x && tile.y === y,
                                        ),
                                        point: breakpoints.has(address(x, y)),
                                    }"
                                    :style="{ gridColumn: x, gridRow: y }"
                                    @click.stop="togglePoint(x, y)"
                                >
                                    <span
                                        v-if="(trail.get(address(x, y)) ?? 0) > 1"
                                        class="visits"
                                        :key="trail.get(address(x, y))"
                                        :aria-label="
                                            $tr('board.visits', {
                                                count: trail.get(address(x, y))!,
                                            })
                                        "
                                        >{{ trail.get(address(x, y)) }}</span
                                    >
                                    <svg
                                        v-if="failure?.cell === address(x, y)"
                                        class="impact"
                                        :class="failure.side"
                                        viewBox="0 0 42 42"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M22 2 26 13 38 8 32 19 41 25 29 26 30 39 21 31 12 40 13 28 1 27 11 19 4 9 17 13Z"
                                            fill="#ffb629"
                                            stroke="#b53a19"
                                            stroke-width="2.6"
                                            stroke-linejoin="round"
                                        />
                                        <path
                                            d="M21 13 24 20 30 22 23 25 20 31 17 24 12 21 18 19Z"
                                            fill="white"
                                        />
                                    </svg>
                                </div>
                            </template>
                        </template>
                        <template v-for="col in cols" :key="col">
                            <div
                                v-for="row in rows"
                                :aria-label="address(col, row)"
                                :key="row"
                                class="field"
                                :class="{
                                    highlighted:
                                        !preview &&
                                        highlightedSquareX === col &&
                                        highlightedSquareY === row,
                                    droppable:
                                        preview?.target?.x === col && preview.target.y === row,
                                }"
                                :style="{ 'grid-column': col, 'grid-row': row }"
                                :data-cell="address(col, row)"
                                @click="handleFieldClick(col, row, $event)"
                                @mouseenter="handleMouseEnter(col, row)"
                                @mouseleave="handleMouseLeave"
                            ></div>
                        </template>
                        <ChickBubble
                            v-if="captive && rescueFlag"
                            :rescue="captive"
                            class="flag-chick"
                            :style="{ gridColumn: rescueFlag.x, gridRow: rescueFlag.y }"
                        />
                        <template v-if="birdIsLoaded">
                            <div
                                v-for="bird in birds"
                                :key="bird.id"
                                class="field thebird"
                                :data-bird="bird.id"
                                :class="bird.birdClasses"
                                :style="birdStyle(bird)"
                            >
                                <i class="stack-entry" aria-hidden="true" />
                                <transition-group name="stackies" class="stack" tag="ul">
                                    <li
                                        v-for="(item, index) in bird.stack.slice(-3).reverse()"
                                        :key="bird.stack.length - index + ':' + item"
                                        class="field-style-F"
                                    >
                                        {{ item }}
                                    </li>
                                </transition-group>
                                <div class="flyer">
                                    <img
                                        :src="forStart(bird.startIndex).src"
                                        alt=""
                                        :class="{ flap: bird.flappingImage }"
                                    />
                                </div>
                            </div>
                        </template>
                        <div
                            v-for="(creep, index) in loadedCreeps"
                            :key="index"
                            class="field creep"
                            :class="creep.direction"
                            :style="birdStyle(creep)"
                        >
                            <img src="/ghost.svg" alt="" />
                            <i
                                v-if="!creep.hasMoved"
                                class="heading"
                                :class="'bi-arrow-' + creep.direction"
                                aria-hidden="true"
                            />
                        </div>
                        <template v-for="(levelTile, index) in allTiles" :key="index">
                            <Instruction
                                v-if="levelTile.symbol && levelTile.name && levelTile.description"
                                :activation="activations[address(levelTile.x, levelTile.y)]"
                                :start-index="
                                    levelTile.name === 'STRT'
                                        ? starts.indexOf(levelTile)
                                        : undefined
                                "
                                :symbol="levelTile.symbol as string"
                                :name="levelTile.name as string"
                                :description="levelTile.description as string"
                                :x="levelTile.x"
                                :y="levelTile.y"
                                :state="
                                    ['DOOR', 'SWCH', 'CALL'].includes(levelTile.name)
                                        ? null
                                        : levelTile.state
                                "
                                :instructionClass="(levelTile.instructionClass as string) || 'A'"
                                :outgoingDirections="
                                    (levelTile.outgoingDirections as Direction[]) || undefined
                                "
                                unlocked
                                :fixed="!levelTile.userPlaced"
                                :userPlaced="!birdIsLoaded && levelTile.userPlaced"
                                :draggable="!birdIsLoaded && !stepping && levelTile.userPlaced"
                                @pointerdown="
                                    !birdIsLoaded &&
                                    !stepping &&
                                    levelTile.userPlaced &&
                                    startDrag($event, levelTile.name, {
                                        x: levelTile.x,
                                        y: levelTile.y,
                                    })
                                "
                                :class="{
                                    moving:
                                        preview?.origin?.x === levelTile.x &&
                                        preview.origin.y === levelTile.y,
                                }"
                                @click="editPlaced(levelTile)"
                                @contextmenu.prevent="deletePlacedInstruction(levelTile)"
                                :highlighted="
                                    (levelTile.userPlaced || highlightSource === 'keyboard') &&
                                    highlightedSquareX === levelTile.x &&
                                    highlightedSquareY === levelTile.y
                                "
                            />
                        </template>
                    </div>
                </div>
                <div v-if="!wikiMode" class="playback-controls">
                    <button
                        @click="resetButton"
                        :disabled="!birdIsLoaded && !failure"
                        :aria-label="$t('board.stop')"
                        :title="$t('board.stop')"
                    >
                        <i class="bi-stop-fill" />
                    </button>
                    <button
                        :class="{ action: !canPlay }"
                        @click="stepButton"
                        :disabled="playing"
                        :aria-label="$t('board.step')"
                        :title="$t('board.step')"
                    >
                        <i class="bi-skip-end-fill" /><span>{{
                            pendingSteps || $t('board.step')
                        }}</span>
                    </button>
                    <button
                        class="action"
                        v-if="canPlay"
                        @click="playButton"
                        :aria-label="
                            playing && activeMode === 'regular'
                                ? $t('board.pause')
                                : $t('board.playSpeed')
                        "
                    >
                        <i
                            :class="
                                playing && activeMode === 'regular'
                                    ? 'bi-pause-fill'
                                    : 'bi-play-fill'
                            "
                        />
                        {{
                            playing && activeMode === 'regular'
                                ? $t('board.pause')
                                : $t('board.playSpeed')
                        }}
                    </button>
                    <button
                        v-if="fastButtonUnlocked"
                        @click="fastButton"
                        :aria-pressed="activeMode === 'fast'"
                        :aria-label="$t('board.fastSpeed')"
                        :title="$t('board.fastSpeed')"
                    >
                        <i
                            :class="
                                activeMode === 'fast' ? 'bi-pause-fill' : 'bi-fast-forward-fill'
                            "
                        />
                    </button>
                    <button
                        v-if="ultraFastButtonUnlocked"
                        @click="ultraFastButton"
                        :aria-pressed="activeMode === 'lightning'"
                        :aria-label="$t('board.turboSpeed')"
                        :title="$t('board.turboSpeed')"
                    >
                        <i
                            :class="
                                activeMode === 'lightning' ? 'bi-pause-fill' : 'bi-lightning-fill'
                            "
                        />
                    </button>
                </div>
            </section>
        </main>
    </div>
</template>

<script setup lang="ts">
import { useTileDrag } from '../useTileDrag'
import { usePlumage } from '../plumage'
import { ref, nextTick, computed, onMounted, onBeforeUnmount, getCurrentInstance, watch } from 'vue'
import { improves, targetsFor, starsFor, type Target } from '../scoring'
import { sleep, oppositeDirection } from '../util'
import { useStore, type LevelStats } from '../store'
import { shallowRef, toRaw } from 'vue'
import { useRouter } from 'vue-router'
import Instruction from './Instruction.vue'
import SkyScene from './SkyScene.vue'
import ConfirmDialog from './ConfirmDialog.vue'
import BlockPicker from './BlockPicker.vue'
import ChickBubble from './ChickBubble.vue'
import GhostLine from './GhostLine.vue'
import { rescueAt, type Rescue } from '../progression'
import { guideFor, lessons } from '../lessons'
import FlightLesson from './FlightLesson.vue'
import FlightResult from './FlightResult.vue'
import TransferTrail from './TransferTrail.vue'
import type { Transfer } from '../instructions'
import cloneDeep from 'lodash/cloneDeep'
import { VueFinalModal } from 'vue-final-modal'
import * as sounds from '../sounds'

const { current: plumage, forStart } = usePlumage()

defineOptions({
    name: 'GameBoard',
})

const router = useRouter()
const instance = getCurrentInstance()

type Direction = 'up' | 'down' | 'left' | 'right'

interface Bird {
    id: number
    startIndex: number
    x: number | null
    y: number | null
    flappingImage: boolean
    direction: Direction
    stack: number[]
    birdClasses: string[]
}

interface Tile {
    x: number
    y: number
    name: string
    userPlaced?: boolean
    state?: number | null
    execute?: (bird: Bird, board: unknown, tile: Tile) => Promise<string | void>
    [key: string]: unknown
}

interface Creep {
    hasMoved?: boolean
    x: number
    y: number
    direction: Direction
}

interface TestCase {
    input: number[]
    finalStack: number[]
}

function getXYDiff(direction: Direction): [number, number] {
    let xDiff = 0
    let yDiff = 0
    if (direction === 'up') {
        yDiff = -1
    } else if (direction === 'down') {
        yDiff = 1
    } else if (direction === 'left') {
        xDiff = -1
    } else if (direction === 'right') {
        xDiff = 1
    } else {
        throw new Error(`invalid direction ${direction}`)
    }
    return [xDiff, yDiff]
}

const props = withDefaults(
    defineProps<{
        cols?: number
        rows?: number
        levelTiles?: Tile[]
        unlocksLevels?: string[]
        unlocksInstructions?: string[]
        unlocksSpeed?: 'play' | 'fast' | 'turbo'
        description?: string
        displayName?: string
        name?: string
        unlocked?: boolean
        completed?: boolean
        hint?: string
        validation?: TestCase[]
        creeps?: Creep[]
        wikiMode?: boolean
        active?: boolean
        stats?: LevelStats
        bestStats?: LevelStats
        targets?: Target[]
    }>(),
    {
        active: true,
        cols: 7,
        rows: 7,
        creeps: () => [],
        unlocksLevels: () => [],
        unlocksInstructions: () => [],
        wikiMode: false,
    },
)

const emit = defineEmits(['finishLevel', 'birdDied'])

const store = useStore()

const savedChick = ref<Rescue>()
const captive = computed(() =>
    props.wikiMode || props.completed ? undefined : rescueAt(props.name),
)
const rescueFlag = computed(() => {
    const target = captive.value
    if (!target) return
    return props.levelTiles?.find(
        (tile) => tile.name === 'FINI' && (!('flagRow' in target) || target.flagRow === tile.y),
    )
})
const selectedTestCase = ref<TestCase | null>(null)
const speed = ref(100)
let disposed = false
const stepping = ref(false)
const pendingSteps = ref(0)
let stopping = false
let restartTimer: ReturnType<typeof setTimeout> | undefined
function restartWiki(delay: number) {
    clearTimeout(restartTimer)
    restartTimer = setTimeout(() => {
        if (!disposed && props.active && !playing.value) playButton()
    }, delay)
}
const showLevelCompletedModal = ref(false)
const showBlockSelectionModal = ref(false)
const showHintPanel = ref(false)
function boardGuide(mode: 'guide' | 'opening') {
    if (props.wikiMode || !props.name) return []
    const reward = store.levels[localStorage.getItem('pendingGuide') ?? '']
    return guideFor(props.name, store.availableSpeeds, reward?.completed ? reward : undefined, mode)
}
const guide = ref(boardGuide('opening'))
const showLesson = ref(guide.value.length > 0)
async function openGuide() {
    if (stepping.value) {
        shouldStopPlaying.value = true
        while (stepping.value) await sleep(10)
    }
    if (disposed || showLevelCompletedModal.value) return
    guide.value = boardGuide('guide')
    showLesson.value = true
}
watch(showLesson, (open) => {
    if (!open) localStorage.removeItem('pendingGuide')
})
const selectedFieldX = ref<number | null>(null)
const selectedFieldY = ref<number | null>(null)
const highlightedSquareX = ref<number | null>(null)
const highlightedSquareY = ref<number | null>(null)
const highlightSource = ref<'mouse' | 'keyboard' | null>(null)
const modalJustClosed = ref(false)
const picker = ref<InstanceType<typeof BlockPicker>>()

const playing = ref(false)
const shouldStopPlaying = ref(false)
const birds = ref<Bird[]>([])
const input = ref<number[]>([])
const originalInput = ref<number[]>([])
const flappingInterval = ref<ReturnType<typeof setInterval> | null>(null)
const userPlacedTiles = ref<Tile[]>([])
const completedTestCases = ref<Record<number, boolean>>({})
const loadedCreeps = ref<Creep[]>(cloneDeep(props.creeps))
const loadedLevelTiles = ref<Tile[]>(cloneDeep(props.levelTiles || []))
const activeMode = ref<'regular' | 'fast' | 'lightning' | null>(null)

// Performance tracking
const cyclesCount = ref(0)
const maxBirdConcurrency = ref(0)
const runInventory = ref<string[]>(Object.keys(store.availableInstructionsMap))
const goals = computed(() =>
    props.bestStats ? targetsFor(props.bestStats, props.targets ?? [], runInventory.value) : [],
)
const runStats = computed(() => ({
    cycles: cyclesCount.value,
    blocksUsed: userPlacedTiles.value.length,
    maxConcurrency: maxBirdConcurrency.value,
}))
const earnedStars = computed(() => starsFor(runStats.value, goals.value))
const beforeStars = ref(0)
const record = ref(false)

const activations = ref<Record<string, number>>({})
function activate(cell: string) {
    activations.value[cell] = cyclesCount.value
}
const breakpoints = ref(new Set<string>())
const marking = ref(false)
const pausedAt = ref('')
const failure = ref<{ cell: string; message: string; side?: Direction; caught: boolean } | null>(
    null,
)
const catches = ref(0)
const ghostLine = computed(() => {
    if (props.wikiMode || !props.creeps.length || !props.name) return
    if (failure.value) {
        if (!failure.value.caught) return
        return catches.value % 2 ? 'story.caught' : 'story.again'
    }
    if (cyclesCount.value >= 3) return `story.chase.${props.name}`
    return `story.guard.${props.name}`
})
const historyOpen = ref(false)
const address = (x: number | null, y: number | null) => x + ',' + y
const birdCell = (bird: Bird) => address(bird.x, bird.y)
function capture() {
    const positions = birds.value.map(birdCell)
    const actions = positions.map(
        (key) => allTiles.value.find((t) => address(t.x, t.y) === key)?.name || '→',
    )
    return {
        positions,
        actions,
        trail: trail.value,
        cycle: cyclesCount.value,
        peak: maxBirdConcurrency.value,
        birds: cloneDeep(toRaw(birds.value)),
        creeps: cloneDeep(toRaw(loadedCreeps.value)),
        fixed: cloneDeep(toRaw(loadedLevelTiles.value)),
        placed: cloneDeep(toRaw(userPlacedTiles.value)),
        input: [...input.value],
        test: selectedTestCase.value,
        passed: { ...completedTestCases.value },
    }
}
// A bounded, non-reactive snapshot per cycle, including all mutable instruction state.
const frames = shallowRef<ReturnType<typeof capture>[]>([])
// Count arrivals instead of ticks. WAIT, phone calls and breakpoints can
// hold a bird in place. Each frame keeps its own immutable route snapshot.
const trail = shallowRef<ReadonlyMap<string, number>>(new Map())
function recordVisit(cell: string) {
    if (props.wikiMode) return
    trail.value = new Map(trail.value).set(cell, (trail.value.get(cell) ?? 0) + 1)
}
function clearTrace() {
    trail.value = new Map()
    frames.value = []
    failure.value = null
    pausedAt.value = ''
    historyOpen.value = false
}
function rewind(index = frames.value.length - 1) {
    const frame = frames.value[index]
    if (!frame || stepping.value || showLevelCompletedModal.value) return
    activations.value = {}
    frames.value = frames.value.slice(0, index)
    failure.value = null
    pausedAt.value = ''
    trail.value = frame.trail
    cyclesCount.value = frame.cycle
    maxBirdConcurrency.value = frame.peak
    birds.value = frame.birds
    loadedCreeps.value = frame.creeps
    loadedLevelTiles.value = frame.fixed
    userPlacedTiles.value = frame.placed
    input.value = frame.input
    selectedTestCase.value = frame.test
    originalInput.value = [...(frame.test?.input ?? [])]
    completedTestCases.value = frame.passed
    updateFlappingSpeed()
}
function clearPoints() {
    breakpoints.value.clear()
    pausedAt.value = ''
    marking.value = false
}
function togglePoint(x: number, y: number) {
    const key = address(x, y)
    if (breakpoints.value.has(key)) breakpoints.value.delete(key)
    else breakpoints.value.add(key)
    if (pausedAt.value === key) pausedAt.value = ''
}
function selectTest(test: TestCase) {
    if (stepping.value || birdIsLoaded.value || toRaw(selectedTestCase.value) === toRaw(test))
        return
    reset()
    selectedTestCase.value = test
}
const travelMs = computed(() =>
    activeMode.value === 'lightning' ? 0 : playing.value ? speed.value * 0.82 : 68,
)
const jumpMs = computed(() =>
    activeMode.value === 'lightning' ? 0 : activeMode.value === 'fast' ? 155 : 480,
)
const boardStyle = computed(() => ({
    'grid-template-columns': `repeat(${props.cols}, minmax(0,1fr))`,
    'grid-template-rows': `repeat(${props.rows}, minmax(0,1fr))`,
    'aspect-ratio': `${props.cols}/${props.rows}`,
    '--ratio': props.cols / props.rows,
    '--cols': props.cols,
    '--travel': travelMs.value + 'ms',
    '--jump': jumpMs.value + 'ms',
}))
const canPlay = computed(() => props.wikiMode || store.availableSpeeds.includes('play'))
const ultraFastButtonUnlocked = computed(() => store.availableSpeeds.includes('turbo'))
const fastButtonUnlocked = computed(() => store.availableSpeeds.includes('fast'))
// Get user's saved stats from localStorage for this level
const showValidationPanel = computed(() => {
    if (!props.validation || props.validation.length === 0) return false
    if (!props.wikiMode) return true

    // In wiki mode, only show if the current test case has input
    // If selectedTestCase isn't set yet, check the first one from props
    const currentInput = selectedTestCase.value?.input || props.validation[0]?.input
    return currentInput && currentInput.length > 0
})

const birdIsLoaded = computed(() => {
    for (const bird of birds.value) {
        if (bird.x !== null && bird.y !== null) {
            return true
        }
    }
    return false
})

const allTiles = computed(() => {
    return loadedLevelTiles.value.concat(userPlacedTiles.value)
})
const starts = computed(() => allTiles.value.filter((tile) => tile.name === 'STRT'))

const isFieldEmpty = (x: number, y: number): boolean => {
    // Check if there's already a tile at this position
    for (const tile of allTiles.value) {
        if (tile.x === x && tile.y === y) {
            return false
        }
    }
    // Check if there's a bird at this position
    for (const bird of birds.value) {
        if (bird.x === x && bird.y === y) {
            return false
        }
    }
    // Check if there's a creep at this position
    for (const creep of loadedCreeps.value) {
        if (creep.x === x && creep.y === y) {
            return false
        }
    }
    return true
}

const boardElement = ref<HTMLElement | null>(null)
const transfers = ref<InstanceType<typeof TransferTrail>>()

function transfer(bird: Bird, event: Transfer) {
    const layer = transfers.value
    const board = boardElement.value
    if (!layer || !board || stopping || disposed || activeMode.value === 'lightning') return
    const duration = activeMode.value === 'fast' ? 100 : playing.value ? 380 : 540
    const sprite = board.querySelector(`[data-bird="${bird.id}"]`)
    if (!sprite) return
    const entry = sprite.querySelector('.stack-entry')
    const top = sprite.querySelector('.stack li')
    switch (event.kind) {
        case 'READ': {
            // The input has just been consumed. Vue still shows the outgoing number.
            const source = board.closest('.game-main')?.querySelector('.next-item')
            return layer.fly(source ?? sprite, entry, event.value, duration)
        }
        case 'CALL': {
            const receiver = birds.value.find((b) => b === event.receiver)
            const target = board.querySelector(`[data-bird="${receiver?.id}"] .stack-entry`)
            return layer.fly(top, target, event.value, duration)
        }
        case 'SWCH': {
            const signals = allTiles.value
                .filter((tile) => tile.name === 'DOOR')
                .map((tile) => {
                    const cell = address(tile.x, tile.y)
                    const door = board.querySelector(`[data-cell="${cell}"]`)
                    return layer.fly(sprite, door, null, duration)?.then(() => activate(cell))
                })
            return Promise.all(signals).then(() => {})
        }
        case 'deposit':
            return layer.fly(top, sprite, event.value, duration)
        case 'pickup':
            return layer.fly(sprite, entry, event.value, duration)
        case 'DUP1':
            return layer.fly(top, entry, event.value, duration)
        case 'PLUS':
        case 'MINU':
            return layer.combine(
                sprite.querySelector('.stack'),
                event.left,
                event.right,
                event.kind === 'PLUS' ? '+' : '−',
                duration,
            )
    }
}
const brush = ref('')
function chooseBrush(code?: string) {
    marking.value = false
    brush.value = code && brush.value !== code ? code : ''
}
function editPlaced(tile: Tile) {
    if (!tile.userPlaced || birdIsLoaded.value || stepping.value || props.wikiMode) return
    if (brush.value && brush.value !== 'erase' && brush.value !== tile.name) {
        const op = store.availableInstructionsMap[brush.value]
        if (!op) return
        const index = userPlacedTiles.value.indexOf(tile)
        if (index < 0) return
        userPlacedTiles.value.splice(index, 1, {
            ...op,
            x: tile.x,
            y: tile.y,
            userPlaced: true,
            state: null,
        } as Tile)
        sounds.playSoundBlockPlace()
        completedTestCases.value = {}
        saveBoardToLocalStorage()
    } else {
        deletePlacedInstruction(tile)
    }
}
function useField(x: number, y: number) {
    if (props.wikiMode || birdIsLoaded.value || stepping.value) return
    if (marking.value) {
        togglePoint(x, y)
        return
    }
    const existing = userPlacedTiles.value.find((t) => t.x === x && t.y === y)
    if (existing) {
        editPlaced(existing)
        return
    }
    if (!isFieldEmpty(x, y) || brush.value === 'erase' || !store.availableInstructions.length)
        return
    const op = store.availableInstructionsMap[brush.value]
    if (!op) {
        openBlockSelectionModal(x, y)
        return
    }
    selectedFieldX.value = x
    selectedFieldY.value = y
    selectBlock(op)
}
function handleFieldClick(x: number, y: number, event: MouseEvent) {
    event.preventDefault()
    event.stopPropagation()
    useField(x, y)
}

const openBlockSelectionModal = (x: number, y: number) => {
    selectedFieldX.value = x
    selectedFieldY.value = y
    showBlockSelectionModal.value = true
}

const handleMouseEnter = (x: number, y: number) => {
    if (props.wikiMode || birdIsLoaded.value) return
    // Ignore mouse events immediately after closing modal to prevent override
    if (modalJustClosed.value) {
        return
    }
    // Only update highlight if not currently using keyboard navigation
    // Also check if mouse is actually moving to a different square
    if (highlightSource.value !== 'keyboard') {
        // Only update if it's a different square
        if (highlightedSquareX.value !== x || highlightedSquareY.value !== y) {
            highlightedSquareX.value = x
            highlightedSquareY.value = y
            highlightSource.value = 'mouse'
        }
    }
}

const handleMouseLeave = () => {
    // Only clear highlight if it was set by mouse
    if (highlightSource.value === 'mouse') {
        highlightedSquareX.value = null
        highlightedSquareY.value = null
        highlightSource.value = null
    }
}

const moveHighlight = (direction: 'up' | 'down' | 'left' | 'right') => {
    if (birdIsLoaded.value || showBlockSelectionModal.value) {
        return
    }

    let x = highlightedSquareX.value ?? 1
    let y = highlightedSquareY.value ?? 1

    // If no highlight exists, start at 1,1
    if (highlightedSquareX.value === null || highlightedSquareY.value === null) {
        x = 1
        y = 1
    } else {
        // Move in the specified direction
        if (direction === 'up') {
            y = y > 1 ? y - 1 : props.rows || 7
        } else if (direction === 'down') {
            y = y < (props.rows || 7) ? y + 1 : 1
        } else if (direction === 'left') {
            x = x > 1 ? x - 1 : props.cols || 7
        } else if (direction === 'right') {
            x = x < (props.cols || 7) ? x + 1 : 1
        }
    }

    highlightedSquareX.value = x
    highlightedSquareY.value = y
    highlightSource.value = 'keyboard'
    boardElement.value?.focus({ preventScroll: true })
}

const handleKeyboardNavigation = (event: KeyboardEvent) => {
    // Don't handle keyboard navigation if modal is open or game is playing
    if (showBlockSelectionModal.value || birdIsLoaded.value) {
        return
    }

    // Don't handle if user is typing in an input field
    const target = event.target as HTMLElement
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return
    }

    switch (event.key) {
        case 'ArrowUp':
            event.preventDefault()
            moveHighlight('up')
            break
        case 'ArrowDown':
            event.preventDefault()
            moveHighlight('down')
            break
        case 'ArrowLeft':
            event.preventDefault()
            moveHighlight('left')
            break
        case 'ArrowRight':
            event.preventDefault()
            moveHighlight('right')
            break
        case 'Enter':
            event.preventDefault()
            if (highlightedSquareX.value !== null && highlightedSquareY.value !== null) {
                useField(highlightedSquareX.value, highlightedSquareY.value)
            }
            break
        case 'Delete':
        case 'Backspace':
            event.preventDefault()
            if (highlightedSquareX.value !== null && highlightedSquareY.value !== null) {
                // Find and delete deletable block at this position
                const deletableTile = userPlacedTiles.value.find(
                    (tile) =>
                        tile.x === highlightedSquareX.value &&
                        tile.y === highlightedSquareY.value &&
                        tile.userPlaced,
                )
                if (deletableTile) {
                    deletePlacedInstruction(deletableTile)
                }
            }
            break
    }
}

const closeBlockSelectionModal = () => {
    showBlockSelectionModal.value = false
    selectedFieldX.value = null
    selectedFieldY.value = null
    if (highlightSource.value !== 'keyboard') handleMouseLeave()
    // Prevent mouse events from overriding for a short period
    modalJustClosed.value = true
    setTimeout(() => {
        modalJustClosed.value = false
    }, 100)
}

const selectBlock = (instruction: {
    name?: string
    symbol: string
    description: string
    [key: string]: unknown
}) => {
    if (!instruction.name || selectedFieldX.value === null || selectedFieldY.value === null) {
        return
    }
    if (birdIsLoaded.value) {
        return
    }
    userPlacedTiles.value.push({
        ...instruction,
        x: selectedFieldX.value,
        y: selectedFieldY.value,
        userPlaced: true,
        state: null,
    } as Tile)
    sounds.playSoundBlockPlace()
    completedTestCases.value = {}
    saveBoardToLocalStorage()
    closeBlockSelectionModal()
}

const nextLevel = computed(() => store.playableOrder[0])
function retry() {
    showLevelCompletedModal.value = false
    reset()
    if (localStorage.getItem('pendingGuide')) {
        // A retry only needs the new tools. The book still opens the full guide.
        const unlocks = boardGuide('opening').filter((page) => page.unlock)
        if (unlocks.length) {
            guide.value = unlocks
            showLesson.value = true
        }
    }
}
function openMap() {
    showLevelCompletedModal.value = false
    router.push({ path: '/', hash: '#levels-section' })
}
function handleLevelCompletedNavigation() {
    if (!nextLevel.value) return openMap()
    showLevelCompletedModal.value = false
    router.push('/level/' + nextLevel.value)
}

const handleEscapeKey = (event: KeyboardEvent) => {
    if (confirmClear.value || showLesson.value) return
    // Don't handle if user is typing in an input field
    const target = event.target as HTMLElement
    const isInputFocused =
        target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable

    if (
        event.key !== 'Escape' &&
        target.closest('button,summary,select') &&
        (event.key === 'Enter' || event.key === ' ')
    )
        return
    if (
        !isInputFocused &&
        !showBlockSelectionModal.value &&
        !showLevelCompletedModal.value &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
    ) {
        if (event.key === '[') {
            rewind()
            return
        }
        if (event.key === ']') {
            stepButton()
            return
        }
        if (
            event.key.toLowerCase() === 'b' &&
            highlightedSquareX.value &&
            highlightedSquareY.value
        ) {
            togglePoint(highlightedSquareX.value, highlightedSquareY.value)
            return
        }
    }
    if (event.key === 'Escape') {
        cancelDrag()
        marking.value = false
        brush.value = ''
        if (showBlockSelectionModal.value) {
            closeBlockSelectionModal()
        }
        if (showLevelCompletedModal.value) {
            retry()
        }
        // Clear highlight when pressing Escape
        if (!showBlockSelectionModal.value && !showLevelCompletedModal.value) {
            highlightedSquareX.value = null
            highlightedSquareY.value = null
            highlightSource.value = null
        }
    } else if (event.key === 'Enter') {
        // Handle Enter key for level completed modal
        if (showLevelCompletedModal.value && !isInputFocused) {
            event.preventDefault()
            handleLevelCompletedNavigation()
        } else if (!showLevelCompletedModal.value && !showBlockSelectionModal.value) {
            // Handle Enter for normal navigation
            handleKeyboardNavigation(event)
        }
    } else if (event.key === ' ') {
        // Spacebar for closing level completed modal or play/pause
        if (showLevelCompletedModal.value && !isInputFocused) {
            event.preventDefault()
            handleLevelCompletedNavigation()
        } else if (
            !showBlockSelectionModal.value &&
            !showLevelCompletedModal.value &&
            !isInputFocused
        ) {
            event.preventDefault()
            if (canPlay.value) playButton()
            else stepButton()
        }
    } else {
        // Handle other keyboard navigation
        if (!showBlockSelectionModal.value && !showLevelCompletedModal.value) {
            handleKeyboardNavigation(event)
        }
    }
}

const devMode = computed(() => {
    return import.meta.env.DEV
})

const updateFlappingSpeed = () => {
    if (flappingInterval.value) {
        clearInterval(flappingInterval.value)
    }
    if (birdIsLoaded.value) {
        flappingInterval.value = setInterval(() => {
            for (const bird of birds.value) {
                bird.flappingImage = !bird.flappingImage
            }
        }, speed.value)
    }
}

let nextBirdId = 0
function spawnBird(start = starts.value[0]) {
    if (!start) throw new Error('Missing start tile')
    const directions = start.outgoingDirections as Direction[] | undefined
    recordVisit(address(start.x, start.y))
    birds.value.push({
        id: nextBirdId++,
        startIndex: starts.value.indexOf(start),
        x: start.x,
        y: start.y,
        direction: directions?.[0] ?? 'right',
        stack: [],
        birdClasses: [],
        flappingImage: true,
    })
    updateFlappingSpeed()
}

const removeBird = (birdToRemove: Bird) => {
    const index = birds.value.indexOf(birdToRemove)
    if (index > -1) {
        birds.value.splice(index, 1)
        if (birds.value.length === 0) {
            updateFlappingSpeed()
        }
    }
}

const toggleLevelCompleteDevMode = () => {
    if (!props.name) return
    store.completeLevel({
        levelName: props.name,
        isCompleted: !props.completed,
    })
}

const birdStyle = (entity: Bird | Creep) => {
    if ('stack' in entity) {
        return {
            gridColumn: 1,
            gridRow: 1,
            display: 'grid',
            '--row-above': `calc(${(entity.y ?? 1) - 1} * (100% + var(--gap)))`,
            '--stack-index': Math.min(2, entity.stack.length),
            translate: `calc(${(entity.x ?? 1) - 1} * (100% + var(--gap))) calc(${(entity.y ?? 1) - 1} * (100% + var(--gap)))`,
        }
    }
    return {
        'grid-column': entity.x ?? undefined,
        'grid-row': entity.y ?? undefined,
        display: 'grid',
    }
}

const {
    start: startDrag,
    preview,
    cancel: cancelDrag,
    beforeClick,
    listeners: dragListeners,
} = useTileDrag(
    (clientX, clientY) => {
        const field = document
            .elementFromPoint(clientX, clientY)
            ?.closest<HTMLElement>('[data-cell]')
        if (!field?.dataset.cell || !boardElement.value?.contains(field)) return
        const [x, y] = field.dataset.cell.split(',').map(Number)
        if (x && y && isFieldEmpty(x, y)) return { x, y }
    },
    (code, { x, y }, origin) => {
        if (birdIsLoaded.value || stepping.value || props.wikiMode) return
        const op = store.availableInstructionsMap[code]
        if (!op) return
        if (origin) {
            const tile = userPlacedTiles.value.find((t) => t.x === origin.x && t.y === origin.y)
            if (!tile) return
            tile.x = x
            tile.y = y
            sounds.playSoundBlockMove()
        } else {
            userPlacedTiles.value.push({ ...op, x, y, userPlaced: true, state: null } as Tile)
            sounds.playSoundBlockPlace()
        }
        clearTrace()
        completedTestCases.value = {}
        saveBoardToLocalStorage()
    },
)

const deletePlacedInstruction = (placedInstruction: Tile) => {
    if (!placedInstruction.userPlaced || birdIsLoaded.value || stepping.value || props.wikiMode)
        return
    sounds.playSoundBlockRemove()
    userPlacedTiles.value = userPlacedTiles.value.filter((item) => item !== placedInstruction)
    completedTestCases.value = {}
    saveBoardToLocalStorage()
}
// Wait for the actual translate transition, including reduced-motion overrides.
// Siblings can travel together, but the next cycle must see every arrival.
async function land(bird: Bird) {
    const cell = birdCell(bird)
    await nextTick()
    const sprite = boardElement.value?.querySelector('[data-bird="' + bird.id + '"]')
    const movement =
        sprite
            ?.getAnimations()
            .filter((a) => 'transitionProperty' in a && a.transitionProperty === 'translate') ?? []
    if (movement.length) await Promise.allSettled(movement.map((a) => a.finished))
    if (disposed || stopping || !birds.value.includes(bird)) return
    recordVisit(cell)
    if (!bird.birdClasses.includes('jumping')) return
    bird.birdClasses = bird.birdClasses.filter((cls) => cls !== 'jumping')
    // Consecutive JMP1s can land and take off in one frame. Flush the class
    // removal so the browser starts a fresh vault on the next jump.
    await nextTick()
    sprite?.getAnimations()
}

const moveBird = (bird: Bird, arrivals: Promise<void>[], distance = 1): Promise<void> | void => {
    if (bird.x === null || bird.y === null) return
    const [xDiff, yDiff] = getXYDiff(bird.direction)
    const newX = bird.x + xDiff * distance
    const newY = bird.y + yDiff * distance

    // Check if new position is valid
    if (newX <= 0 || newY <= 0 || newX > props.cols || newY > props.rows) {
        // Keep the last safe cell for the trail and rewind. Only the sprite falls.
        bird.birdClasses = [bird.direction, 'falling']
        return dieBird('errors.outOfBoard', bird, undefined, bird.direction)
    }

    const destination = allTiles.value.find((tile) => tile.x === newX && tile.y === newY)
    if (destination?.name === 'DOOR' && !destination.state) {
        return dieBird('errors.lockedDoor', bird, undefined, bird.direction)
    }
    if (destination?.name === 'BLCK') {
        bird.birdClasses.length = 0
        bird.birdClasses.push(toRaw(bird.direction))
        return dieBird('errors.hitWall', bird, undefined, bird.direction)
    }

    // Move bird
    bird.x = newX
    bird.y = newY
    bird.birdClasses = [bird.direction]
    if (distance === 2) bird.birdClasses.push('jumping')
    const arrival = land(bird)
    arrivals.push(arrival)

    // Check for ghost collision
    for (const creep of loadedCreeps.value) {
        if (creep.x === bird.x && creep.y === bird.y) {
            return arrival.then(() => dieBird('errors.ghostCaught', bird))
        }
    }
    if (!destination && !props.wikiMode)
        void sounds.playSoundGlide(distance === 2 ? jumpMs.value : travelMs.value)
}

const dieBird = async (
    message: string,
    bird: Bird,
    params?: Record<string, string | number>,
    side?: Direction,
) => {
    if (disposed || stopping) return
    shouldStopPlaying.value = true
    pendingSteps.value = 0
    const falling = message === 'errors.outOfBoard'
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduced) await sleep(falling ? 260 : 0.5 * speed.value)
    if (disposed || stopping) return
    sounds.playSoundDeath()
    if (!falling) bird.birdClasses.push('dead')
    if (!reduced) await sleep(falling ? 600 : 350)
    if (disposed || stopping) return
    if (!props.wikiMode) {
        const $tr = instance?.proxy?.$tr
        const translatedMessage =
            $tr && params ? $tr(message, params) : $tr ? $tr(message) : message
        const caught = message === 'errors.ghostCaught'
        if (caught) catches.value++
        failure.value = { cell: birdCell(bird), side, message: translatedMessage, caught }
    }
    reset(false, true)

    // In wiki mode, emit event and automatically restart after error
    if (props.wikiMode && props.active) {
        emit('birdDied')
        restartWiki(1000)
    }
}

const finish = () => {
    if (disposed || stopping) return

    let allLevelsFinished = true
    let nextTestCase: TestCase | null = null

    if (props.validation) {
        const index = props.validation.findIndex(
            (test) => toRaw(test) === toRaw(selectedTestCase.value),
        )
        if (index !== -1) completedTestCases.value[index] = true
        for (const testCaseIndex in props.validation) {
            if (!(parseInt(testCaseIndex) in completedTestCases.value)) {
                allLevelsFinished = false
                const testCase = props.validation[parseInt(testCaseIndex)]
                if (testCase) {
                    nextTestCase = testCase
                }
                break
            }
        }
    }
    if (allLevelsFinished) {
        pendingSteps.value = 0
        if (!props.wikiMode) sounds.playSoundLevelComplete()
        shouldStopPlaying.value = true
        if (props.wikiMode) {
            reset()
            emit('finishLevel')
            restartWiki(1500)
        } else {
            if (props.name) {
                // Only a full clear releases a chick, never an intermediate test case.
                savedChick.value = captive.value
                const previous = store.levelStats[props.name]
                beforeStars.value = store.totalStars
                record.value = !!previous && improves(runStats.value, previous)
                if (!props.completed && (props.unlocksSpeed || props.unlocksInstructions.length)) {
                    localStorage.setItem('pendingGuide', props.name)
                }
                store.saveLevelStats(
                    props.name,
                    runStats.value,
                    runInventory.value,
                    earnedStars.value,
                )
                store.completeLevel({ levelName: props.name, isCompleted: true })
            }
            // Stop bird flapping when level is complete
            if (flappingInterval.value) {
                clearInterval(flappingInterval.value)
            }
            showLevelCompletedModal.value = true
        }
    } else {
        // More test cases to go - reset board for next test case (but keep stats)
        sounds.playSoundFinish()
        reset(true)
        trail.value = new Map()
        selectedTestCase.value = nextTestCase
    }
}
function togglePlayback(mode: 'regular' | 'fast' | 'lightning') {
    if (disposed || stopping || showLevelCompletedModal.value) return
    if (!canPlay.value) return
    if (playing.value && activeMode.value === mode) {
        shouldStopPlaying.value = true
        return
    }
    marking.value = false
    activeMode.value = mode
    speed.value = mode === 'lightning' ? 10 : mode === 'fast' ? 60 : 245
    if (!props.wikiMode) {
        if (mode === 'fast') sounds.playSoundSpeedFast()
        else if (mode === 'lightning') sounds.playSoundSpeedTurbo()
        else sounds.playSoundSpeedPlay()
    }
    updateFlappingSpeed()
    pendingSteps.value = 0
    shouldStopPlaying.value = false
    playing.value = true
    void pump()
}
const playButton = () => togglePlayback('regular')
const fastButton = () => togglePlayback('fast')
const ultraFastButton = () => togglePlayback('lightning')

function stepButton() {
    if (disposed || stopping || playing.value || showLevelCompletedModal.value) return
    if (pendingSteps.value >= 12) return
    marking.value = false
    speed.value = 110
    pendingSteps.value++
    shouldStopPlaying.value = false
    void pump()
}

// Only one task advances the board. Manual clicks during an animation are queued.
async function pump() {
    if (stepping.value) return
    stepping.value = true
    try {
        while (!disposed && !shouldStopPlaying.value && (playing.value || pendingSteps.value)) {
            if (!playing.value) pendingSteps.value--
            await step()
        }
    } finally {
        stepping.value = false
        playing.value = false
        pendingSteps.value = 0
        activeMode.value = null
        shouldStopPlaying.value = false
    }
}
const step = async () => {
    if (birds.value.length === 0) {
        if (failure.value) clearTrace()
        runInventory.value = Object.keys(store.availableInstructionsMap)
        input.value = []
        originalInput.value = []
        if (selectedTestCase.value) {
            originalInput.value = [...toRaw(selectedTestCase.value.input)]
            input.value = [...toRaw(selectedTestCase.value.input)]
        }
        for (const start of starts.value) spawnBird(start)
        // Wait a bit to show the bird on the start block before moving
        await sleep(speed.value)
        if (stopping || disposed) return
    }

    if (!props.wikiMode) {
        const hit = birds.value.map(birdCell).find((key) => breakpoints.value.has(key))
        if (playing.value && hit && !pausedAt.value) {
            pausedAt.value = hit
            shouldStopPlaying.value = true
            return
        }
        pausedAt.value = ''
        frames.value = [...frames.value.slice(-255), capture()]
    }
    // Track cycles and max bird concurrency
    cyclesCount.value++
    if (birds.value.length > maxBirdConcurrency.value) {
        maxBirdConcurrency.value = birds.value.length
    }
    const arrivals: Promise<void>[] = []
    const context = {
        input: input.value,
        speed: speed.value,
        finish,
        dieBird,
        spawnBird,
        allTiles: allTiles.value,
        selectedTestCase: selectedTestCase.value,
        birds: birds.value,
        removeBird,
    }
    const tileAt = (bird: Bird) =>
        context.allTiles.find((tile) => tile.x === bird.x && tile.y === bird.y)
    // New birds join on the next cycle.
    for (const bird of [...birds.value]) {
        if (disposed || stopping || !birds.value.includes(bird)) return
        const instruction = tileAt(bird)
        let shouldMove: string | void = undefined
        // If this is the first step (just spawned), don't execute instruction on start tile
        const isFirstStep =
            birds.value.length > 0 &&
            input.value.length === originalInput.value.length &&
            instruction?.name === 'STRT'

        if (instruction) activate(birdCell(bird))
        if (!isFirstStep && instruction && instruction.name) {
            sounds.playSoundForInstruction(instruction.name).catch(() => {
                // Ignore sound errors
            })
        }

        if (!isFirstStep && instruction && instruction.execute) {
            shouldMove = await instruction.execute(
                bird,
                {
                    ...context,
                    transfer: (event: Transfer) => transfer(bird, event),
                },
                instruction,
            )
        }
        if (disposed || stopping || showLevelCompletedModal.value || !birds.value.length) return
        if (!birds.value.includes(bird)) continue
        if (shouldMove === 'SKIP') {
            recordVisit(birdCell(bird))
            // A portal also lights up its exit, which has no execution cycle.
            activate(birdCell(bird))
            await sleep(2 * speed.value)
            if (!disposed && !stopping) await moveBird(bird, arrivals)
        } else if (shouldMove === 'JUMP') {
            // Validate the landing with the same collision rules as a regular move.
            await moveBird(bird, arrivals, 2)
        } else if (!birdIsLoaded.value) {
            break
        } else if (birdIsLoaded.value && shouldMove !== 'NOMOVE') {
            await moveBird(bird, arrivals)
        }
    }

    // Sleep after movement so next step waits before executing the new tile
    if (!shouldStopPlaying.value) {
        arrivals.push(sleep(playing.value ? speed.value : 75))
    }
    await Promise.all(arrivals)
    if (disposed || stopping) return

    for (const creep of loadedCreeps.value) {
        if (!birdIsLoaded.value) {
            break
        }
        const [xDiff, yDiff] = getXYDiff(creep.direction)
        const newX = creep.x + xDiff
        const newY = creep.y + yDiff
        if (newY <= 0 || newY > props.rows || newX <= 0 || newX > props.cols) {
            creep.direction = oppositeDirection[creep.direction] as Direction
        } else {
            let hitBlock = false
            for (const tile of allTiles.value) {
                if (newX === tile.x && newY === tile.y && tile.name === 'BLCK') {
                    hitBlock = true
                }
            }
            if (hitBlock) {
                creep.direction = oppositeDirection[creep.direction] as Direction
            } else {
                creep.x = newX
                creep.y = newY
                creep.hasMoved = true
            }
        }
        for (const bird of birds.value) {
            if (bird.x === creep.x && bird.y === creep.y) {
                await dieBird('errors.ghostCaught', bird)
                return
            }
        }
    }

    // Resolve flags after everyone has moved and survived this turn. FINI
    // removes early arrivals, so iterate a snapshot even for simultaneous landings.
    for (const bird of [...birds.value]) {
        const flag = tileAt(bird)
        if (flag?.name !== 'FINI' || !flag.execute) continue
        // The last FINI still costs one instruction cycle for scoring, but
        // needs no extra Step, breakpoint or turn for the monsters.
        if (birds.value.length === 1) cyclesCount.value++
        activate(birdCell(bird))
        await flag.execute(bird, context, flag)
    }
}

const resetButton = async () => {
    shouldStopPlaying.value = true
    activeMode.value = null
    stopping = true
    transfers.value?.clear()
    pendingSteps.value = 0
    while (stepping.value) await sleep(10)
    reset()
    stopping = false
}

const reset = (keepStats = false, keepFailure = false) => {
    activations.value = {}
    if (!keepStats && !keepFailure) {
        clearTrace()
        runInventory.value = Object.keys(store.availableInstructionsMap)
    }
    loadedCreeps.value = cloneDeep(props.creeps)
    for (const tile of userPlacedTiles.value) {
        delete tile.initialWait
        tile.state = null
    }
    loadedLevelTiles.value = cloneDeep(props.levelTiles || [])
    birds.value = []
    input.value = []
    originalInput.value = []
    // Reset performance tracking (unless keeping stats for multi-test-case levels)
    if (!keepStats) {
        completedTestCases.value = {}
        cyclesCount.value = 0
        maxBirdConcurrency.value = 0
    }
    if (flappingInterval.value) {
        clearInterval(flappingInterval.value)
    }
}

const confirmClear = ref(false)

const clear = () => {
    sounds.playSoundStackClear()
    userPlacedTiles.value = []
    reset()
    saveBoardToLocalStorage()
}

const showHint = () => {
    showHintPanel.value = !showHintPanel.value
}

const saveBoardToLocalStorage = () => {
    clearTrace()
    if (!props.name) {
        return
    }
    const userPlacedTilesData: Array<{ x: number; y: number; code: string }> = []
    for (const tile of userPlacedTiles.value) {
        userPlacedTilesData.push({
            x: tile.x,
            y: tile.y,
            code: tile.name,
        })
    }
    localStorage.setItem(props.name, JSON.stringify(userPlacedTilesData))
}

const initializeLevel = () => {
    // Reset game state
    reset()
    userPlacedTiles.value = []
    completedTestCases.value = {}
    showLevelCompletedModal.value = false
    showBlockSelectionModal.value = false

    // Reload level tiles and creeps from props
    loadedLevelTiles.value = cloneDeep(props.levelTiles || [])
    loadedCreeps.value = cloneDeep(props.creeps)

    if (!props.name) {
        return
    }

    // Set up test cases
    if (props.validation && props.validation.length > 0) {
        selectedTestCase.value = props.validation[0] || null
    } else {
        selectedTestCase.value = null
    }

    // Load user placed tiles from localStorage
    let userPlacedTilesData: Array<{
        x: number
        y: number
        code: string
    }> = []
    try {
        const stored = localStorage.getItem(props.name)
        if (stored) {
            userPlacedTilesData = JSON.parse(stored)
        }
    } catch (e) {
        // If localStorage is corrupted, clear it and start fresh
        console.warn(`Failed to parse ${props.name} from localStorage, clearing it`, e)
        localStorage.removeItem(props.name)
    }
    for (const tile of userPlacedTilesData) {
        const instruction = store.availableInstructionsMap[tile.code]
        if (
            !isFieldEmpty(tile.x, tile.y) ||
            tile.x < 1 ||
            tile.x > props.cols ||
            tile.y < 1 ||
            tile.y > props.rows
        )
            continue
        if (instruction && instruction.symbol && instruction.name && instruction.description) {
            userPlacedTiles.value.push({
                ...instruction,
                x: tile.x,
                y: tile.y,
                userPlaced: true,
            } as Tile)
        }
    }
}

// Watch for level changes and reload
watch(
    () => props.name,
    () => {
        initializeLevel()
        showHintPanel.value = false
    },
    { immediate: false },
)

watch(
    () => props.levelTiles,
    () => {
        loadedLevelTiles.value = cloneDeep(props.levelTiles || [])
    },
    { deep: true },
)

watch(
    () => props.creeps,
    () => {
        loadedCreeps.value = cloneDeep(props.creeps)
    },
    { deep: true },
)

watch(
    () => props.active,
    (newActive) => {
        if (props.wikiMode) {
            if (newActive) {
                if (!playing.value) {
                    playButton()
                }
            } else {
                if (playing.value) {
                    shouldStopPlaying.value = true
                    activeMode.value = null
                }
            }
        }
    },
)

onMounted(() => {
    initializeLevel()
    if (!props.wikiMode) {
        window.addEventListener('keydown', handleEscapeKey)
    }

    // Auto-start in wiki mode
    if (props.wikiMode && props.active) {
        restartWiki(500)
    }
})

onBeforeUnmount(() => {
    cancelDrag()
    disposed = true
    shouldStopPlaying.value = true
    clearTimeout(restartTimer)
    if (flappingInterval.value) {
        clearInterval(flappingInterval.value)
    }
    window.removeEventListener('keydown', handleEscapeKey)
})
</script>

<style scoped>
.game-layout {
    position: relative;
    min-height: 100dvh;
    background: #f5fbff;
    padding: 22px clamp(14px, 4vw, 70px) 28px;
}
.game-layout > .sky {
    height: clamp(320px, 58vh, 560px);
    opacity: 0.7;
}
.game-header,
.options,
.playback-controls,
.tool-header,
.home-button,
.playback-controls button {
    display: flex;
    align-items: center;
    gap: 12px;
}
.game-header {
    position: relative;
    justify-content: space-between;
    margin: 0 auto 26px;
    max-width: 1190px;
}
.game-header button,
.tool-header button,
.playback-controls button:not(.action) {
    background: white;
    box-shadow: 0 4px #3982af30;
    font: 600 17px var(--display);
    min-height: 44px;
}
.game-header button:hover,
.playback-controls button:not(:disabled):hover {
    translate: 0 -2px;
}
.options button,
.tool-header button {
    width: 44px;
    padding: 0;
    font-size: 21px;
}
.options button.guide {
    width: auto;
    padding-inline: 14px;
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 17px;
    color: #2152ac;
}
.options button.hint {
    color: #b55c02;
}
.mission {
    text-align: center;
}
.mission p.banter {
    line-height: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    flex-wrap: wrap;
}
.caught {
    color: #963134;
    font-size: 14px;
}
.board .flag-chick {
    justify-self: end;
    align-self: start;
    z-index: 12;
    width: 58%;
    translate: 12% -12%;
    animation: float-chick 1.15s ease-in-out alternate infinite;
}
@keyframes float-chick {
    to {
        transform: translateY(-8%);
    }
}
.mission h1 {
    font-size: clamp(24px, 2.4vw, 34px);
    margin: 0;
}
.mission h1 span {
    display: inline-block;
    font: 800 15px var(--font-main);
    background: #ffffffa8;
    padding: 4px 11px;
    border-radius: 20px;
    vertical-align: middle;
}
.mission p {
    margin: 5px auto 0;
    max-width: 640px;
    line-height: 1.4;
    font-weight: 700;
}
.game-main {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr) min(51vw, max(360px, calc(100dvh - 219px)), 690px) minmax(
            0,
            1fr
        );
    grid-template-areas: 'tools stage instruments';
    align-items: start;
    gap: clamp(20px, 3vw, 52px);
    max-width: 1230px;
    margin: auto;
}
.tools,
.instruments {
    min-width: 0;
    display: grid;
    gap: 15px;
    margin-top: 24px;
    width: 100%;
    max-width: 265px;
}
.tools {
    grid-area: tools;
    justify-self: end;
}
.instruments {
    grid-area: instruments;
}
.tool-header {
    justify-content: space-between;
}
.tool-header h3,
.welcome b {
    font: 600 23px var(--display);
    margin: 0;
}
.tool-header h3 i,
.targets i {
    color: #2676be;
}
.tool-header button {
    min-height: 38px;
    height: 38px;
    width: 38px;
    font-size: 17px;
}
.palette {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(58px, 1fr));
    gap: 12px;
    max-height: 58dvh;
    overflow: auto;
    padding: 7px;
    margin: -7px;
}
.game-main[inert] .palette {
    overflow: hidden;
}
.palette button {
    padding: 0;
    aspect-ratio: 1;
    border-radius: 22%;
    max-width: 76px;
    background: none;
}
.palette button[aria-pressed='true'] {
    outline: 3px solid #173660;
    box-shadow: 0 0 0 3px white;
    outline-offset: 3px;
}
.palette .eraser {
    color: #597995;
    background: #ffffffad;
    border: 2px dashed #85b5d5;
    font-size: 24px;
}
.palette .eraser[aria-pressed='true'] {
    background: #fee4df;
    color: #b8382a;
}
.tool-hint,
.welcome p {
    font-size: 15px;
    font-weight: 700;
    line-height: 1.48;
    margin: 0;
    color: #335e7e;
}
.welcome {
    display: grid;
    gap: 8px;
    text-align: center;
    padding: 12px;
}
.welcome img {
    width: 74%;
    margin: auto;
}
.tools .dev {
    background: none;
    color: #335e7e;
    opacity: 0.7;
    font-size: 11px;
    padding: 4px;
}
.stage {
    grid-area: stage;
    min-width: 0;
    position: relative;
}
.hint-panel {
    padding: 10px 16px;
    margin-bottom: 12px;
    border-radius: 16px;
    background: #fff3be;
    color: #765119;
    font-weight: 800;
}
.playback-controls {
    justify-content: center;
    flex-wrap: wrap;
    margin-top: 24px;
}
.playback-controls button {
    gap: 6px;
    min-width: 44px;
    justify-content: center;
}
.playback-controls i {
    line-height: 1;
    font-size: 23px;
}
.playback-controls .action {
    padding: 12px 25px;
    min-width: 136px;
}
.playback-controls button[aria-pressed='true'] {
    background: #185cca;
    color: white;
}
.instruments .debug-tools {
    display: grid;
    gap: 8px;
    justify-content: stretch;
    margin: 0;
}
.instruments .debug-tools button,
.targets {
    padding: 12px 16px;
    box-shadow: 0 3px #3982af20;
    border-radius: 16px;
    font-weight: 800;
    font-size: 15px;
    text-align: left;
}
.debug-tools button i {
    margin-right: 5px;
}
.targets {
    background: #ffffffba;
    display: grid;
    gap: 6px;
    color: #3f6882;
}
.targets b {
    font: 600 18px var(--display);
    color: var(--heading-color);
}
.instruments .validation-panel {
    padding: 12px;
    min-width: 0;
    margin: 0;
}
.instruments .test-cases-header,
.instruments .io-group {
    flex-wrap: wrap;
    font-size: 14px;
    gap: 4px;
}
.instruments .test-case-tabs {
    flex-wrap: wrap;
    gap: 3px;
}
.instruments .test-case-tabs li {
    padding: 3px 7px;
    border-radius: 8px;
}
.instruments .test-case-tabs li.completed {
    background: #a5f2d4;
    color: #104736;
    border: none;
    animation: tick 0.4s;
}
@keyframes tick {
    50% {
        scale: 1.24;
    }
}
.instruments .stack-item {
    padding: 2px 6px;
}
.instruments .io-group .label {
    width: auto;
}
.instruments .flight-log {
    max-height: 24dvh;
}
.instruments .live-stacks {
    max-height: 150px;
    overflow: auto;
}
.board {
    --gap: clamp(5px, 0.72vw, 12px);
    --spacing-md: var(--gap);
    display: grid;
    isolation: isolate;
    position: relative;
    width: 100%;
    margin: auto;
    min-width: 0;
    gap: var(--gap);
    background: #87bdda;
    padding: calc(var(--gap) * 1.5);
    border: 4px solid white;
    box-shadow:
        0 7px #639cbc,
        0 16px 30px #22557e24,
        inset 0 3px #679fbd;
    border-radius: 5.5%;
}
.field {
    position: relative;
    width: 100%;
    height: 100%;
    min-height: 0;
    min-width: 0;
    border-radius: 21%;
    background: #e5f6ff;
    box-shadow: inset 0 3px #4785b238;
    cursor: pointer;
}
.field.highlighted,
.field.droppable {
    box-shadow: inset 0 0 0 3px #2874e4;
    background: white;
}
.field.thebird,
.field.creep {
    box-shadow: none;
    border: 0;
}
.wiki-mode {
    width: 100%;
    min-width: 0;
    min-height: 0;
    background: none;
    padding: 0;
}
.wiki-mode .game-main {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
}
.wiki-mode .stage,
.wiki-mode .instruments {
    width: 100%;
    margin: 0;
    max-width: none;
}
.wiki-mode .board {
    --gap: clamp(3px, 0.6vw, 5px);
    box-sizing: content-box;
    width: calc(100% - 24px);
    max-width: min(calc(350px * var(--ratio)), calc(86px * var(--cols)));
    pointer-events: none;
    border-radius: 16px;
}
.wiki-mode .instruments {
    order: 1;
    margin-top: 6px;
}
.wiki-mode .io-group {
    justify-content: center;
}
.wiki-mode .validation-panel {
    padding: 5px 0 0;
    background: none;
    box-shadow: none;
}
@media (max-width: 930px) {
    .game-layout:not(.wiki-mode) {
        padding: 15px 14px 28px;
    }
    .game-header {
        gap: 8px;
        margin-bottom: 16px;
    }
    .game-header .home-button {
        padding: 0 12px;
    }
    .guide span,
    .home-button span,
    .tools .dev {
        display: none;
    }
    .game-header .options {
        gap: 6px;
    }
    .game-header .options button.guide,
    .game-header .options button,
    .game-header .home-button {
        padding: 0;
        min-height: 36px;
        width: 36px;
        border-radius: 12px;
        font-size: 16px;
        justify-content: center;
    }
    .mission h1 {
        font-size: 21px;
    }
    .mission h1 span {
        font-size: 11px;
        padding: 3px 6px;
    }
    .mission p {
        font-size: 14px;
    }
    .game-main {
        grid-template-columns: minmax(0, 1fr);
        grid-template-areas: 'stage' 'tools' 'instruments';
        max-width: min(100%, max(380px, 100dvh - 280px), 590px);
        gap: 18px;
    }
    .tools,
    .instruments {
        margin: 0;
        max-width: none;
    }
    .tools {
        display: flex;
        align-items: center;
        gap: 8px;
    }
    .tool-header h3,
    .welcome img,
    .welcome b,
    .tool-hint {
        display: none;
    }
    .tool-header {
        order: 1;
    }
    .palette {
        display: flex;
        flex: 1;
        padding: 7px;
        gap: 10px;
    }
    .palette button {
        flex: 0 0 clamp(49px, 14vw, 62px);
    }
    .palette .eraser {
        font-size: 18px;
    }
    .playback-controls {
        gap: 8px;
        margin-top: 18px;
    }
    .playback-controls button:not(.action) {
        padding: 9px;
    }
    .playback-controls .action {
        min-width: 98px;
        padding: 9px 14px;
        font-size: 18px;
        border-radius: 14px;
    }
    .playback-controls button:not(.action) span {
        display: none;
    }
    .instruments .debug-tools {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 6px;
    }
    .instruments .debug-tools button {
        padding: 9px;
        font-size: 13px;
        border-radius: 12px;
    }
    .instruments .debug-tools i {
        margin: 0;
    }
    .instruments {
        gap: 8px;
    }
    .instruments .targets {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 8px;
        background: transparent;
        box-shadow: none;
        font-size: 13px;
    }
    .instruments .targets b {
        font-size: 15px;
    }
    .instruments .validation-panel {
        order: -2;
    }
    .live-stacks {
        order: -1;
    }
    .welcome {
        padding: 0;
        width: 100%;
    }
    .board {
        border-width: 3px;
    }
}
@media (max-width: 480px) {
    .game-header {
        display: grid;
        grid-template-columns: 40px 1fr auto;
        align-items: start;
    }
    .mission {
        display: contents;
    }
    .mission h1 {
        grid-area: 1/2;
        align-self: center;
        text-align: left;
        font-size: 18px;
    }
    .mission p {
        grid-area: 2/1/3/4;
        margin: 0 auto;
    }
    .options {
        grid-area: 1/3;
    }
}
/* Validation Panel */
.validation-panel {
    background: white;
    padding: 10px 20px;
    border-radius: var(--radius-md);
    margin-bottom: 20px;
    box-shadow: var(--shadow-sm);
    position: relative;
    z-index: 1;
    flex-shrink: 0;
}

.test-cases-header {
    display: flex;
    align-items: center;
    gap: 15px;
    border-bottom: 1px solid #eee;
    padding-bottom: 10px;
    margin-bottom: 10px;
}

.test-case-tabs {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    gap: 5px;
}

.test-case-tabs li {
    padding: 4px 10px;
    border-radius: 4px;
    background: #eee;
    cursor: pointer;
    font-weight: bold;
    color: #666;
    transition: all 0.2s;
}

.test-case-tabs li.selected {
    background: var(--primary-color);
    color: white;
}

.test-case-tabs li.completed {
    border: 2px solid var(--accent-green);
}

.test-case-details {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.io-group {
    display: flex;
    align-items: center;
    gap: 10px;
}

.io-group .label {
    width: 80px;
    color: var(--text-light);
    font-weight: bold;
}

.stack-view {
    display: flex;
    gap: 5px;
    flex-wrap: wrap;
}

.stack-item {
    background: #e2e8f0;
    padding: 4px 10px;
    border-radius: 4px;
    font-family: var(--font-mono);
    font-weight: bold;
    color: #333;
    transition:
        opacity 0.2s,
        background-color 0.2s;
}

.stack-item.consumed {
    opacity: 0.2;
}

.stack-item.next-item {
    background: var(--accent-blue);
    color: white;
    box-shadow: 0 0 8px rgba(0, 123, 255, 0.5);
}

/* Bird and entities styling (preserved) */
.thebird {
    display: none;
    pointer-events: none;
    position: relative;
    opacity: 1;
    background: none;
    z-index: 70;
    transition: translate var(--travel) linear;
    width: 100%;
    height: 100%;
    user-select: none;
    overflow: visible;
}

.creep {
    position: relative;
    pointer-events: none;
    opacity: 1;
    background: none;
    z-index: 20;
    width: 100%;
    height: 100%;
    user-select: none;
    container-type: inline-size;
}
.heading {
    position: absolute;
    top: 50%;
    left: 50%;
    translate: -50% -50%;
    display: grid;
    place-items: center;
    width: 42%;
    aspect-ratio: 1;
    background: #48205e;
    color: white;
    box-shadow:
        0 0 0 3cqw white,
        0 5cqw 6cqw #41234e40;
    font-size: 32cqw;
    -webkit-text-stroke: 2cqw;
    border-radius: 50%;
}
.up .heading {
    top: 15%;
}
.down .heading {
    top: 85%;
}
.left .heading {
    left: 15%;
}
.right .heading {
    left: 85%;
}
.creep img,
.thebird img {
    width: 100%;
    height: 100%;
    position: absolute;
    object-fit: contain;
}

.thebird img.flap {
    translate: 0 -4%;
}
.thebird img {
    scale: 1.25;
    transition: translate 0.13s;
}
.moving {
    transition: margin ease-in-out 100ms;
}

.left img {
    transform: scaleX(-1);
}

.right img {
    transform: rotate(0deg);
}

.up img {
    transform: rotate(270deg);
}

.down img {
    transform: rotate(90deg);
}

.moving.left {
    margin-left: calc(-100% - var(--spacing-md));
}

.moving.right {
    margin-left: calc(100% + var(--spacing-md));
}

.moving.up {
    margin-top: calc(-100% - var(--spacing-md));
}

.moving.down {
    margin-top: calc(100% + var(--spacing-md));
}

/* Let the sprite clear the edge before gravity takes over. The grid's
   translate stays anchored to the last valid cell throughout. */
.game-layout:has(.falling) {
    overflow: clip;
}
.thebird.falling {
    --ledge-x: 0%;
    --ledge-y: 0%;
    --turn: 1;
}
.flyer {
    position: absolute;
    inset: 0;
}
.falling .flyer {
    animation: cliff 850ms both;
}
.falling.right {
    --ledge-x: 118%;
}
.falling.left {
    --ledge-x: -118%;
    --turn: -1;
}
/* The grid cell stays still while the flyer moves. Once the bird clears
   the top rim, hide the part of its descent that is behind the board. */
.falling.up {
    --rim: calc(var(--row-above) + 1.5 * var(--gap) + 4px);
    --ledge-y: calc(-108% - var(--rim));
    animation: behind-rim 850ms step-end both;
}
@keyframes behind-rim {
    0% {
        clip-path: none;
    }
    32%,
    100% {
        clip-path: inset(-400% -200% calc(100% + var(--rim)) -200%);
    }
}
.falling.down {
    --ledge-y: 102%;
}
.falling .stack {
    opacity: 0;
}
.falling img {
    animation: tumble 850ms both;
}
.falling .flyer::after {
    content: '!';
    position: absolute;
    left: 75%;
    top: -54%;
    font: 700 clamp(20px, 4vw, 36px) var(--display);
    color: #f43c27;
    -webkit-text-stroke: 4px white;
    paint-order: stroke fill;
    animation: surprise 850ms both;
}
.falling.up .flyer::after {
    top: 0;
    left: 100%;
}
@keyframes cliff {
    0% {
        transform: translate(0, 0);
        animation-timing-function: ease-out;
    }
    26% {
        transform: translate(var(--ledge-x), var(--ledge-y)) scale(0.92);
    }
    44% {
        transform: translate(var(--ledge-x), calc(var(--ledge-y) + 6%)) scale(0.94);
        animation-timing-function: cubic-bezier(0.44, 0, 0.8, 0.44);
    }
    100% {
        transform: translate(calc(var(--ledge-x) * 1.16), calc(var(--ledge-y) + 410%)) scale(0.12);
    }
}
@keyframes tumble {
    0%,
    24% {
        rotate: 0deg;
    }
    35% {
        rotate: calc(var(--turn) * 18deg);
    }
    42% {
        rotate: calc(var(--turn) * 7deg);
        animation-timing-function: ease-in;
    }
    84% {
        opacity: 1;
    }
    100% {
        rotate: calc(var(--turn) * 450deg);
        opacity: 0;
    }
}
@keyframes surprise {
    0%,
    20%,
    51%,
    100% {
        opacity: 0;
        scale: 0.4;
    }
    26%,
    44% {
        opacity: 1;
        scale: 1;
    }
}
@media (max-width: 670px) and (prefers-reduced-motion: no-preference) {
    .board:has(.falling.left, .falling.right) {
        animation: make-space 850ms both;
    }
    @keyframes make-space {
        25%,
        80% {
            scale: 0.86;
        }
    }
}
@media (prefers-reduced-motion: reduce) {
    .thebird.falling,
    .thebird.falling .flyer,
    .thebird.falling img {
        animation: none;
    }
    .falling .flyer::after {
        display: none;
    }
}
.thebird.dead img {
    filter: invert(1);
    height: 0;
    transition: height ease-in-out 0.5s;
}

/* The grid translate owns the full distance. The arc only adds lift. */
.thebird.jumping {
    transition-duration: var(--jump);
    animation: vault var(--jump) ease-in-out;
    z-index: 101;
}
.thebird.jumping:is(.up, .down) {
    --lift: 38%, 0;
}
@keyframes vault {
    50% {
        transform: translate(var(--lift, 0, -50%)) scale(1.22);
    }
}
.thebird .stack:empty {
    display: none;
}
/* The next slot in the three visible rows above the bird. */
.stack-entry {
    position: absolute;
    width: 100%;
    height: 18px;
    bottom: calc(100% + 5px + 18px * var(--stack-index));
}
/* Stack visualization on bird */
.stack {
    position: absolute;
    bottom: 100%;
    /* Move above the bird */
    left: 50%;
    transform: translateX(-50%);
    /* Center horizontally */
    list-style: none;
    padding: 0;
    margin: 0 0 5px 0;
    /* Space between bird and stack */
    display: flex;
    flex-direction: column;
    min-width: 35px;
    width: max-content;
    border-radius: 4px;
    background-color: rgba(51, 51, 51, 0.9);
    color: white;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    z-index: 10001;
    overflow: hidden;
}

.stack li {
    border-radius: 4px;
    text-align: center;
    margin: 1px 2px;
    font: 800 12px/16px var(--font-main);
    background: #d6e5ff;
    color: #194870;
}
.stack li:first-child {
    background: #1954ca;
    color: white;
}

/* Stack item animations */
.stackies-enter-active {
    transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.stackies-leave-active {
    transition: all 0.15s ease-in;
    position: absolute;
    width: calc(100% - 4px);
}

.stackies-enter-from {
    opacity: 0;
    transform: scale(0.85);
}

.stackies-leave-to {
    opacity: 0;
    transform: translateY(10px) scale(0.85);
}

.stackies-move {
    transition: transform 0.2s ease-out;
}

.drag-preview {
    position: fixed;
    z-index: 2000;
    pointer-events: none;
    translate: -50% -50%;
    filter: drop-shadow(0 5px 4px #0f244965);
}
.moving {
    opacity: 0.35;
}

.debug-tools,
.debug-note,
.live-stacks > div {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 6px;
    margin: 6px auto;
}
.debug-tools button,
.flight-log button {
    font-size: 13px;
    padding: 8px;
    color: var(--text-color);
    background: white;
}
.debug-tools [aria-pressed='true'],
.debug-tools [aria-expanded='true'] {
    background: #26365a;
    color: white;
}
.debug-note {
    color: #324493;
    font-size: 14px;
    font-weight: bold;
}
.mission p.collision {
    color: #932f25;
    font-weight: 900;
}
.flight-log {
    max-height: 140px;
    overflow: auto;
    width: min(470px, 100%);
    margin: 0 auto;
}
.flight-log button {
    display: flex;
    width: 100%;
    gap: 12px;
    flex-wrap: wrap;
    font-family: var(--font-mono);
}
.flight-log button:hover {
    background: #d3efff;
}
.trace {
    position: relative;
    z-index: 24;
    container-type: inline-size;
    pointer-events: none;
    border-radius: 12%;
}
.trace.marking {
    pointer-events: auto;
    cursor: crosshair;
}
.trace.marking:hover {
    box-shadow: inset 0 0 0 3px #fa5c66;
}
.trace.visited::before,
.trace.point::after {
    content: '';
    position: absolute;
    inset: 72% 42% 12%;
    background: #4379f3;
    border-radius: 100%;
    box-shadow: 0 0 0 3px #fff9;
}
.trace.point::after {
    background: #f54454;
    inset: -4% auto auto -4%;
    width: 26%;
    height: 26%;
}
.impact {
    position: absolute;
    width: 43%;
    left: 50%;
    top: 50%;
    translate: -50% -50%;
    pointer-events: none;
    animation: impact 0.32s ease-out;
}
.impact.up {
    top: 18%;
}
.impact.down {
    top: 82%;
}
.impact.left {
    left: 18%;
}
.impact.right {
    left: 82%;
}
@keyframes impact {
    from {
        scale: 0;
    }
    55% {
        scale: 1.45;
    }
}
.live-stacks img {
    width: 28px;
}
.live-stacks span {
    padding: 3px 8px;
    border-radius: 7px;
    background: #d6e5ff;
    color: #194870;
    font-weight: bold;
    animation: stack-in 160ms ease-out;
}
@keyframes stack-in {
    from {
        opacity: 0;
        transform: scale(0.85);
    }
}
.live-stacks span:first-of-type {
    background: #1954ca;
    color: white;
}

.board:focus {
    outline: none;
}
.board.running :deep([data-code='STRT'] img) {
    visibility: hidden;
}
.board.running :deep([data-code='STRT']) {
    background: #ffed9a;
}
.board.running .field:not(.thebird, .creep) {
    cursor: default;
}
.instruments .debug-tools button[aria-pressed='true'],
.instruments .debug-tools button[aria-expanded='true'] {
    background: #2059ae;
    color: white;
}
.visits {
    display: grid;
    place-items: center;
    position: absolute;
    left: 50%;
    top: 50%;
    translate: -50% -50%;
    border-radius: 999px;
    min-width: 44%;
    height: 44%;
    padding: 0 6%;
    background: #2064ac;
    color: white;
    font: 900 clamp(11px, 25cqw, 17px)/1 var(--font-main);
    font-variant-numeric: tabular-nums;
    box-shadow: 0 0 0 2px #fff;
    animation: visit 0.2s ease-out;
}
.trace.occupied .visits {
    inset: -4% -4% auto auto;
    translate: none;
    background: #14345a;
    min-width: 34%;
    height: 34%;
    font-size: clamp(10px, 20cqw, 15px);
}
@keyframes visit {
    from {
        scale: 0.75;
    }
    60% {
        scale: 1.13;
    }
}
.trace.visited::before {
    inset: 40%;
    background: #56a1e2;
}
.trace.visited.occupied::before {
    display: none;
}
.thebird img {
    filter: drop-shadow(0 3px 1px #28467744);
}
</style>
