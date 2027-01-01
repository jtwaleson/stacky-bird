<template>
    <div
        class="instruction-wrapper"
        :class="{ 'field-highlighted': highlighted }"
        :style="boardLocationStyle"
    >
        <div
            class="instruction"
            :class="classObject"
            :data-code="name"
            :draggable="draggable"
            @dragstart="dragstart"
            :title="translatedDescription"
            @dragend="dragend"
        >
            <img v-if="name === 'STRT'" :src="plumage.src" alt="" draggable="false" />
            <i v-else-if="name === 'FINI'" class="symbol bi-flag-fill" />
            <i v-else-if="name === 'BLCK'" class="symbol bi-bricks" />
            <i v-else-if="name && arrows[name]" :class="'symbol bi-arrow-' + arrows[name]" />
            <div v-else-if="symbol.indexOf('bi-') === -1" class="symbol">{{ symbol }}</div>
            <div v-else class="symbol"><i :class="symbol" /></div>
            <div class="code">{{ name }}</div>
            <div class="state" v-if="state !== null">{{ state }}</div>
            <div
                v-if="outgoingDirections && outgoingDirections.length > 0"
                class="direction-chevrons"
            >
                <span v-if="outgoingDirections.includes('up')" class="direction-chevron chevron-up"
                    >▲</span
                >
                <span
                    v-if="outgoingDirections.includes('down')"
                    class="direction-chevron chevron-down"
                    >▼</span
                >
                <span
                    v-if="outgoingDirections.includes('left')"
                    class="direction-chevron chevron-left"
                    >◀</span
                >
                <span
                    v-if="outgoingDirections.includes('right')"
                    class="direction-chevron chevron-right"
                    >▶</span
                >
            </div>
        </div>
    </div>
</template>
<script setup lang="ts">
import { usePlumage } from '../plumage'
import { ref, computed, getCurrentInstance } from 'vue'
import { useStore } from '../store'

const { current: plumage } = usePlumage()

type Direction = 'up' | 'down' | 'left' | 'right'

defineOptions({
    name: 'InstructionBlock',
})

const props = withDefaults(
    defineProps<{
        symbol: string
        name?: string
        description: string
        unlocked?: boolean
        x?: number | null
        y?: number | null
        draggable?: boolean
        userPlaced?: boolean
        instructionClass?: string
        state?: number | null
        highlighted?: boolean
        outgoingDirections?: Direction[]
    }>(),
    {
        x: null,
        y: null,
        instructionClass: 'A',
        state: null,
        highlighted: false,
        outgoingDirections: () => [],
    },
)

const instance = getCurrentInstance()
const store = useStore()

const translatedDescription = computed(() => {
    // Access store.locale to make this computed reactive to locale changes
    void store.locale

    const $t = instance?.proxy?.$t
    // props.description should be a translation key like "instructions.UPWD"
    return $t ? $t(props.description) : props.description
})

const draggingAway = ref(false)

const dragstart = (e: DragEvent) => {
    if (!e.dataTransfer || !props.name) return
    e.dataTransfer.setData('text', props.name)

    // The symbol, border and text use cqw. Without their own query container
    // an off-board drag image scales those dimensions against the viewport.
    const source = e.currentTarget as HTMLElement
    const size = Math.min(source.offsetWidth, 64)
    const preview = document.createElement('div')
    Object.assign(preview.style, {
        position: 'fixed',
        top: '0',
        left: '-100px',
        width: size + 'px',
        height: size + 'px',
        containerType: 'inline-size',
        overflow: 'hidden',
        pointerEvents: 'none',
    })
    const tile = source.cloneNode(true) as HTMLElement
    tile.classList.remove('userPlaced', 'draggable')
    preview.append(tile)
    document.body.append(preview)
    e.dataTransfer.setDragImage(preview, size / 2, size / 2)
    requestAnimationFrame(() => preview.remove())

    if (props.userPlaced && !e.ctrlKey) {
        e.dataTransfer.setData('deleteX', String(props.x ?? ''))
        e.dataTransfer.setData('deleteY', String(props.y ?? ''))
        draggingAway.value = true
    }
}

const dragend = () => {
    draggingAway.value = false
}

const arrows: Record<string, string> = { DOWN: 'down', UPWD: 'up', LEFT: 'left', RGHT: 'right' }

const boardLocationStyle = computed(() => {
    if (props.x !== null && props.y !== null) {
        return {
            'grid-column': props.x,
            'grid-row': props.y,
        }
    }
    return {}
})

const classObject = computed(() => {
    const result: Record<string, boolean> = {
        unlocked: props.unlocked ?? false,
        draggable: props.draggable ?? false,
        userPlaced: props.userPlaced ?? false,
        'hide-dragging': draggingAway.value,
    }
    result[`field-style-${props.instructionClass}`] = true
    return result
})
</script>
<style scoped>
.instruction-wrapper {
    position: relative;
    width: 100%;
    aspect-ratio: 1;
    container-type: inline-size;
    min-width: 0;
    align-self: center;
    z-index: 10;
}
.instruction {
    --tile: #285dce;
    --edge: #163f9c;
    --ink: #fff;
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100%;
    aspect-ratio: 1;
    background: var(--tile);
    color: var(--ink);
    box-shadow:
        inset 0 -6cqw var(--edge),
        inset 0 4cqw #ffffff69;
    border-radius: 23%;
    border: 1.6cqw solid var(--edge);
    padding-bottom: 4cqw;
    line-height: 1;
    opacity: 0.5;
    user-select: none;
    transition:
        scale 0.16s,
        translate 0.16s;
}
.instruction.unlocked {
    opacity: 1;
}
.field-style-B,
.field-style-G {
    --tile: #ffdf88;
    --ink: #753d0f;
    --edge: #efaf43;
}
.field-style-C,
.field-style-F {
    --tile: #ffcab1;
    --edge: #ff946a;
    --ink: #993622;
}
.field-style-D,
.field-style-E,
.field-style-A1 {
    --tile: #e5d7ff;
    --edge: #af8fec;
    --ink: #543694;
}
.field-style-Z {
    --tile: #537897;
    --edge: #345677;
    --ink: #e0edff;
}
[data-code='STRT'] {
    --tile: #fff2b0;
    --ink: #714304;
    --edge: #ffc446;
}
[data-code='FINI'] {
    --tile: #58d69d;
    --edge: #1ba585;
    --ink: #104e4d;
}
.symbol {
    font-weight: 900;
    font-size: 45cqw;
    line-height: 1;
    display: grid;
    place-items: center;
}
.symbol.bi-arrow-down,
.symbol.bi-arrow-left,
.symbol.bi-arrow-right,
.symbol.bi-arrow-up {
    font-size: 54cqw;
    -webkit-text-stroke: 3cqw;
}
.code {
    font: 800 16cqw/1.1 var(--font-main);
    letter-spacing: 0.03em;
    margin-top: 3cqw;
}
img {
    width: 85%;
    max-height: 68%;
    pointer-events: none;
}
.state {
    position: absolute;
    background: white;
    color: var(--heading-color);
    font: 900 28cqw var(--font-main);
    padding: 0 6cqw;
    box-shadow: 0 3px #0001;
    border-radius: 20%;
}
.direction-chevron {
    position: absolute;
    font-size: 16cqw;
}
.chevron-up {
    top: 0;
    left: 42%;
}
.chevron-down {
    bottom: 0;
    left: 42%;
}
.chevron-right {
    right: 1%;
    top: 40%;
}
.chevron-left {
    left: 1%;
    top: 40%;
}
.draggable {
    cursor: grab;
}
.draggable:hover {
    translate: 0 -2px;
    scale: 1.05;
}
.instruction.hide-dragging {
    opacity: 0.3;
}
.field-highlighted .instruction {
    outline: 2px solid white;
    outline-offset: 0;
}
.userPlaced {
    cursor: pointer;
    animation: place 0.26s cubic-bezier(0.15, 1.7, 0.45, 1);
}
@keyframes place {
    from {
        scale: 0.62;
    }
}
@container (max-width:46px) {
    .code {
        display: none;
    }
    .symbol {
        font-size: 56cqw;
    }
    img {
        width: 97%;
        max-height: 90%;
    }
}
</style>
