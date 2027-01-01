<template>
    <div class="wiki-container">
        <div class="wiki-header">
            <button class="back-btn" @click="$router.push({ path: '/' })">
                <i class="bi-arrow-left"></i> <T textKey="wiki.backToMenu" />
            </button>
            <h1><T textKey="menu.viewWiki" /></h1>
            <p class="wiki-description"><T textKey="wiki.description" /></p>
        </div>

        <div class="category-filter">
            <button
                v-for="(label, cat) in categories"
                :key="cat"
                :class="{ active: selectedCategory === cat }"
                :aria-pressed="selectedCategory === cat"
                @click="selectChapter(cat)"
            >
                {{ $t(label) }}
            </button>
        </div>

        <FlightLesson v-if="lessons['2002']" :pages="[lessons['2002']]" v-model="showStack" />
        <button class="stack-help" v-if="selectedCategory === 'stack'" @click="openStack">
            <i class="bi-layers-fill" /> {{ $t('wiki.stackHelp') }}
        </button>
        <div class="blocks-grid">
            <div
                v-for="blockDemo in filteredBlockDemos"
                :key="blockDemo.name"
                class="block-demo-card"
            >
                <div class="block-header">
                    <div class="block-title">
                        <Instruction
                            v-if="store.instructions[blockDemo.name]"
                            :symbol="store.instructions[blockDemo.name]?.symbol || ''"
                            :name="blockDemo.name"
                            :description="store.instructions[blockDemo.name]?.description || ''"
                            :instructionClass="
                                store.instructions[blockDemo.name]?.instructionClass || 'A'
                            "
                            unlocked
                            class="block-icon"
                        />
                        <div>
                            <h3>{{ blockDemo.name }}</h3>
                            <p class="block-description">
                                <T :textKey="`instructions.${blockDemo.name}`" />
                            </p>
                        </div>
                    </div>
                    <div class="header-controls">
                        <button
                            class="play-btn"
                            :aria-label="
                                (activeBlockName === blockDemo.name
                                    ? $t('board.pause')
                                    : $t('board.playSpeed')) +
                                ' ' +
                                blockDemo.name
                            "
                            @click="togglePlay(blockDemo.name)"
                        >
                            <i
                                :class="
                                    activeBlockName === blockDemo.name
                                        ? 'bi-pause-fill'
                                        : 'bi-play-fill'
                                "
                            ></i>
                        </button>
                        <div v-if="blockDemo.scenarios.length > 1" class="scenario-indicator">
                            <span
                                v-for="(_, idx) in blockDemo.scenarios"
                                :key="idx"
                                class="dot"
                                :class="{ active: (currentScenarios[blockDemo.name] ?? 0) === idx }"
                            ></span>
                        </div>
                    </div>
                </div>

                <div class="demo-board">
                    <Board
                        :key="`${blockDemo.name}-${currentScenarios[blockDemo.name]}`"
                        :cols="blockDemo.scenario.cols"
                        :rows="blockDemo.scenario.rows"
                        :levelTiles="blockDemo.scenario.tiles"
                        :validation="blockDemo.scenario.validation"
                        :name="`wiki-${blockDemo.name}-${currentScenarios[blockDemo.name] || 0}`"
                        wikiMode
                        :active="activeBlockName === blockDemo.name"
                        @finish-level="cycleScenario(blockDemo)"
                        @bird-died="cycleScenario(blockDemo)"
                    />
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import FlightLesson from './FlightLesson.vue'
import { lessons } from '../lessons'
import { chapters, blockDemos, type BlockDemo } from '../blockDemos'
import { ref, computed } from 'vue'
import { useStore } from '../store'
import Instruction from './Instruction.vue'
import Board from './Board.vue'

const store = useStore()
const selectedCategory = ref('all')

const currentScenarios = ref<Record<string, number>>({})

const activeBlockName = ref<string | null>(null)

const categories = { all: 'wiki.allBlocks', ...chapters }
const showStack = ref(false)
function togglePlay(name: string) {
    activeBlockName.value = activeBlockName.value === name ? null : name
}
function selectChapter(category: string) {
    selectedCategory.value = category
    activeBlockName.value = null
}
function openStack() {
    activeBlockName.value = null
    showStack.value = true
}

// Resolve instructions once so a pause or scenario change never resets other boards.
const examples: BlockDemo[] = blockDemos.map((demo) => ({
    ...demo,
    scenarios: demo.scenarios.map((scenario) => ({
        ...scenario,
        tiles: scenario.tiles.map((tile) => ({ ...store.instructions[tile.name], ...tile })),
    })),
}))

const filteredBlockDemos = computed(() =>
    examples
        .filter(
            (demo) => selectedCategory.value === 'all' || demo.category === selectedCategory.value,
        )
        .map((demo) => ({
            ...demo,
            scenario: demo.scenarios[currentScenarios.value[demo.name] ?? 0]!,
        })),
)

function cycleScenario(demo: BlockDemo) {
    if (demo.scenarios.length < 2) return
    currentScenarios.value[demo.name] =
        ((currentScenarios.value[demo.name] ?? 0) + 1) % demo.scenarios.length
}
</script>

<style scoped>
.wiki-container {
    min-height: 100vh;
    background: linear-gradient(#beebff, var(--bg-color) 440px);
    padding: 20px;
}

.wiki-header {
    max-width: 1140px;
    margin: 0 auto 30px;
}

.wiki-header h1 {
    font-size: 2.5rem;
    margin: 20px 0 10px;
    color: var(--heading-color);
}

.wiki-description {
    font-size: 1.1rem;
    color: var(--text-light);
    margin-bottom: 20px;
}

.back-btn {
    padding: 8px 16px;
    font-size: 1rem;
    background: white;
    border: 1px solid #ddd;
    border-radius: var(--radius-sm);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    transition: all 0.2s;
}

.back-btn:hover {
    background: #f8f8f8;
    border-color: var(--primary-color);
}

.category-filter {
    max-width: 1140px;
    margin: 0 auto 30px;
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
}

.category-filter button {
    padding: 8px 16px;
    background: white;
    border: 2px solid #e0e0e0;
    border-radius: 20px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.2s;
}

.category-filter button:hover {
    border-color: var(--primary-color);
    background: #f0f7ff;
}

.category-filter button.active {
    background: var(--primary-color);
    color: white;
    border-color: var(--primary-color);
}

.stack-help {
    display: block;
    margin: -10px auto 24px;
    background: white;
    color: #1954ca;
    box-shadow: var(--shadow-sm);
}
.blocks-grid {
    max-width: 1140px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 430px), 1fr));
    gap: 30px;
}

.block-demo-card {
    background: white;
    border-radius: var(--radius-lg);
    padding: 20px;
    box-shadow: var(--shadow-md);
    transition: transform 0.2s;
}

.block-demo-card:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-lg);
}

.block-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 20px;
}

.block-title {
    display: flex;
    gap: 15px;
    align-items: flex-start;
    flex: 1;
}

.block-icon {
    flex-shrink: 0;
}

.block-title h3 {
    margin: 0 0 5px 0;
    font-size: 1.3rem;
    color: var(--heading-color);
    font-family: var(--font-mono);
}

.block-icon {
    flex-shrink: 0;
    width: 60px;
    height: 60px;
    font-size: 0.8rem; /* Scale down text inside */
}

/* Override Instruction component styles when inside block-icon */
:deep(.block-icon.instruction) {
    width: 60px;
    height: 60px;
}

.block-description {
    margin: 0;
    color: var(--text-light);
    font-size: 0.95rem;
}

.scenario-indicator {
    display: flex;
    gap: 6px;
    padding: 5px;
}

.dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #ddd;
    transition: background 0.3s;
}

.dot.active {
    background: var(--primary-color);
}

.demo-board {
    border: none;
    border-radius: var(--radius-md);
    padding: 15px;
    background: #f1f9ff;
    min-height: 130px;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-items: center;
}

@media (max-width: 768px) {
    .blocks-grid {
        grid-template-columns: 1fr;
    }

    .wiki-header h1 {
        font-size: 2rem;
    }
}

.header-controls {
    display: flex;
    align-items: center;
    gap: 15px;
}

.play-btn {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: 1px solid #ddd;
    background: white;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.2rem;
    color: var(--primary-color);
    transition: all 0.2s;
}

.play-btn:hover {
    background: var(--primary-color);
    color: white;
    border-color: var(--primary-color);
    transform: scale(1.05);
}

.wiki-description {
    text-align: center;
}
.category-filter {
    justify-content: center;
}
.block-demo-card {
    min-width: 0;
}
.header-controls {
    flex-wrap: wrap;
    justify-content: end;
    max-width: 80px;
}
@media (max-width: 540px) {
    .wiki-container {
        padding: 12px;
    }
    .block-demo-card {
        padding: 14px;
    }
    .demo-board {
        padding: 8px 4px 14px;
    }
    .block-title {
        gap: 9px;
    }
    .header-controls {
        max-width: 48px;
    }
    .block-icon {
        width: 44px;
        height: 44px;
    }
    .scenario-indicator {
        flex-wrap: wrap;
    }
}
</style>
