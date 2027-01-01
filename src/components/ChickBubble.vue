<template>
    <span class="chick" :class="{ free, release }" aria-hidden="true">
        <img :src="chick?.src" alt="" draggable="false" />
        <i v-if="free" class="bi-heart-fill" />
    </span>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { birds } from '../plumage'
import type { Rescue } from '../progression'
const props = defineProps<{ rescue: Rescue; free?: boolean; release?: boolean }>()
const chick = computed(() => birds.find((b) => b.name === `menu.${props.rescue.chick}`))
</script>
<style scoped>
.chick {
    position: relative;
    display: inline-grid;
    place-items: center;
    width: 42px;
    aspect-ratio: 1;
    flex: none;
    isolation: isolate;
    pointer-events: none;
    container-type: inline-size;
}
.chick::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background:
        radial-gradient(ellipse at 30% 16%, #fff 2%, transparent 13%),
        linear-gradient(145deg, #f8e6ff, #d5bcff 55%, #b485ff);
    border: 2px solid #8657d1;
    box-shadow:
        inset 0 0 0 2px #ffffff90,
        0 3px 0 #52239b35;
    z-index: -1;
}
.chick img {
    width: 88%;
    display: block;
    transform: rotate(-10deg);
}
.free::before {
    opacity: 0;
}
.free img {
    width: 100%;
    transform: rotate(4deg);
}
i {
    color: #ff5268;
    position: absolute;
    right: 0;
    top: -8%;
    font-size: 30cqw;
    line-height: 1;
    filter: drop-shadow(0 1px 0 white);
}
.release::before {
    animation: pop 0.6s 0.18s both;
}
.release img {
    animation: soar 0.82s 0.18s both;
}
.release i {
    animation: appear 0.35s 0.65s backwards;
}
@keyframes pop {
    0% {
        opacity: 1;
    }
    55% {
        opacity: 1;
        scale: 1.16;
    }
    100% {
        opacity: 0;
        scale: 1.65;
    }
}
@keyframes soar {
    0%,
    30% {
        scale: 0.8;
        rotate: -14deg;
    }
    65% {
        scale: 1.23;
        translate: 0 -18%;
    }
}
@keyframes appear {
    from {
        scale: 0;
    }
}
</style>
