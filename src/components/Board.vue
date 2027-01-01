<template>
    <!-- Level Finish Pop-up -->
    <vue-final-modal
        v-model="showLevelCompletedModal"
        class="modal-container"
        content-class="modal-content"
    >
        <div class="levelfinishpopup">
            <div class="modal-header">
                <h2>
                    <T textKey="board.levelCompleted" />
                </h2>
            </div>
            <div class="modal-body">
                <!-- Performance Statistics -->
                <div class="stats-section">
                    <h3><T textKey="board.performanceStats" /></h3>

                    <div class="stats-list">
                        <!-- Header Row -->
                        <div class="stat-header-row">
                            <div class="stat-label"></div>
                            <div class="stat-bars">
                                <div class="bar-wrapper">
                                    <div class="header-label"><T textKey="board.this" /></div>
                                </div>
                                <div class="bar-wrapper">
                                    <div class="header-label"><T textKey="board.yourBest" /></div>
                                </div>
                                <div class="bar-wrapper">
                                    <div class="header-label"><T textKey="board.ourBest" /></div>
                                </div>
                            </div>
                        </div>

                        <!-- Blocks Used -->
                        <div class="stat-row">
                            <div class="stat-label">
                                <T textKey="board.blocksUsed" />
                            </div>
                            <div class="stat-bars">
                                <div class="bar-wrapper">
                                    <div class="stat-bar-container">
                                        <div
                                            class="stat-bar this-bar"
                                            :style="{
                                                height: `${getBlocksPercentage(userPlacedTiles.length)}%`,
                                            }"
                                        ></div>
                                    </div>
                                    <div class="bar-value this-value">
                                        {{ userPlacedTiles.length }}
                                    </div>
                                </div>
                                <div class="bar-wrapper">
                                    <div class="stat-bar-container">
                                        <div
                                            v-if="savedStats"
                                            class="stat-bar your-best-bar"
                                            :style="{
                                                height: `${getBlocksPercentage(savedStats.blocksUsed)}%`,
                                            }"
                                        ></div>
                                    </div>
                                    <div class="bar-value your-best-value">
                                        {{ savedStats ? savedStats.blocksUsed : '?' }}
                                    </div>
                                </div>
                                <div class="bar-wrapper">
                                    <div class="stat-bar-container">
                                        <div
                                            v-if="target"
                                            class="stat-bar our-best-bar"
                                            :style="{
                                                height: `${getBlocksPercentage(target.blocksUsed)}%`,
                                            }"
                                        ></div>
                                    </div>
                                    <div class="bar-value our-best-value">
                                        {{ target ? target.blocksUsed : '?' }}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Cycles -->
                        <div class="stat-row">
                            <div class="stat-label">
                                <T textKey="board.cycles" />
                            </div>
                            <div class="stat-bars">
                                <div class="bar-wrapper">
                                    <div class="stat-bar-container">
                                        <div
                                            class="stat-bar this-bar"
                                            :style="{
                                                height: `${getCyclesPercentage(cyclesCount)}%`,
                                            }"
                                        ></div>
                                    </div>
                                    <div class="bar-value this-value">{{ cyclesCount }}</div>
                                </div>
                                <div class="bar-wrapper">
                                    <div class="stat-bar-container">
                                        <div
                                            v-if="savedStats"
                                            class="stat-bar your-best-bar"
                                            :style="{
                                                height: `${getCyclesPercentage(savedStats.cycles)}%`,
                                            }"
                                        ></div>
                                    </div>
                                    <div class="bar-value your-best-value">
                                        {{ savedStats ? savedStats.cycles : '?' }}
                                    </div>
                                </div>
                                <div class="bar-wrapper">
                                    <div class="stat-bar-container">
                                        <div
                                            v-if="target"
                                            class="stat-bar our-best-bar"
                                            :style="{
                                                height: `${getCyclesPercentage(target.cycles)}%`,
                                            }"
                                        ></div>
                                    </div>
                                    <div class="bar-value our-best-value">
                                        {{ target ? target.cycles : '?' }}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Max Concurrency -->
                        <div class="stat-row">
                            <div class="stat-label"><T textKey="board.maxConcurrency" /></div>
                            <div class="stat-bars">
                                <div class="bar-wrapper">
                                    <div class="stat-bar-container">
                                        <div
                                            class="stat-bar this-bar"
                                            :style="{
                                                height: `${getConcurrencyPercentage(maxBirdConcurrency)}%`,
                                            }"
                                        ></div>
                                    </div>
                                    <div class="bar-value this-value">{{ maxBirdConcurrency }}</div>
                                </div>
                                <div class="bar-wrapper">
                                    <div class="stat-bar-container">
                                        <div
                                            v-if="savedStats"
                                            class="stat-bar your-best-bar"
                                            :style="{
                                                height: `${getConcurrencyPercentage(savedStats.maxConcurrency)}%`,
                                            }"
                                        ></div>
                                    </div>
                                    <div class="bar-value your-best-value">
                                        {{ savedStats ? savedStats.maxConcurrency : '?' }}
                                    </div>
                                </div>
                                <div class="bar-wrapper">
                                    <div class="stat-bar-container">
                                        <div
                                            v-if="target"
                                            class="stat-bar our-best-bar"
                                            :style="{
                                                height: `${getConcurrencyPercentage(target.maxConcurrency)}%`,
                                            }"
                                        ></div>
                                    </div>
                                    <div class="bar-value our-best-value">
                                        {{ target ? target.maxConcurrency : '?' }}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="stats-subtitle">
                        <T textKey="board.lessIsBetter" />
                    </div>

                    <div class="stats-hint">
                        <i class="bi-lightbulb-fill"></i>
                        <T textKey="board.futureBlocksHint" />
                    </div>
                </div>

                <div v-if="unlocksLevels && unlocksLevels.length > 0" class="unlock-section">
                    <p><T textKey="board.unlockedLevels" />:</p>
                    <div class="unlocked-items">
                        <span class="badge" v-for="level in unlocksLevels" :key="level">{{
                            level
                        }}</span>
                    </div>
                </div>
                <div
                    v-if="unlocksInstructions && unlocksInstructions.length > 0"
                    class="unlock-section"
                >
                    <p><T textKey="board.unlockedBlocks" />:</p>
                    <div class="unlocks-instructions">
                        <template
                            v-for="(instructionCode, index) in unlocksInstructions"
                            :key="index"
                        >
                            <Instruction
                                v-if="
                                    store.instructions[instructionCode] &&
                                    store.instructions[instructionCode].symbol &&
                                    store.instructions[instructionCode].name &&
                                    store.instructions[instructionCode].description
                                "
                                v-bind="store.instructions[instructionCode]"
                                unlocked
                                class="unlocked-instruction"
                            />
                        </template>
                    </div>
                </div>
                <div v-if="unlocksSpeed" class="unlock-section speed-unlock">
                    <p><T textKey="board.unlockedSpeed" />:</p>
                    <div class="speed-unlock-badge">
                        <i
                            :class="
                                unlocksSpeed === 'play'
                                    ? 'bi-play-fill'
                                    : unlocksSpeed === 'fast'
                                      ? 'bi-skip-forward-fill'
                                      : 'bi-lightning-fill'
                            "
                        />
                        <span>{{
                            unlocksSpeed === 'play'
                                ? $t('board.playSpeed')
                                : unlocksSpeed === 'fast'
                                  ? $t('board.fastSpeed')
                                  : $t('board.turboSpeed')
                        }}</span>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="primary-btn" @click="handleLevelCompletedNavigation">OK</button>
            </div>
        </div>
    </vue-final-modal>

    <!-- Block Selection Pop-up -->
    <vue-final-modal
        v-model="showBlockSelectionModal"
        class="modal-container"
        content-class="modal-content"
    >
        <div class="block-selection-popup" @keydown="handleModalKeyboard">
            <div class="modal-header">
                <h2>
                    <T textKey="board.selectBlock" />
                </h2>
            </div>
            <div class="modal-body">
                <div class="search-container">
                    <input
                        ref="blockSearchInput"
                        v-model="blockSearchQuery"
                        type="text"
                        class="block-search-input"
                        :placeholder="$t('board.searchBlocks')"
                        @keydown="handleModalInputKeyboard"
                        @input="handleSearchInput"
                    />
                </div>
                <div
                    v-if="filteredInstructionsForSelection.length > 0"
                    ref="blockSelectionGrid"
                    class="block-selection-grid"
                >
                    <div
                        v-for="(instruction, index) in filteredInstructionsForSelection"
                        :key="instruction.name"
                        class="block-selection-item"
                        role="button"
                        :aria-label="instruction.name"
                        tabindex="0"
                        @focus="highlightedBlockIndex = index"
                        :class="{ 'highlighted-block': index === highlightedBlockIndex }"
                        @click="selectBlock(instruction)"
                    >
                        <Instruction
                            v-if="instruction.symbol && instruction.name && instruction.description"
                            v-bind="instruction"
                            unlocked
                            class="selection-instruction"
                        />
                    </div>
                </div>
                <p v-else class="empty-message">
                    <T textKey="board.noBlocksAvailable" />
                </p>
            </div>
            <div class="modal-footer">
                <button class="secondary-btn" @click="closeBlockSelectionModal">
                    <T textKey="board.cancel" />
                </button>
            </div>
        </div>
    </vue-final-modal>

    <div class="game-layout" :class="{ 'wiki-mode': wikiMode }">
        <SkyScene v-if="!wikiMode" />
        <header v-if="!wikiMode" class="game-header">
            <button class="home-button" @click="$router.push('/')" :aria-label="$t('menu.levels')">
                <i class="bi-chevron-left" /> <span>{{ $t('menu.levels') }}</span>
            </button>
            <div v-if="name" class="mission">
                <h1>
                    <span>{{ name }}</span> {{ $t(`levels.${name}.displayName`) }}
                </h1>
                <p>{{ $t(`levels.${name}.description`) }}</p>
            </div>
            <h1 v-else>{{ $t('board.title') }}</h1>
            <div class="options">
                <button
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
        <main class="game-main">
            <aside class="tools" v-if="!wikiMode">
                <template v-if="store.availableInstructions.length">
                    <div class="tool-header">
                        <h3><i class="bi-grid-fill" /> {{ $t('board.blocks') }}</h3>
                        <button
                            :disabled="birdIsLoaded || stepping || !userPlacedTiles.length"
                            @click="clearWithWarning"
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
                    <img src="/pip.svg" alt="" /><b>{{ $t('board.firstFlight') }}</b>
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
                                    selected: testCase === selectedTestCase,
                                    completed: idx in completedTestCases,
                                }"
                            >
                                {{ idx + 1 }}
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
                <div
                    class="debug-note"
                    role="status"
                    v-if="failure || marking || pausedAt"
                    :class="{ failed: failure }"
                >
                    {{
                        failure?.message ||
                        (marking ? $t('board.markHelp') : $t('board.pausedAt') + ' ' + pausedAt)
                    }}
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
                    <div v-for="(bird, i) of birds" :key="i">
                        <b>{{ $t('board.stack') }} {{ birds.length > 1 ? i + 1 : '' }}</b>
                        <transition-group name="stackies">
                            <span
                                v-for="(v, j) in bird.stack.slice().reverse()"
                                :key="bird.stack.length - j + ':' + v"
                                >{{ v }}</span
                            >
                        </transition-group>
                    </div>
                </div>
                <div v-if="!wikiMode && name && goals.length" class="targets">
                    <b><i class="bi-bullseye" /> {{ $t('board.ourBest') }}</b>
                    <span v-for="(goal, i) of goals" :key="i"
                        >{{ goal.blocksUsed }} {{ $t('board.blocksUsed') }} · {{ goal.cycles }}
                        {{ $t('board.cycles') }}</span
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
                                        visited: trail.has(address(x, y)),
                                        occupied: allTiles.some(
                                            (tile) => tile.x === x && tile.y === y,
                                        ),
                                        point: breakpoints.has(address(x, y)),
                                        crash: failure?.cell === address(x, y),
                                    }"
                                    :style="{ gridColumn: x, gridRow: y }"
                                    @click.stop="togglePoint(x, y)"
                                ></div>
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
                                        highlightedSquareX === col && highlightedSquareY === row,
                                }"
                                :style="{ 'grid-column': col, 'grid-row': row }"
                                @drop="drop(col, row, $event)"
                                @dragover="allowDrop"
                                @dragleave="removeDrop"
                                @click="handleFieldClick(col, row, $event)"
                                @mouseenter="handleMouseEnter(col, row)"
                                @mouseleave="handleMouseLeave"
                            ></div>
                        </template>
                        <template v-if="birdIsLoaded">
                            <div
                                v-for="(bird, index) in birds"
                                :key="index"
                                class="field thebird"
                                :class="bird.birdClasses"
                                :style="birdStyle(bird)"
                            >
                                <transition-group name="stackies" class="stack" tag="ul">
                                    <li
                                        v-for="(item, index) in bird.stack.slice(-3)"
                                        :key="index + ':' + item"
                                        class="field-style-F"
                                    >
                                        {{ item }}
                                    </li>
                                </transition-group>
                                <img src="/pip.svg" alt="" :class="{ flap: bird.flappingImage }" />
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
                        </div>
                        <template v-for="(levelTile, index) in allTiles" :key="index">
                            <Instruction
                                v-if="levelTile.symbol && levelTile.name && levelTile.description"
                                :symbol="levelTile.symbol as string"
                                :name="levelTile.name as string"
                                :description="levelTile.description as string"
                                :x="levelTile.x"
                                :y="levelTile.y"
                                :state="
                                    levelTile.name === 'DOOR' || levelTile.name === 'CALL'
                                        ? null
                                        : levelTile.state
                                "
                                :instructionClass="(levelTile.instructionClass as string) || 'A'"
                                :outgoingDirections="
                                    (levelTile.outgoingDirections as Direction[]) || undefined
                                "
                                unlocked
                                :userPlaced="!birdIsLoaded && levelTile.userPlaced"
                                :draggable="!birdIsLoaded && levelTile.userPlaced"
                                @click="editPlaced(levelTile)"
                                :highlighted="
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
import { ref, computed, onMounted, onBeforeUnmount, getCurrentInstance, watch, nextTick } from 'vue'
import { targetsFor, starsFor, type Target } from '../scoring'
import { sleep, oppositeDirection } from '../util'
import { useStore, type LevelStats } from '../store'
import { shallowRef, toRaw } from 'vue'
import { useRouter } from 'vue-router'
import Instruction from './Instruction.vue'
import SkyScene from './SkyScene.vue'
import { useToast } from 'vue-toastification'
import cloneDeep from 'lodash/cloneDeep'
import { VueFinalModal } from 'vue-final-modal'
import * as sounds from '../sounds'

defineOptions({
    name: 'GameBoard',
})

const toast = useToast()
const router = useRouter()
const instance = getCurrentInstance()

type Direction = 'up' | 'down' | 'left' | 'right'

interface Bird {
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
const selectedFieldX = ref<number | null>(null)
const selectedFieldY = ref<number | null>(null)
const highlightedSquareX = ref<number | null>(null)
const highlightedSquareY = ref<number | null>(null)
const highlightSource = ref<'mouse' | 'keyboard' | null>(null)
const modalJustClosed = ref(false)
const highlightedBlockIndex = ref(0)
const blockSearchQuery = ref('')
const blockSearchInput = ref<HTMLInputElement | null>(null)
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
const target = computed(
    () =>
        goals.value
            .slice()
            .sort((a, b) => starsFor(runStats.value, [b]) - starsFor(runStats.value, [a]))[0],
)

const breakpoints = ref(new Set<string>())
const marking = ref(false)
const pausedAt = ref('')
const failure = ref<{ cell: string; message: string } | null>(null)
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
const trail = computed(
    () =>
        new Set(
            frames.value
                .filter((f) => f.test === selectedTestCase.value)
                .flatMap((f) => f.positions),
        ),
)
function clearTrace() {
    frames.value = []
    failure.value = null
    pausedAt.value = ''
    historyOpen.value = false
}
function rewind(index = frames.value.length - 1) {
    const frame = frames.value[index]
    if (!frame || stepping.value || showLevelCompletedModal.value) return
    frames.value = frames.value.slice(0, index)
    failure.value = null
    pausedAt.value = ''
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
    if (stepping.value || birdIsLoaded.value || selectedTestCase.value === test) return
    reset()
    selectedTestCase.value = test
}
const boardStyle = computed(() => ({
    'grid-template-columns': `repeat(${props.cols}, minmax(0,1fr))`,
    'grid-template-rows': `repeat(${props.rows}, minmax(0,1fr))`,
    'aspect-ratio': `${props.cols}/${props.rows}`,
    '--ratio': props.cols / props.rows,
    '--travel':
        (activeMode.value === 'lightning' ? 0 : playing.value ? speed.value * 0.82 : 68) + 'ms',
}))
const ultraFastButtonUnlocked = computed(() => store.availableSpeeds.includes('turbo'))
const fastButtonUnlocked = computed(() => store.availableSpeeds.includes('fast'))
// Get user's saved stats from localStorage for this level
const savedStats = computed(() => {
    if (!props.name) return null
    return store.levelStats[props.name] || null
})

// Calculate percentages for bar graphs (lower is better for cycles and blocks)
const getCyclesPercentage = (value: number) => {
    const values = [cyclesCount.value, 10] // Start with current and min height
    if (savedStats.value) values.push(savedStats.value.cycles)
    if (target.value) values.push(target.value.cycles)
    const max = Math.max(...values)
    if (max === 0) return 100 // Avoid division by zero
    return (value / max) * 100
}

const getBlocksPercentage = (value: number) => {
    const values = [userPlacedTiles.value.length, 5] // Start with current and min height
    if (savedStats.value) values.push(savedStats.value.blocksUsed)
    if (target.value) values.push(target.value.blocksUsed)
    const max = Math.max(...values)
    if (max === 0) return 100 // Avoid division by zero
    return (value / max) * 100
}

const getConcurrencyPercentage = (value: number) => {
    const values = [maxBirdConcurrency.value, 5] // Start with current and min height
    if (savedStats.value) values.push(savedStats.value.maxConcurrency)
    if (target.value) values.push(target.value.maxConcurrency)
    const max = Math.max(...values)
    if (max === 0) return 100 // Avoid division by zero
    return (value / max) * 100
}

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

const availableInstructionsForSelection = computed(() => {
    return store.availableInstructions
})

const filteredInstructionsForSelection = computed(() => {
    if (!blockSearchQuery.value.trim()) {
        return availableInstructionsForSelection.value
    }
    const query = blockSearchQuery.value.toLowerCase().trim()
    return availableInstructionsForSelection.value.filter((instruction) => {
        if (!instruction.name) return false
        return instruction.name.toLowerCase().includes(query)
    })
})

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
    blockSearchQuery.value = ''
    highlightedBlockIndex.value = 0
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

// Watch for modal opening and focus the search input immediately
watch(showBlockSelectionModal, (isOpen) => {
    if (isOpen) {
        // Try multiple times with increasing delays to overcome modal library focus management
        nextTick(() => {
            focusSearchInput()
            setTimeout(() => focusSearchInput(), 100)
            setTimeout(() => focusSearchInput(), 250)
            setTimeout(() => focusSearchInput(), 400)
        })
    }
})

const focusSearchInput = () => {
    const input = blockSearchInput.value
    if (input && input.offsetParent !== null) {
        // Check if input is visible before focusing
        try {
            // Use requestAnimationFrame to ensure DOM is ready
            requestAnimationFrame(() => {
                if (input && input.offsetParent !== null) {
                    input.focus({ preventScroll: true })
                    // Select all text for immediate typing
                    if (input.setSelectionRange) {
                        input.setSelectionRange(0, input.value.length)
                    }
                }
            })
        } catch {
            // Ignore focus errors
        }
    }
}

const blockSelectionGrid = ref<HTMLElement | null>(null)

const handleSearchInput = () => {
    // Reset highlight to first block when search changes
    highlightedBlockIndex.value = 0
}

const handleModalInputKeyboard = (event: KeyboardEvent) => {
    // Handle arrow keys and Enter in the input field
    if (
        event.key === 'ArrowUp' ||
        event.key === 'ArrowDown' ||
        event.key === 'ArrowLeft' ||
        event.key === 'ArrowRight' ||
        event.key === 'Enter'
    ) {
        handleModalKeyboard(event)
    }
}

const handleModalKeyboard = (event: KeyboardEvent) => {
    if (!showBlockSelectionModal.value || (event.target as HTMLElement).closest('button')) return

    const filtered = filteredInstructionsForSelection.value
    if (filtered.length === 0) {
        return
    }

    switch (event.key) {
        case 'Enter':
            event.preventDefault()
            event.stopPropagation()
            // Select the highlighted block
            if (highlightedBlockIndex.value >= 0 && highlightedBlockIndex.value < filtered.length) {
                const block = filtered[highlightedBlockIndex.value]
                if (block) {
                    selectBlock(block)
                }
            }
            break
        case 'ArrowUp':
            event.preventDefault()
            event.stopPropagation()
            moveModalHighlight('up')
            break
        case 'ArrowDown':
            event.preventDefault()
            event.stopPropagation()
            moveModalHighlight('down')
            break
        case 'ArrowLeft':
            event.preventDefault()
            event.stopPropagation()
            moveModalHighlight('left')
            break
        case 'ArrowRight':
            event.preventDefault()
            event.stopPropagation()
            moveModalHighlight('right')
            break
    }
}

const moveModalHighlight = (direction: 'up' | 'down' | 'left' | 'right') => {
    const filtered = filteredInstructionsForSelection.value
    if (filtered.length === 0) {
        return
    }

    // Calculate current number of columns dynamically
    let cols = 2
    if (blockSelectionGrid.value) {
        const computedStyle = window.getComputedStyle(blockSelectionGrid.value)
        const gridTemplateColumns = computedStyle.getPropertyValue('grid-template-columns')
        cols = gridTemplateColumns.split(' ').length
    }

    const rows = Math.ceil(filtered.length / cols)
    const currentRow = Math.floor(highlightedBlockIndex.value / cols)
    const currentCol = highlightedBlockIndex.value % cols

    let newRow = currentRow
    let newCol = currentCol

    switch (direction) {
        case 'up':
            newRow = currentRow > 0 ? currentRow - 1 : rows - 1
            break
        case 'down':
            newRow = currentRow < rows - 1 ? currentRow + 1 : 0
            break
        case 'left':
            newCol = currentCol > 0 ? currentCol - 1 : cols - 1
            break
        case 'right':
            newCol = currentCol < cols - 1 ? currentCol + 1 : 0
            break
    }

    let newIndex = newRow * cols + newCol

    // Handle cases where the new row might have fewer columns than the previous one
    if (newIndex >= filtered.length) {
        newIndex = filtered.length - 1
    }

    highlightedBlockIndex.value = Math.max(0, newIndex)
}

const closeBlockSelectionModal = () => {
    showBlockSelectionModal.value = false
    selectedFieldX.value = null
    selectedFieldY.value = null
    blockSearchQuery.value = ''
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

const handleLevelCompletedNavigation = () => {
    showLevelCompletedModal.value = false
    // Reset the board now that user has dismissed the modal
    reset()
    const availableLevels = store.availableLevels
    if (availableLevels.length === 1 && availableLevels[0]?.name) {
        // Navigate directly to the single available level
        router.push({ path: `/level/${availableLevels[0].name}` })
    } else {
        // Navigate to main page and scroll to levels section
        router.push({ path: '/' }).then(() => {
            nextTick(() => {
                // Use setTimeout to ensure DOM is fully rendered
                setTimeout(() => {
                    const levelsSection = document.querySelector('#levels-section')
                    if (levelsSection) {
                        levelsSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }
                }, 100)
            })
        })
    }
}

const handleEscapeKey = (event: KeyboardEvent) => {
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
        marking.value = false
        brush.value = ''
        if (showBlockSelectionModal.value) {
            closeBlockSelectionModal()
        }
        if (showLevelCompletedModal.value) {
            handleLevelCompletedNavigation()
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
            playButton()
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

function spawnBird(start = allTiles.value.find((t) => t.name === 'STRT')) {
    if (!start) throw new Error('Missing start tile')
    const directions = start.outgoingDirections as Direction[] | undefined
    birds.value.push({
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
            translate: `calc(${(entity.x ?? 1) - 1} * (100% + var(--gap))) calc(${(entity.y ?? 1) - 1} * (100% + var(--gap)))`,
        }
    }
    return {
        'grid-column': entity.x ?? undefined,
        'grid-row': entity.y ?? undefined,
        display: 'grid',
    }
}

const drop = (x: number, y: number, event: DragEvent) => {
    event.preventDefault()
    if (birdIsLoaded.value) {
        return
    }
    const target = event.target as HTMLElement
    target.classList.remove('droppable')
    if (!event.dataTransfer || !isFieldEmpty(x, y) || stepping.value || props.wikiMode) return
    const instructionCode = event.dataTransfer.getData('text')
    const instruction = store.availableInstructionsMap[instructionCode]
    if (!instruction) return

    const deleteX = parseInt(event.dataTransfer.getData('deleteX'))
    const deleteY = parseInt(event.dataTransfer.getData('deleteY'))
    if (deleteX && deleteY) {
        userPlacedTiles.value = userPlacedTiles.value.filter(
            (item) => !(item.x === deleteX && item.y === deleteY),
        )
        sounds.playSoundBlockMove()
    }
    if (instruction && instruction.symbol && instruction.name && instruction.description) {
        userPlacedTiles.value.push({
            ...instruction,
            x,
            y,
            userPlaced: true,
            state: null,
        } as Tile)
        sounds.playSoundBlockPlace()
    }
    completedTestCases.value = {}
    saveBoardToLocalStorage()
}

const allowDrop = (event: DragEvent) => {
    if (birdIsLoaded.value) {
        return
    }
    const target = event.target as HTMLElement
    target.classList.add('droppable')
    event.preventDefault()
}

const removeDrop = (event: DragEvent) => {
    const target = event.target as HTMLElement
    target.classList.remove('droppable')
}

const deletePlacedInstruction = (placedInstruction: Tile) => {
    if (birdIsLoaded.value) {
        return
    }
    sounds.playSoundBlockRemove()
    userPlacedTiles.value = userPlacedTiles.value.filter((item) => item !== placedInstruction)
    completedTestCases.value = {}
    saveBoardToLocalStorage()
}
const moveBird = (bird: Bird, distance = 1): Promise<void> | void => {
    if (bird.x === null || bird.y === null) return
    const [xDiff, yDiff] = getXYDiff(bird.direction)
    const newX = bird.x + xDiff * distance
    const newY = bird.y + yDiff * distance

    // Check if new position is valid
    if (newX <= 0 || newY <= 0 || newX > props.cols || newY > props.rows) {
        // Bird stays at current position (last valid square before going out of bounds)
        // Clamp position to valid grid bounds to prevent CSS grid issues
        bird.x = Math.max(1, Math.min(bird.x || 1, props.cols || 1))
        bird.y = Math.max(1, Math.min(bird.y || 1, props.rows || 1))
        bird.birdClasses.length = 0
        bird.birdClasses.push(toRaw(bird.direction))
        return dieBird('errors.outOfBoard', bird)
    }

    // Check for wall
    for (const tile of allTiles.value) {
        if (tile.name === 'DOOR' && !tile.state && tile.x === newX && tile.y === newY) {
            return dieBird('errors.lockedDoor', bird, undefined, address(newX, newY))
        }
        if (tile.name === 'BLCK' && tile.x === newX && tile.y === newY) {
            // Bird stays at current position (last valid square before wall)
            // Don't move the bird, just update visual state and die
            bird.birdClasses.length = 0
            bird.birdClasses.push(toRaw(bird.direction))
            return dieBird('errors.hitWall', bird, undefined, address(newX, newY))
        }
    }

    // Move bird
    bird.x = newX
    bird.y = newY
    bird.birdClasses.length = 0
    bird.birdClasses.push(toRaw(bird.direction))

    // Check for ghost collision
    for (const creep of loadedCreeps.value) {
        if (creep.x === bird.x && creep.y === bird.y) {
            return dieBird('errors.ghostCaught', bird)
        }
    }
}

const dieBird = async (
    message: string,
    bird: Bird,
    params?: Record<string, string | number>,
    cell = birdCell(bird),
) => {
    if (disposed || stopping) return
    shouldStopPlaying.value = true
    pendingSteps.value = 0
    await sleep(0.5 * speed.value)
    sounds.playSoundDeath()
    bird.birdClasses.push('dead')
    await sleep(350)
    if (disposed || stopping) return
    if (!props.wikiMode) {
        const $tr = instance?.proxy?.$tr
        const translatedMessage =
            $tr && params ? $tr(message, params) : $tr ? $tr(message) : message
        failure.value = { cell, message: translatedMessage }
    }
    reset(false, true)

    // In wiki mode, emit event and automatically restart after error
    if (props.wikiMode && props.active) {
        emit('birdDied')
        restartWiki(1000)
    }
}

const isTestCaseEqual = (a: TestCase | null | undefined, b: TestCase | null | undefined) => {
    if (!a && !b) return true
    if (!a || !b) return false
    // Compare input arrays
    if (a.input.length !== b.input.length) return false
    for (let i = 0; i < a.input.length; i++) {
        if (a.input[i] !== b.input[i]) return false
    }
    // Compare finalStack arrays
    if (a.finalStack.length !== b.finalStack.length) return false
    for (let i = 0; i < a.finalStack.length; i++) {
        if (a.finalStack[i] !== b.finalStack[i]) return false
    }
    return true
}

const finish = () => {
    if (disposed || stopping) return

    let allLevelsFinished = true
    let nextTestCase: TestCase | null = null

    if (props.validation) {
        for (const testCaseIndex in props.validation) {
            if (
                isTestCaseEqual(props.validation[parseInt(testCaseIndex)], selectedTestCase.value)
            ) {
                completedTestCases.value[parseInt(testCaseIndex)] = true
                if (!props.wikiMode) {
                    const $tr = instance?.proxy?.$tr
                    const translatedMessage = $tr
                        ? $tr('board.testCaseDone', {
                              testCaseIndex: parseInt(testCaseIndex) + 1,
                          })
                        : `Test case ${parseInt(testCaseIndex) + 1} done!`
                    toast.info(translatedMessage)
                }
            }
        }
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
            // Don't reset in normal mode - keep bird visible until user clicks OK
            if (props.name) {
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
        selectedTestCase.value = nextTestCase
    }
}
function togglePlayback(mode: 'regular' | 'fast' | 'lightning') {
    if (disposed || stopping || showLevelCompletedModal.value) return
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
            if (!playing.value) {
                pendingSteps.value--
                sounds.playSoundSpeedStep()
            }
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
        for (const start of allTiles.value.filter((t) => t.name === 'STRT')) spawnBird(start)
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
    // New birds join on the next cycle. Removing one cannot skip its sibling.
    for (const bird of [...birds.value]) {
        if (disposed || stopping || !birds.value.includes(bird)) return
        let instruction: Tile | null = null
        for (const tile of allTiles.value) {
            if (bird.x !== null && bird.y !== null && tile.x === bird.x && tile.y === bird.y) {
                instruction = tile
                break
            }
        }
        let shouldMove: string | void = undefined
        // If this is the first step (just spawned), don't execute instruction on start tile
        const isFirstStep =
            birds.value.length > 0 &&
            input.value.length === originalInput.value.length &&
            instruction?.name === 'STRT'

        // Play sound immediately when bird is at the block (fire and forget, don't await)
        if (!isFirstStep && instruction && instruction.name) {
            sounds.playSoundForInstruction(instruction.name).catch(() => {
                // Ignore sound errors
            })
        }

        if (!isFirstStep && instruction && instruction.execute) {
            shouldMove = await instruction.execute(
                bird,
                {
                    input: input.value,
                    speed: speed.value,
                    finish,
                    dieBird,
                    spawnBird,
                    allTiles: allTiles.value,
                    selectedTestCase: selectedTestCase.value,
                    birds: birds.value,
                    removeBird,
                },
                instruction,
            )
        }
        if (disposed || stopping || showLevelCompletedModal.value || !birds.value.length) return
        if (!birds.value.includes(bird)) continue
        if (shouldMove === 'SKIP') {
            // PRTI/PRTO already teleported the bird, so skip moveBird
            await sleep(2 * speed.value)
            if (!disposed && !stopping) await moveBird(bird)
        } else if (shouldMove === 'JUMP') {
            // Validate the landing with the same collision rules as a regular move.
            await moveBird(bird, 2)
        } else if (!birdIsLoaded.value) {
            break
        } else if (birdIsLoaded.value && shouldMove !== 'NOMOVE') {
            await moveBird(bird)
        }
    }

    // Sleep after movement so next step waits before executing the new tile
    if (!shouldStopPlaying.value) {
        await sleep(playing.value ? speed.value : 75)
    }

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
            }
        }
        for (const bird of birds.value) {
            if (bird.x === creep.x && bird.y === creep.y) {
                await dieBird('errors.ghostCaught', bird)
                return
            }
        }
    }
}

const resetButton = async () => {
    shouldStopPlaying.value = true
    activeMode.value = null
    stopping = true
    pendingSteps.value = 0
    while (stepping.value) await sleep(10)
    reset()
    stopping = false
}

const reset = (keepStats = false, keepFailure = false) => {
    if (!keepStats && !keepFailure) clearTrace()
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

const clearWithWarning = () => {
    const $tr = instance?.proxy?.$tr
    const message = $tr ? $tr('board.resetConfirm') : 'board.resetConfirm'
    if (confirm(message)) {
        clear()
    }
}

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
.options button:first-child {
    color: #b55c02;
}
.mission {
    text-align: center;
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
.palette button {
    padding: 0;
    aspect-ratio: 1;
    border-radius: 22%;
    max-width: 76px;
    background: none;
}
.palette button[aria-pressed='true'] {
    outline: 3px solid #2369da;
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
    --gap: 5px;
    max-width: calc(300px * var(--ratio));
    pointer-events: none;
    border-radius: 16px;
}
.wiki-mode .validation-panel {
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
    .home-button span,
    .tools .dev {
        display: none;
    }
    .game-header .options {
        gap: 6px;
    }
    .game-header .options button,
    .game-header .home-button {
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
    .playback-controls button span {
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

.thebird.dead img {
    filter: invert(1);
    height: 0;
    transition: height ease-in-out 0.5s;
}

.thebird.jumping.right {
    animation: jump-right 0.8s ease-in-out forwards;
    z-index: 101;
}

.thebird.jumping.left {
    animation: jump-left 0.8s ease-in-out forwards;
    z-index: 101;
}

.thebird.jumping.up {
    animation: jump-up 0.8s ease-in-out forwards;
    z-index: 101;
}

.thebird.jumping.down {
    animation: jump-down 0.8s ease-in-out forwards;
    z-index: 101;
}

@keyframes jump-right {
    0% {
        transform: translate(0, 0) scale(1);
    }

    50% {
        transform: translate(calc(100% + var(--spacing-md)), -50%) scale(1.15);
    }

    100% {
        transform: translate(calc(200% + 2 * var(--spacing-md)), 0) scale(1);
    }
}

@keyframes jump-left {
    0% {
        transform: translate(0, 0) scale(1);
    }

    50% {
        transform: translate(calc(-100% - var(--spacing-md)), -50%) scale(1.15);
    }

    100% {
        transform: translate(calc(-200% - 2 * var(--spacing-md)), 0) scale(1);
    }
}

@keyframes jump-up {
    0% {
        transform: translate(0, 0) scale(1);
    }

    50% {
        transform: translate(0, calc(-100% - var(--spacing-md))) scale(1.15);
    }

    100% {
        transform: translate(0, calc(-200% - 2 * var(--spacing-md))) scale(1);
    }
}

@keyframes jump-down {
    0% {
        transform: translate(0, 0) scale(1);
    }

    50% {
        transform: translate(0, calc(100% + var(--spacing-md))) scale(1.15);
    }

    100% {
        transform: translate(0, calc(200% + 2 * var(--spacing-md))) scale(1);
    }
}

.thebird.jumping {
    transition: none;
}
.thebird:has(.stack li) .stack {
    max-height: 50px;
    overflow: auto;
}
.thebird .stack:empty {
    display: none;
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
    width: 35px;
    /* Thinner stack */
    border-radius: 4px;
    background-color: rgba(51, 51, 51, 0.9);
    color: white;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    z-index: 10001;
    overflow: hidden;
}

.stack li {
    display: block;
    border-radius: 2px;
    text-align: center;
    margin: 2px;
    font-size: 14px;
    /* Smaller font for smaller width */
    font-weight: bold;
    padding: 2px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.15);
    transition:
        background-color 0.2s,
        transform 0.2s;
}

.stack li:last-child {
    border-bottom: none;
    /* Highlight the top of stack (last item = most recently pushed) */
    background: rgba(0, 123, 255, 0.4);
    box-shadow: inset 0 0 8px rgba(0, 123, 255, 0.3);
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
    transform: translateY(15px) scale(0.85);
}

.stackies-leave-to {
    opacity: 0;
    transform: translateY(10px) scale(0.85);
}

.stackies-move {
    transition: transform 0.2s ease-out;
}

.field.droppable {
    border: 3px solid var(--accent-blue);
    opacity: 0.8;
}

/* Modal Styling */
.levelfinishpopup {
    display: flex;
    flex-direction: column;
    min-height: 0;
    background: #fff;
    width: 500px;
    max-width: 90vw;
    padding: 0;
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg);
    text-align: left;
}

.modal-header {
    padding: 20px;
    border-bottom: 1px solid #eee;
    background: #f9f9f9;
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
}

.modal-header h2 {
    margin: 0;
    font-size: 1.5rem;
    color: var(--accent-green);
}

.modal-body {
    overflow-y: auto;
    padding: 20px;
}

.modal-footer {
    padding: 20px;
    border-top: 1px solid #eee;
    text-align: right;
}

.unlock-section {
    margin-bottom: 20px;
}

.unlock-section p {
    font-weight: bold;
    color: var(--heading-color);
}

.stats-section {
    margin-bottom: 25px;
    padding: 15px;
    background: var(--background-color);
    border-radius: 8px;
    border: 2px solid var(--accent-color);
}

.stats-section h3 {
    margin: 0 0 10px 0;
    color: var(--heading-color);
    font-size: 18px;
}

.stats-subtitle {
    font-size: 11px;
    color: var(--text-color);
    opacity: 0.7;
    margin-top: 10px;
    margin-bottom: 10px;
    text-align: center;
}

.stats-list {
    display: flex;
    flex-direction: column;
    gap: 20px;
    margin-bottom: 0;
}

.stat-header-row {
    display: flex;
    align-items: center;
    gap: 20px;
    margin-bottom: -5px;
}

.stat-header-row .stat-bars {
    height: auto;
    align-items: center;
}

.stat-row {
    display: flex;
    align-items: center;
    gap: 20px;
}

.stat-label {
    font-weight: 600;
    color: var(--heading-color);
    font-size: 14px;
    min-width: 120px;
    text-align: left;
}

.stat-bars {
    display: flex;
    gap: 20px;
    align-items: flex-end;
    height: 100px;
    flex: 1;
}

.bar-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    flex: 1;
}

.stat-bar-container {
    width: min(60px, 100%);
    height: 80px;
    background: var(--tile-bg);
    border-radius: 6px;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    overflow: hidden;
    position: relative;
}

@media (max-width: 520px) {
    .stat-header-row,
    .stat-row,
    .stat-bars {
        gap: 6px;
    }

    .stat-label {
        min-width: 0;
        flex: 0 0 32%;
    }

    .bar-wrapper {
        min-width: 0;
        overflow-wrap: anywhere;
    }
}

.stat-bar {
    width: 100%;
    border-radius: 6px 6px 0 0;
    transition: height 0.8s ease-out;
    min-height: 2px;
}

.this-bar {
    background: linear-gradient(180deg, #4a90e2 0%, #357abd 100%);
}

.your-best-bar {
    background: linear-gradient(180deg, #f5a623 0%, #d68910 100%);
}

.our-best-bar {
    background: linear-gradient(180deg, #50c878 0%, #3aa05f 100%);
}

.bar-value {
    font-weight: 700;
    font-size: 16px;
    margin-top: 5px;
}

.this-value {
    color: #4a90e2;
}

.your-best-value {
    color: #f5a623;
}

.our-best-value {
    color: #50c878;
}

.header-label {
    font-size: 13px;
    font-weight: 600;
    color: var(--heading-color);
    text-align: center;
    margin-bottom: 10px;
}

.bar-label {
    font-size: 12px;
    color: var(--text-color);
    margin-top: 5px;
    white-space: nowrap;
}

.stats-hint {
    margin-top: 15px;
    padding: 12px;
    background: rgba(255, 193, 7, 0.1);
    border-left: 3px solid #ffc107;
    border-radius: 4px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 13px;
    color: var(--text-color);
}

.stats-hint i {
    color: #ffc107;
    font-size: 16px;
}

.unlocked-items {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
}

.badge {
    background: var(--accent-color);
    color: #fff;
    padding: 4px 8px;
    border-radius: 4px;
    font-weight: bold;
}

.unlocks-instructions {
    display: flex;
    flex-wrap: wrap;
    gap: 15px;
}

.speed-unlock-badge {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 12px;
    color: white;
    font-size: 18px;
    font-weight: bold;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
    animation: speedUnlockPulse 0.6s ease-out;
}

.speed-unlock-badge i {
    font-size: 28px;
}

@keyframes speedUnlockPulse {
    0% {
        transform: scale(0.9);
        opacity: 0;
    }
    50% {
        transform: scale(1.05);
    }
    100% {
        transform: scale(1);
        opacity: 1;
    }
}

.unlocked-instruction {
    width: 80px;
    flex-shrink: 0;
}

.primary-btn {
    background: var(--primary-color);
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: var(--radius-sm);
    font-size: 1rem;
    cursor: pointer;
}

.primary-btn:hover {
    background: var(--primary-hover);
}

/* Block Selection Modal */
.block-selection-popup {
    display: flex;
    flex-direction: column;
    background: #fff;
    width: 600px;
    max-width: 90vw;
    max-height: 80vh;
    padding: 0;
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg);
    text-align: left;
}

.search-container {
    padding: 15px;
    border-bottom: 1px solid #eee;
}

.block-search-input {
    width: 100%;
    padding: 10px 15px;
    border: 1px solid #ddd;
    border-radius: var(--radius-sm);
    font-size: 1rem;
    font-family: var(--font-main);
    outline: none;
    transition: border-color 0.2s;
}

.block-search-input:focus {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
}

.block-selection-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
    gap: 15px;
    padding: 10px;
    max-height: 50vh;
    overflow-y: auto;
}

.block-selection-item {
    cursor: pointer;
    transition:
        transform 0.2s,
        box-shadow 0.2s,
        outline 0.2s;
    border-radius: 4px;
}

.block-selection-item:hover {
    transform: translateY(-2px);
}

.block-selection-item.highlighted-block {
    outline: 4px solid #0066ff;
    outline-offset: 2px;
    box-shadow:
        0 0 0 3px rgba(0, 102, 255, 0.4),
        0 0 15px rgba(0, 102, 255, 0.6);
    z-index: 1;
    position: relative;
}

.block-selection-item .selection-instruction {
    width: 100%;
}

.secondary-btn {
    background: #f0f0f0;
    color: #333;
    border: 1px solid #ddd;
    padding: 10px 20px;
    border-radius: var(--radius-sm);
    font-size: 1rem;
    cursor: pointer;
}

.secondary-btn:hover {
    background: #e0e0e0;
    border-color: #bbb;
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
.debug-note.failed {
    color: #b22b39;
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
.trace.point::after,
.trace.crash::after {
    content: '';
    position: absolute;
    inset: 72% 42% 12%;
    background: #4379f3;
    border-radius: 100%;
    box-shadow: 0 0 0 3px #fff9;
}
.trace.point::after,
.trace.crash::after {
    background: #f54454;
    inset: -4% auto auto -4%;
    width: 26%;
    height: 26%;
}
.trace.crash {
    outline: 3px solid #f54454;
    background: #ff43532e;
}
.trace.crash::after {
    content: '×';
    color: white;
    display: grid;
    place-items: center;
    font: bold 16px/1 sans-serif;
}
.live-stacks span {
    padding: 3px 8px;
    border-radius: 7px;
    background: #d6e5ff;
    color: #194870;
    font-weight: bold;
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
.trace.visited {
    box-shadow: inset 0 0 0 2px #5399f555;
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
