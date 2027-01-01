<template>
    <span class="speaker" role="status">
        <img src="/ghost.svg" :alt="$t('story.ghost')" />
        <span :key="line">{{ $t(line) }}</span>
    </span>
</template>
<script setup lang="ts">
defineProps<{ line: string }>()
</script>
<style scoped>
.speaker {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font: 550 clamp(14px, 1.4vw, 17px)/1.2 var(--display);
    color: #52297d;
}
.speaker img {
    width: 34px;
    animation: haunt 1.4s ease-in-out infinite alternate;
}
.speaker span {
    position: relative;
    background: white;
    padding: 6px 12px;
    border-radius: 14px;
    box-shadow: 0 3px #7146ab33;
    animation: speak 0.2s ease-out;
}
.speaker span::before {
    content: '';
    position: absolute;
    right: 99%;
    top: calc(50% - 5px);
    border-right: 8px solid white;
    border-block: 5px solid transparent;
}
@keyframes haunt {
    to {
        translate: 0 -3px;
        rotate: -6deg;
    }
}
@keyframes speak {
    from {
        transform: translateX(-6px) scale(0.96);
    }
}
</style>
