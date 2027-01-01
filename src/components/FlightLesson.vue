<template>
    <VueFinalModal
        v-model="open"
        class="modal-container"
        content-class="modal-content"
        @opened="dismiss?.focus()"
    >
        <section class="lesson" aria-labelledby="lesson-title" aria-describedby="lesson-text">
            <div class="examples" aria-hidden="true">
                <img v-if="!lesson.tiles.length" src="/ghost.svg" alt="" />
                <template v-for="(code, index) in lesson.tiles" :key="index">
                    <span v-if="index && code === 'FINI'" class="route"></span>
                    <Instruction class="example" v-bind="store.instructions[code]" unlocked />
                </template>
            </div>
            <h2 id="lesson-title">{{ $t(lesson.title) }}</h2>
            <StackDemo
                v-if="lesson.demo && open"
                id="lesson-text"
                :demo="lesson.demo"
                :intro="lesson.text"
                @close="open = false"
            />
            <template v-else>
                <p id="lesson-text">{{ $t(lesson.text) }}</p>
                <button ref="dismiss" class="action" @click="open = false">
                    {{ $t('board.gotIt') }} <i class="bi-check-lg" />
                </button>
            </template>
        </section>
    </VueFinalModal>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { VueFinalModal } from 'vue-final-modal'
import { useStore } from '../store'
import type { Lesson } from '../lessons'
import StackDemo from './StackDemo.vue'
import Instruction from './Instruction.vue'

const open = defineModel<boolean>({ required: true })
defineProps<{ lesson: Lesson }>()
const store = useStore()
const dismiss = ref<HTMLButtonElement>()
</script>
<style scoped>
.lesson {
    width: min(406px, 100vw - 32px);
    max-height: 90dvh;
    overflow: auto;
    padding: clamp(16px, 4vw, 28px);
    border-radius: 30px;
    background: linear-gradient(#d7f4ff, white 145px);
    text-align: center;
    box-shadow: 0 10px 0 #10375c33;
}
.examples {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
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
    margin: 0 auto 6px;
}
</style>
