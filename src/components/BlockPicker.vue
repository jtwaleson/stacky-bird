<template>
    <section
        class="picker"
        :class="{ small: store.availableInstructions.length <= 4 }"
        aria-labelledby="picker-title"
        @keydown="navigate"
    >
        <header>
            <h2 id="picker-title"><i class="bi-grid-fill" />{{ $t('board.selectBlock') }}</h2>
            <button
                type="button"
                class="close"
                :aria-label="$t('board.cancel')"
                @click="$emit('cancel')"
            >
                <i class="bi-x-lg" />
            </button>
        </header>
        <label class="search">
            <i class="bi-search" />
            <input
                ref="search"
                v-model="query"
                type="search"
                autocomplete="off"
                :aria-label="$t('board.searchBlocks')"
                :placeholder="$t('board.searchBlocks')"
                @input="index = 0"
            />
        </label>
        <div class="choices" ref="grid" v-if="choices.length">
            <button
                type="button"
                v-for="(op, i) in choices"
                :key="op.name"
                :aria-label="op.name"
                :aria-description="$t(op.description)"
                :class="{ active: i === index }"
                @focus="index = i"
                @pointermove="index = i"
                @click="$emit('choose', op)"
            >
                <Instruction v-bind="op" unlocked />
            </button>
        </div>
        <p aria-live="polite">
            <template v-if="choices[index]"
                ><i class="bi-info-circle-fill" /> {{ $t(choices[index].description) }}</template
            >
            <template v-else>{{ $t('board.noBlocksAvailable') }}</template>
        </p>
    </section>
</template>
<script setup lang="ts">
import { computed, getCurrentInstance, ref } from 'vue'
import { useStore } from '../store'
import Instruction from './Instruction.vue'

const store = useStore()
const instance = getCurrentInstance()
const emit = defineEmits<{
    choose: [op: (typeof store.availableInstructions)[number]]
    cancel: []
}>()
const grid = ref<HTMLElement>()
const search = ref<HTMLInputElement>()
const query = ref('')
const index = ref(0)
const choices = computed(() => {
    const word = query.value.trim().toLowerCase()
    return store.availableInstructions.filter(
        (op) =>
            !word ||
            op.name?.toLowerCase().includes(word) ||
            instance?.proxy?.$t(op.description).toLowerCase().includes(word),
    )
})

function focusSearch() {
    if (window.matchMedia('(pointer: fine)').matches) search.value?.focus({ preventScroll: true })
}
defineExpose({ focusSearch })

function navigate(event: KeyboardEvent) {
    const target = event.target as HTMLElement
    if (
        target.closest('.close') ||
        event.isComposing ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
    )
        return
    if (event.key === 'Enter' && target === search.value) {
        event.preventDefault()
        event.stopPropagation()
        const op = choices.value[index.value]
        if (op) emit('choose', op)
        return
    }
    if (!grid.value || !event.key.startsWith('Arrow')) return
    const columns = getComputedStyle(grid.value)
        .gridTemplateColumns.split(' ')
        .filter((col) => col !== '0px').length
    const steps: Record<string, number> = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -columns,
        ArrowDown: columns,
    }
    const step = steps[event.key]
    if (!step) return
    event.preventDefault()
    event.stopPropagation()
    const n = choices.value.length
    const next = (index.value + step + n) % n
    const button = grid.value.children[next] as HTMLElement
    index.value = next
    if (target !== search.value) button.focus()
    button.scrollIntoView({ block: 'nearest' })
}
</script>
<style scoped>
.picker {
    width: min(510px, 100vw - 32px);
    max-height: 86dvh;
    min-height: 0;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    background: white;
    border-radius: 28px;
    box-shadow: 0 10px 0 #10375c33;
    color: var(--heading-color);
}
.picker.small {
    width: min(390px, 100vw - 32px);
}
header,
h2,
.search,
.close {
    display: flex;
    align-items: center;
}
header {
    justify-content: space-between;
    gap: 6px;
}
h2 {
    gap: 10px;
    font-size: 1.55rem;
    padding: 0;
    margin: 0;
}
h2 i {
    font-size: 1.18rem;
    color: #285dce;
}
.close {
    background: #edf5fc;
    border-radius: 50%;
    width: 36px;
    height: 36px;
    padding: 0;
    justify-content: center;
    flex: none;
}
.close:hover {
    background: #d2e7fb;
}
.search {
    border: 2px solid #dfeefa;
    border-radius: 16px;
    padding: 9px 14px;
    gap: 10px;
    background: #f4faff;
    color: #466787;
}
.search:focus-within {
    border-color: #5b96e5;
    background: white;
}
input {
    width: 100%;
    border: 0;
    outline: 0;
    background: transparent;
    color: inherit;
    font: 700 1rem var(--font-main);
    min-width: 0;
}
input::placeholder {
    color: #55718a;
}
.choices {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(62px, 1fr));
    justify-items: center;
    gap: 14px;
    margin: 0 -4px;
    padding: 7px;
    overflow: auto;
    overscroll-behavior: contain;
}
.choices button {
    padding: 0;
    background: transparent;
    width: 100%;
    max-width: 76px;
    border-radius: 23%;
    aspect-ratio: 1;
    scroll-margin: 8px;
    transition: transform 0.15s;
}
.choices button.active {
    outline: 3px solid #21467c;
    outline-offset: 3px;
}
.choices button:hover {
    transform: translateY(-1px);
}
p {
    padding: 10px 14px;
    background: #e6f4ff;
    border-radius: 15px;
    margin: 0;
    font: 750 0.95rem/1.4 var(--font-main);
    overflow: auto;
    max-height: 24dvh;
}
p i {
    color: #285dce;
    margin-right: 5px;
}
@media (max-width: 480px) {
    .picker {
        padding: 16px;
        gap: 10px;
    }
    .choices {
        grid-template-columns: repeat(auto-fit, minmax(52px, 1fr));
        gap: 13px;
    }
    h2 {
        font-size: 1.35rem;
    }
}
@media (max-height: 450px) {
    .picker {
        padding: 12px 18px;
        gap: 7px;
        max-height: 92dvh;
    }
    h2 {
        font-size: 1.25rem;
    }
    .search,
    p {
        padding-block: 6px;
    }
}
</style>
