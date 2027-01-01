<template>
    <div class="demo">
        <div ref="example" class="example-board" aria-live="polite">
            <TransferTrail ref="transfers" />
            <div class="row">
                {{ $t('board.input') }}
                <span
                    v-for="(n, i) of input"
                    :key="i"
                    :class="{ used: i < step, next: i === step }"
                    >{{ n }}</span
                >
            </div>
            <div class="cargo">
                <b>{{ $t('board.stack') }}</b>
                <div class="pile">
                    <small v-if="!stack.length">{{ $t('board.emptyStack') }}</small>
                    <TransitionGroup name="push">
                        <span v-for="(n, i) of stack" :key="n">
                            <small v-if="i === 0">{{ $t('board.stackTop') }} →</small>{{ n }}
                        </span>
                    </TransitionGroup>
                </div>
                <i class="entry" :style="{ bottom: 34 * stack.length + 'px' }" />
                <img :src="current.src" alt="" />
            </div>
            <div class="row" :class="{ match: done }">
                <i class="bi-flag-fill" /> {{ $t('board.expected') }}
                <span v-for="(n, i) of expected" :key="i">{{ n }}</span>
                <i v-if="done" class="bi-check-circle-fill" />
            </div>
        </div>
        <p aria-live="polite">{{ $tr(caption, { first: input[0]!, second: input[1] ?? '' }) }}</p>
        <div class="buttons">
            <button
                v-if="step"
                :title="$t('board.rewind')"
                :aria-label="$t('board.rewind')"
                :disabled="moving"
                @click="step--"
            >
                <i class="bi-skip-start-fill" />
            </button>
            <button class="action" :disabled="moving" @click="advance">
                {{
                    done
                        ? $t('board.gotIt')
                        : step === input.length
                          ? 'PLUS'
                          : 'READ ' + input[step]
                }}
                <i :class="done ? 'bi-check-lg' : 'bi-skip-end-fill'" aria-hidden="true" />
            </button>
            <button v-if="!done" @click="emit('close')">{{ $t('board.skip') }}</button>
        </div>
    </div>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePlumage } from '../plumage'
import TransferTrail from './TransferTrail.vue'

const props = defineProps<{ demo: 'read' | 'pair' | 'add'; intro: string }>()
const emit = defineEmits(['close'])
const { current } = usePlumage()
// Small examples from the puzzles. All state stays local to this lesson.
const step = ref(0)
const moving = ref(false)
const example = ref<HTMLElement>()
const transfers = ref<InstanceType<typeof TransferTrail>>()

async function advance() {
    if (done.value) return emit('close')
    if (moving.value || !example.value) return
    moving.value = true
    const value = input.value[step.value]
    if (value !== undefined) {
        await transfers.value?.fly(
            example.value.querySelector('.next'),
            example.value.querySelector('.entry'),
            value,
            550,
        )
    } else {
        await transfers.value?.combine(
            example.value.querySelector('.pile'),
            stack.value[1]!,
            stack.value[0]!,
            '+',
            550,
        )
    }
    step.value++
    moving.value = false
}
const input = computed(() => ({ read: [10], pair: [9, 1], add: [3, 1] })[props.demo])
const expected = computed(() => (props.demo === 'add' ? [4] : input.value.slice().reverse()))
const stack = computed(() =>
    step.value > input.value.length
        ? [input.value[0]! + input.value[1]!]
        : input.value.slice(0, step.value).reverse(),
)
const done = computed(() => step.value === input.value.length + Number(props.demo === 'add'))
const caption = computed(() => {
    if (!step.value) return props.intro
    if (step.value === 1 && !done.value) return 'board.lessons.onTop'
    if (props.demo === 'read') return 'board.lessons.deliver'
    if (props.demo === 'pair') return 'board.lessons.order'
    return done.value ? 'board.lessons.sum' : 'board.lessons.combine'
})
</script>
<style scoped>
.example-board {
    position: relative;
    border-radius: 20px;
    background: #eaf5ff;
    margin-top: 12px;
    padding: 6px;
    font-weight: 800;
}
.row,
.buttons {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 8px;
}
.row {
    padding: 6px;
    border-radius: 14px;
    background: white;
}
.row.match {
    color: #0e604e;
    background: #bbf7df;
}
span {
    min-width: 36px;
    background: #d6e5ff;
    border-radius: 8px;
    font: 600 1.15rem/30px var(--display);
}
.row .used {
    text-decoration: line-through;
    opacity: 0.45;
}
.cargo {
    padding: 5px 0;
}
.entry {
    display: block;
    position: relative;
    height: 0;
    translate: 0 -15px;
}
.pile {
    min-height: 64px;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    gap: 4px;
    align-items: center;
}
.pile span {
    position: relative;
    width: 64px;
    box-shadow: 0 2px #a5c2e8;
}
.pile span:first-of-type,
.next {
    background: #1954ca;
    color: white;
}
small {
    font: 800 0.85rem/30px var(--font-main);
    color: #1954ca;
}
span small {
    position: absolute;
    right: calc(100% + 6px);
    white-space: nowrap;
}
img {
    width: 62px;
    display: block;
    margin: 3px auto 0;
}
.push-leave-active {
    display: none;
}
.push-enter-active {
    transition:
        transform 0.28s ease-out,
        opacity 0.28s;
}
.push-enter-from {
    opacity: 0;
    transform: translateY(-28px);
}
p {
    font-weight: 700;
    line-height: 1.45;
    margin: 12px 0;
    text-wrap: pretty;
}
button:not(.action) {
    background: #eaf5ff;
    color: var(--heading-color);
    padding: 10px;
}
button.action {
    padding: 10px 18px;
    font-size: 1.15rem;
    margin-bottom: 5px;
}
@media (max-height: 800px) {
    img {
        width: 48px;
    }
    p {
        margin-block: 8px;
        line-height: 1.35;
    }
}
@media (max-width: 380px) {
    span small {
        font-size: 0.75rem;
    }
}
</style>
