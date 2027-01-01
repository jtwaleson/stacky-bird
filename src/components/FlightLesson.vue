<template>
    <VueFinalModal
        v-model="open"
        class="modal-container"
        content-class="modal-content"
        @opened="dismiss?.focus()"
        @closed="index = 0"
    >
        <section
            v-if="lesson"
            class="lesson"
            :class="{ interactive: lesson.demo }"
            aria-labelledby="lesson-title"
            aria-describedby="lesson-text"
        >
            <header>
                <span
                    ><i :class="lesson.unlock ? 'bi-unlock-fill' : 'bi-book-half'" />
                    {{ lesson.unlock ? $t('board.unlocked') : $t('board.guide') }}</span
                >
                <span v-if="pages.length > 1">{{ index + 1 }} / {{ pages.length }}</span>
                <button :aria-label="$t('menu.close')" @click="open = false">
                    <i class="bi-x-lg" />
                </button>
            </header>
            <div class="examples" aria-hidden="true">
                <span v-if="lesson.icon" class="control"
                    ><i :class="lesson.icon" /> {{ $t(lesson.label ?? lesson.title) }}</span
                >
                <img v-else-if="!lesson.tiles.length" src="/ghost.svg" alt="" />
                <template v-for="(code, n) in lesson.tiles" :key="n">
                    <span v-if="n && code === 'FINI'" class="route"></span>
                    <Instruction class="example" v-bind="store.instructions[code]" unlocked />
                </template>
            </div>
            <h2 id="lesson-title" aria-live="polite">{{ $t(lesson.title) }}</h2>
            <StackDemo
                v-if="lesson.demo"
                :key="lesson.demo"
                id="lesson-text"
                :demo="lesson.demo"
                :intro="lesson.text"
                @close="advance"
            />
            <template v-else>
                <p id="lesson-text">{{ $t(lesson.text) }}</p>
                <footer>
                    <button v-if="index" @click="index--" :aria-label="$t('board.previous')">
                        <i class="bi-arrow-left" />
                    </button>
                    <button ref="dismiss" class="action" @click="advance">
                        {{ last ? $t('board.gotIt') : $t('board.next') }}
                        <i :class="last ? 'bi-check-lg' : 'bi-arrow-right'" />
                    </button>
                </footer>
            </template>
        </section>
    </VueFinalModal>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import { VueFinalModal } from 'vue-final-modal'
import { useStore } from '../store'
import type { Lesson } from '../lessons'
import StackDemo from './StackDemo.vue'
import Instruction from './Instruction.vue'

const open = defineModel<boolean>({ required: true })
const props = defineProps<{ pages: Lesson[] }>()
const store = useStore()
const dismiss = ref<HTMLButtonElement>()
const index = ref(0)
const lesson = computed(() => props.pages[index.value])
const last = computed(() => index.value === props.pages.length - 1)
function advance() {
    if (last.value) open.value = false
    else index.value++
}
</script>
<style scoped>
.lesson {
    width: min(406px, 100vw - 32px);
    max-height: 90dvh;
    overflow: auto;
    padding: 12px clamp(16px, 4vw, 28px) clamp(16px, 4vw, 28px);
    border-radius: 30px;
    background: linear-gradient(#d7f4ff, white 145px);
    text-align: center;
    box-shadow: 0 10px 0 #10375c33;
}
header,
footer,
.examples,
.control {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
}
header {
    margin-bottom: 12px;
    color: #275784;
    font-weight: 850;
    font-size: 0.93rem;
}
header span:first-child {
    margin-right: auto;
}
header button,
footer button:not(.action) {
    background: #e9f4ff;
    padding: 10px;
}
.control {
    background: #fa6944;
    box-shadow: 0 5px #be3625;
    color: white;
    padding: 12px 20px;
    border-radius: 16px;
    font: 600 1.3rem var(--display);
}
.example,
img {
    width: clamp(54px, 11dvh, 78px);
}
.route {
    width: 52px;
    border-top: 6px dotted #508ab4;
}
h2 {
    margin: 18px 0 6px;
    text-wrap: balance;
}
p {
    font-size: 1.06rem;
    font-weight: 650;
    line-height: 1.45;
    text-wrap: pretty;
    margin: 0 0 18px;
}
.action {
    padding: 10px 24px;
    font-size: 1.2rem;
    margin-bottom: 6px;
}
@media (max-height: 800px) {
    .interactive {
        padding-block: 8px 14px;
    }
    .interactive header {
        margin-bottom: 4px;
    }
    .interactive .example {
        width: 52px;
    }
    .interactive h2 {
        font-size: 1.4rem;
        margin: 10px 0 0;
    }
}
</style>
