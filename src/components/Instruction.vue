<template>
    <div
        ref="wrapper"
        class="instruction-wrapper"
        :class="{ 'field-highlighted': highlighted }"
        :style="boardLocationStyle"
    >
        <div
            class="instruction"
            :class="classObject"
            :data-code="name"
            :title="translatedDescription"
        >
            <img v-if="name === 'STRT'" :src="forStart(startIndex).src" alt="" draggable="false" />
            <i v-else-if="name === 'FINI'" class="symbol bi-flag-fill" />
            <i v-else-if="name === 'BLCK'" class="symbol bi-bricks" />
            <i v-else-if="name && arrows[name]" :class="'symbol bi-arrow-' + arrows[name]" />
            <div v-else-if="symbol.indexOf('bi-') === -1" class="symbol">{{ symbol }}</div>
            <div v-else class="symbol"><i :class="symbol" /></div>
            <div class="code">{{ name }}</div>
            <div class="state" v-if="state !== null">{{ state }}</div>
            <div
                v-if="name !== 'STRT' && outgoingDirections && outgoingDirections.length > 0"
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
import { computed, getCurrentInstance, ref, watch } from 'vue'
import { useStore } from '../store'

const { forStart } = usePlumage()

type Direction = 'up' | 'down' | 'left' | 'right'

defineOptions({
    name: 'InstructionBlock',
})

const props = withDefaults(
    defineProps<{
        symbol: string
        startIndex?: number
        name?: string
        description: string
        unlocked?: boolean
        x?: number | null
        y?: number | null
        draggable?: boolean
        userPlaced?: boolean
        fixed?: boolean
        instructionClass?: string
        state?: number | null
        activation?: number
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

const wrapper = ref<HTMLElement>()
watch(
    () => props.activation,
    (cycle, _, onCleanup) => {
        const el = wrapper.value
        if (!cycle || !el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        // Pulse the wrapper independently from placement and hover on the tile.
        const pulse = el.animate(
            [
                { transform: 'scale(1)', filter: 'brightness(1)', boxShadow: '0 0 0 0 #ffffff00' },
                {
                    transform: 'scale(.94)',
                    filter: 'brightness(1.16)',
                    boxShadow: '0 0 0 3px #ffffffcc',
                    offset: 0.27,
                },
                {
                    transform: 'scale(1.045)',
                    filter: 'brightness(1.08)',
                    boxShadow: '0 0 0 4px #ffffff55',
                    offset: 0.6,
                },
                {
                    transform: 'scale(1)',
                    filter: 'brightness(1)',
                    boxShadow: '0 0 0 5px #ffffff00',
                },
            ],
            { duration: 240, easing: 'ease-out' },
        )
        onCleanup(() => pulse.cancel())
    },
)
const instance = getCurrentInstance()
const store = useStore()

const translatedDescription = computed(() => {
    // Access store.locale to make this computed reactive to locale changes
    void store.locale

    const $t = instance?.proxy?.$t
    // props.description should be a translation key like "instructions.UPWD"
    if (!$t) return props.description
    const text = $t(props.description)
    return props.fixed ? text + ' · ' + $t('board.fixed') : text
})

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
        fixed: props.fixed,
        switched: props.symbol === 'bi-toggle-on' || props.symbol === 'bi-door-open-fill',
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
    border-radius: 23%;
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
/* Shorter lip and two inset rivets for instructions built into the board. */
.instruction.fixed {
    box-shadow:
        inset 0 -3cqw var(--edge),
        inset 0 3cqw #10264420;
}
.fixed::before,
.fixed::after {
    content: '';
    position: absolute;
    top: 10%;
    width: 9%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: #1634586b;
    box-shadow:
        inset 0 1.8cqw #10264b44,
        0 1.6cqw #ffffff92;
    pointer-events: none;
}
.fixed::before {
    left: 10%;
}
.fixed::after {
    right: 10%;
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
.switched {
    --tile: #abf8df;
    --edge: #47bf97;
    --ink: #125d55;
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
    touch-action: pan-x;
    cursor: grab;
}
.draggable:hover {
    translate: 0 -2px;
    scale: 1.05;
}
.userPlaced.draggable {
    touch-action: none;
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
