<template>
    <div ref="layer" class="transfers" aria-hidden="true">
        <strong
            v-if="operation"
            :style="{
                left: operation.x + 'px',
                top: operation.y + 'px',
                animationDuration: operation.duration + 'ms',
            }"
        >
            {{ operation.symbol }}
        </strong>
        <div
            v-for="flight in flights"
            :key="flight.id"
            class="trail"
            :style="{ '--route': flight.route, '--time': flight.duration + 'ms' }"
        >
            <i v-for="n in flight.dots" :key="n" :style="{ '--fraction': n / (flight.dots + 1) }" />
            <b :data-transfer="flight.id" :class="{ signal: flight.value === null }">{{
                flight.value
            }}</b>
        </div>
    </div>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'

interface Flight {
    id: number
    route: string
    duration: number
    dots: number
    value: number | null
}

const layer = ref<HTMLElement>()
const flights = ref<Flight[]>([])
const operation = ref<{ symbol: string; x: number; y: number; duration: number }>()
let serial = 0

// The dots and token follow the same curve, in the coordinates of the board or lesson.
function fly(
    from: Element | null,
    to: Element | null,
    value: number | null,
    duration: number,
    side = 0,
) {
    if (
        !layer.value ||
        !from ||
        !to ||
        !duration ||
        matchMedia('(prefers-reduced-motion: reduce)').matches
    )
        return
    const bounds = layer.value.getBoundingClientRect()
    const a = from.getBoundingClientRect()
    const b = to.getBoundingClientRect()
    if (!bounds.width || !a.width || !b.width) return
    const x = a.left + a.width / 2 - bounds.left
    const y = a.top + a.height / 2 - bounds.top
    const u = b.left + b.width / 2 - bounds.left
    const v = b.top + b.height / 2 - bounds.top
    const length = Math.hypot(u - x, v - y)
    const room = side < 0 ? b.left + b.width / 2 : window.innerWidth - b.left - b.width / 2
    const bend = side
        ? Math.min(72, Math.max(28, (room - 20) / 0.75))
        : Math.min(115, Math.max(64, length * 0.3))
    // Approach a stack from above. Short hops curl around the side of the stack.
    const direction = side || (u < bounds.width / 2 ? 1 : -1)
    const approach = Math.min(bend, Math.max(10, b.top - 10))
    const arc =
        side || Math.abs(x - u) < bend
            ? `C ${x + direction * bend} ${y - 10} ${u + direction * bend} ${v - approach} ${u} ${v}`
            : `Q ${u} ${Math.min(y, v) - approach} ${u} ${v}`
    const id = ++serial
    flights.value.push({
        id,
        duration,
        value,
        dots: Math.min(60, Math.round((length + bend) / 14)),
        route: `path("M ${x} ${y} ${arc}")`,
    })
    return untilArrival(id)
}

async function untilArrival(id: number) {
    await nextTick()
    const chip = layer.value?.querySelector(`[data-transfer="${id}"]`)
    // A cancelled animation (stop, skip or unmount) must also release the game loop.
    await Promise.allSettled(chip?.getAnimations().map((a) => a.finished) ?? [])
    flights.value = flights.value.filter((flight) => flight.id !== id)
}

function combine(
    pile: Element | null,
    left: number,
    right: number,
    symbol: '+' | '−',
    duration: number,
) {
    const top = pile?.firstElementChild
    const below = top?.nextElementSibling
    if (!pile || !top || !below || !layer.value) return
    const first = fly(below, below, left, duration, -1)
    if (!first) return
    const second = fly(top, below, right, duration, 1)
    const bounds = layer.value.getBoundingClientRect()
    const slot = below.getBoundingClientRect()
    operation.value = {
        x: slot.left + slot.width / 2 - bounds.left,
        y: slot.top + slot.height / 2 - bounds.top - 36,
        symbol,
        duration,
    }
    // Keep the remaining stack in place while the two operands are in flight.
    const sources = below.nextElementSibling ? [top, below] : [pile]
    const hidden = sources.map((item) =>
        item.animate({ opacity: [0, 0] }, { duration, fill: 'both' }),
    )
    return Promise.all([first, second]).then(() => {
        hidden.forEach((effect) => effect.cancel())
        operation.value = undefined
    })
}

function clear() {
    flights.value = []
}
defineExpose({ fly, combine, clear })
</script>

<style scoped>
.transfers {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 120;
}
strong {
    position: absolute;
    translate: -50% -50%;
    color: #fff;
    background: #184797;
    font: 600 21px/26px var(--display);
    text-align: center;
    width: 26px;
    border-radius: 50%;
    box-shadow: 0 0 0 2px white;
    animation: operator ease both;
}
@keyframes operator {
    0%,
    100% {
        opacity: 0;
        transform: scale(0.5);
    }
    30%,
    70% {
        opacity: 1;
        transform: scale(1);
    }
}
.trail > * {
    position: absolute;
    left: 0;
    top: 0;
    offset-path: var(--route);
    offset-rotate: 0deg;
    offset-anchor: center;
}
i {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #e8ffff;
    box-shadow:
        0 0 0 1.5px #1688c9,
        0 1px 5px #027ecc99;
    offset-distance: calc(100% * var(--fraction));
    animation: dot calc(var(--time) * 0.85) calc(var(--time) * var(--fraction)) both linear;
}
b {
    min-width: 32px;
    padding: 2px 6px;
    border: 2px solid #fff;
    border-radius: 10px;
    color: #543700;
    text-align: center;
    font: 650 18px/22px var(--display);
    background: linear-gradient(#fff59a, #ffc63b);
    box-shadow:
        0 2px 0 1px #cb7607,
        0 4px 12px #16437655;
    animation: carry var(--time) linear both;
}
b.signal {
    min-width: 0;
    width: 17px;
    height: 17px;
    padding: 0;
    border-radius: 50%;
    box-shadow:
        0 0 0 5px #ffdf5777,
        0 0 16px #ffb638;
}
@keyframes carry {
    from {
        offset-distance: 0%;
        transform: scale(0.7);
    }
    25% {
        transform: scale(1.1);
    }
    75% {
        transform: scale(1);
    }
    to {
        offset-distance: 100%;
        transform: scale(0.78);
    }
}
@keyframes dot {
    from {
        opacity: 0;
        transform: scale(0.5);
    }
    9%,
    45% {
        opacity: 1;
        transform: scale(1);
    }
    to {
        opacity: 0;
        transform: scale(0.4);
    }
}
</style>
