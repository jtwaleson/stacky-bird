<template>
    <section class="collection" aria-labelledby="collection-title">
        <button class="close" :aria-label="$t('menu.close')" @click="$emit('close')">
            <i class="bi-x-lg" />
        </button>
        <h2 id="collection-title">{{ $t('menu.birds') }}</h2>
        <p v-if="upcoming">
            {{
                $tr('menu.untilBird', {
                    count: upcoming.cost - store.totalStars,
                    bird: $t(upcoming.name),
                })
            }}
        </p>
        <div class="choices">
            <button
                v-for="bird in birds"
                :key="bird.name"
                :disabled="bird.cost > store.totalStars"
                :aria-pressed="bird === current"
                @click="equip(bird)"
            >
                <img :src="bird.src" alt="" />
                {{ $t(bird.name) }}
                <span v-if="bird.cost > store.totalStars"
                    ><i class="bi-lock-fill" /> {{ bird.cost }} ★</span
                >
                <span v-else-if="bird === current"
                    ><i class="bi-check-circle-fill" /> {{ $t('menu.equipped') }}</span
                >
                <span v-else>{{ $t('menu.equip') }}</span>
            </button>
        </div>
    </section>
</template>
<script setup lang="ts">
import { useStore } from '../store'
import { birds, usePlumage } from '../plumage'
defineEmits(['close'])
const store = useStore()
const { current, upcoming, equip } = usePlumage()
</script>
<style scoped>
.collection {
    position: relative;
    text-align: center;
    border-radius: 28px;
    background: #fff;
    overflow: auto;
    max-height: 88dvh;
    width: min(510px, 91vw);
    padding: 24px 18px;
}
.close {
    position: absolute;
    top: 15px;
    right: 15px;
    padding: 8px;
    border-radius: 50%;
    background: #edf5fc;
}
h2 {
    font-size: 1.75rem;
    margin: 0 36px;
}
p {
    margin: 4px 0;
    font-weight: 700;
}
.choices {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    margin-top: 16px;
}
.choices button {
    padding: 10px 0;
    display: grid;
    justify-items: center;
    gap: 3px;
    background: #e6f4ff;
    border: 2px solid transparent;
    border-radius: 18px;
    font: 550 1.1rem var(--display);
}
.choices button:last-child {
    grid-column: 2;
}
.choices img {
    width: 80%;
    max-width: 96px;
}
.choices span {
    font: 800 0.78rem var(--font-main);
}
.choices button:disabled {
    background: #f3f6fa;
    color: #506981;
    opacity: 1;
}
.choices button:disabled img {
    opacity: 0.57;
}
.choices button[aria-pressed='true'] {
    background: #cefaea;
    color: #075644;
    border-color: #1abe8c;
}
.choices button:hover:not(:disabled) img {
    transform: rotate(-8deg) scale(1.09);
}
@media (max-width: 410px) {
    .collection {
        padding-inline: 10px;
    }
    .choices button {
        font-size: 0.94rem;
    }
    .choices span {
        font-size: 0.69rem;
    }
}
</style>
