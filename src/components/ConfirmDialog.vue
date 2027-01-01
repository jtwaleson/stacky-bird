<template>
    <VueFinalModal
        v-model="open"
        class="modal-container"
        content-class="modal-content"
        @opened="cancel?.focus()"
    >
        <section class="confirm-dialog" :aria-labelledby="titleId" :aria-describedby="bodyId">
            <i class="bi-trash3-fill" aria-hidden="true" />
            <h2 :id="titleId">{{ title }}</h2>
            <p :id="bodyId">{{ message }}</p>
            <footer>
                <button ref="cancel" @click="open = false">{{ $t('board.cancel') }}</button>
                <button class="remove" @click="accept">{{ action }}</button>
            </footer>
        </section>
    </VueFinalModal>
</template>
<script setup lang="ts">
import { ref, useId } from 'vue'
import { VueFinalModal } from 'vue-final-modal'
const open = defineModel<boolean>({ required: true })
defineProps<{ title: string; message: string; action: string }>()
const emit = defineEmits(['accept'])
const titleId = useId()
const bodyId = useId()
const cancel = ref<HTMLButtonElement>()
function accept() {
    if (!open.value) return
    open.value = false
    emit('accept')
}
</script>
<style scoped>
.confirm-dialog {
    width: min(394px, 100vw - 32px);
    max-height: 86dvh;
    overflow: auto;
    padding: 24px;
    background: white;
    text-align: center;
    border-radius: 28px;
    box-shadow: 0 10px 0 #10375c33;
}
.confirm-dialog i {
    display: inline-grid;
    place-items: center;
    width: 54px;
    height: 54px;
    font-size: 24px;
    color: #b63839;
    background: #ffe5de;
    border-radius: 18px;
}
h2 {
    font-size: 1.75rem;
    margin: 12px 0 0;
}
p {
    margin: 8px 0 22px;
    line-height: 1.45;
    font-weight: 650;
}
footer {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 12px;
}
button {
    padding: 12px 16px;
    border-radius: 16px;
    background: #e5f2fb;
    color: #1e4264;
    box-shadow: 0 3px #accce3;
    font: 600 1.08rem var(--display);
}
.remove {
    color: white;
    background: #c83942;
    box-shadow: 0 3px #92262d;
}
button:hover {
    filter: brightness(0.94);
}
</style>
