<template>
    <div class="home">
        <SkyScene />
        <nav>
            <div class="tally">
                <i class="bi-star-fill" /> {{ store.totalStars }} <span></span>
                <i class="bi-flag-fill" /> {{ store.completedLevels.length }} /
                {{ Object.keys(store.levels).length }}
            </div>
            <button
                class="closet"
                :aria-label="$t('menu.birds')"
                :title="$t('menu.birds')"
                @click="collection = true"
            >
                <i class="bi-palette-fill" />
            </button>
            <button class="wiki" @click="$router.push('/wiki')" :aria-label="$t('menu.viewWiki')">
                <i class="bi-book-half" /> <span>{{ $t('menu.viewWiki') }}</span>
            </button>
            <button @click="toggleSound" :aria-pressed="!muted" :aria-label="$t('board.sound')">
                <i :class="muted ? 'bi-volume-mute-fill' : 'bi-volume-up-fill'" />
            </button>
            <label
                ><i class="bi-globe2" /><select
                    :aria-label="$t('menu.language')"
                    :value="store.languagePreference"
                    @change="store.setLanguage(($event.target as HTMLSelectElement).value)"
                >
                    <option value="auto">
                        {{ $t('menu.autoLanguage') }} ({{ store.languages[store.browserLanguage] }})
                    </option>
                    <option v-for="(label, lang) in store.languages" :key="lang" :value="lang">
                        {{ label }}
                    </option></select
                ><b>{{ store.locale.toUpperCase() }}</b
                ><i class="bi-chevron-down"
            /></label>
        </nav>
        <vue-final-modal v-model="collection" class="modal-container" content-class="modal-content"
            ><BirdCollection @close="collection = false"
        /></vue-final-modal>
        <header>
            <div class="wordmark">
                <h1 :aria-label="$t('menu.title')">Stacky <span>Bird</span></h1>
                <p>
                    {{
                        $t(
                            store.rescued.length === rescues.length
                                ? 'story.reunion'
                                : store.rescued.length
                                  ? 'menu.subtitle'
                                  : 'story.mission',
                        )
                    }}
                </p>
                <div class="cta">
                    <button class="action" @click="$router.push('/level/' + nextLevel)">
                        <i class="bi-play-fill" />
                        {{
                            store.availableLevels.length && store.completedLevels.length
                                ? $t('menu.continue')
                                : $t('menu.start')
                        }}
                    </button>
                    <button class="watch" @click="openDemoVideo">
                        <i class="bi-play-circle-fill" /> {{ $t('menu.demoVideoCta') }}
                    </button>
                </div>
            </div>
            <div class="flight" aria-hidden="true">
                <svg viewBox="0 0 500 320">
                    <path
                        d="M5 233C49 262 179 235 146 182S73 213 128 228S212 182 225 145"
                        fill="none"
                        stroke="#2887b5"
                        stroke-dasharray="7 12"
                        stroke-linecap="round"
                        stroke-width="5"
                    />
                    <g stroke="white" fill="none" stroke-linecap="round" stroke-width="7">
                        <path d="M119 110l40 -10M76 145l57 -12M422 247l32 -5" />
                    </g>
                    <g fill="#ffce3d" stroke="#b65c19" stroke-width="3" stroke-linejoin="round">
                        <path
                            id="star"
                            d="M92 25L101 41L120 44L106 58L110 77L92 68L75 77L78 58L65 44L84 41Z"
                        />
                        <use
                            v-if="store.rescued.length < rescues.length"
                            href="#star"
                            transform="translate(405 25) rotate(14) scale(.8)"
                        />
                        <use href="#star" transform="translate(90 256) rotate(-12) scale(.69)" />
                    </g>
                    <path
                        fill="white"
                        d="M153 23l4 14 14 4-14 4-4 14-4-14-14-4 14-4ZM428 175l6 19 18 5-18 5-6 18-5-18-19-5 19-5Z"
                    />
                </svg>
                <img :src="plumage.src" alt="" />
                <ChickBubble
                    v-for="(chick, i) in store.rescued"
                    :key="chick.level"
                    :rescue="chick"
                    free
                    class="follower"
                    :style="{
                        left: formation[i]![0] + '%',
                        top: formation[i]![1] + '%',
                        animationDelay: i * -0.65 + 's',
                    }"
                />
            </div>
        </header>
        <FlightMap :next="nextLevel" />
        <ConfirmDialog
            v-model="confirmReset"
            :title="$t('menu.resetTitle')"
            :message="$t('menu.resetConfirm')"
            :action="$t('menu.resetGame')"
            @accept="factoryReset"
        />
        <details class="about">
            <summary>{{ $t('menu.about') }}</summary>
            <p v-html="gameDescriptionHtml" />
            <p>{{ $t('menu.ageNote') }}</p>
            <h2>{{ $t('menu.instructionBlocks') }}</h2>
            <p>{{ $t('menu.instructionBlocksDescription') }}</p>
            <InstructionList :cols="6" />
            <p>{{ $tr('menu.hiddenInstructionsCount', { hiddenInstructionCount }) }}</p>
            <p>
                {{ $t('menu.metaInfo') }} <a href="https://waleson.com">waleson.com</a>
                {{ $t('menu.metaInfoEnd') }}
            </p>
            <footer>
                <a
                    href="https://github.com/jtwaleson/stacky-bird"
                    target="_blank"
                    rel="noopener noreferrer"
                    ><i class="bi-github" /> {{ $t('menu.githubLink') }}</a
                >
                <button @click="confirmReset = true">{{ $t('menu.resetGame') }}</button>
            </footer>
        </details>
        <vue-final-modal
            v-model="showDemoVideoModal"
            class="modal-container demo-modal-container"
            content-class="modal-content demo-modal-content"
        >
            <div class="demo-modal">
                <div class="demo-modal__header">
                    <h2 class="demo-modal__title">
                        <T textKey="menu.demoVideoTitle" />
                    </h2>
                    <button class="demo-modal__close" type="button" @click="closeDemoVideo">
                        <span class="sr-only">
                            <T textKey="menu.close" />
                        </span>
                        <i class="bi-x-lg" aria-hidden="true"></i>
                    </button>
                </div>
                <div class="demo-modal__body">
                    <video
                        ref="demoVideoEl"
                        class="demo-modal__video"
                        controls
                        preload="metadata"
                        playsinline
                        src="/stacky-bird-demo.mp4"
                    >
                        Sorry, your browser doesn’t support embedded videos. You can download it
                        here:
                        <a href="/stacky-bird-demo.mp4">stacky-bird-demo.mp4</a>
                    </video>
                </div>
            </div>
        </vue-final-modal>
    </div>
</template>
<script setup lang="ts">
import { usePlumage } from '../plumage'
import { computed, getCurrentInstance, nextTick, ref, watch, onMounted } from 'vue'
import { VueFinalModal } from 'vue-final-modal'
import { useStore } from '../store'
import { useToast } from 'vue-toastification'
import ConfirmDialog from './ConfirmDialog.vue'
import InstructionList from './InstructionList.vue'
import SkyScene from './SkyScene.vue'
import BirdCollection from './BirdCollection.vue'
import ChickBubble from './ChickBubble.vue'
import { rescues } from '../progression'
import FlightMap from './FlightMap.vue'
import { muted, toggleSound } from '../sounds'

const { current: plumage } = usePlumage()

const store = useStore()
const instance = getCurrentInstance()
const showDemoVideoModal = ref(false)
const demoVideoEl = ref<HTMLVideoElement | null>(null)

const formation = [
    [14, 33],
    [67, 67],
    [0, 57],
    [36, 1],
    [83, 21],
]
const nextLevel = computed(() => store.playableOrder[0] ?? '0001')
const collection = ref(false)
const hiddenInstructionCount = computed(() => {
    return Object.keys(store.instructions).length - store.availableInstructions.length
})

const gameDescriptionHtml = computed(() => {
    // Make reactive to locale changes
    void store.locale

    const $t = instance?.proxy?.$t
    if ($t) {
        return $t('menu.gameDescriptionHtml')
    }
    return 'menu.gameDescriptionHtml'
})

const openDemoVideo = async () => {
    showDemoVideoModal.value = true
    await nextTick()
    // Autoplay in the popup (this runs after a user click, so it's usually allowed).
    if (demoVideoEl.value) {
        demoVideoEl.value.currentTime = 0
        const playPromise = demoVideoEl.value.play()
        if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {
                // Autoplay can still be blocked on some browsers; controls remain available.
            })
        }
    }
}

const closeDemoVideo = () => {
    showDemoVideoModal.value = false
}

watch(showDemoVideoModal, (isOpen) => {
    if (!isOpen && demoVideoEl.value) {
        demoVideoEl.value.pause()
        demoVideoEl.value.currentTime = 0
    }
})

const confirmReset = ref(false)
const toast = useToast()
const resetNotice = 'stackyBird.resetNotice'
onMounted(() => {
    const message = sessionStorage.getItem(resetNotice)
    if (message) {
        sessionStorage.removeItem(resetNotice)
        toast.success(message, { timeout: 3000 })
    }
})
function factoryReset() {
    const message = instance?.proxy?.$t('menu.resetComplete')
    for (const key of [
        'language',
        'muted',
        'plumage',
        'levelStats',
        'flightRecords',
        'completedLevels',
        'pendingGuide',
        ...Object.keys(store.levels).flatMap((id) => [id, 'lesson.' + id]),
    ]) {
        localStorage.removeItem(key)
    }
    if (message) sessionStorage.setItem(resetNotice, message)
    window.location.reload()
}
</script>
<style scoped>
.home {
    position: relative;
    min-height: 100dvh;
    padding: 24px clamp(16px, 5vw, 80px) 36px;
}
nav,
header,
footer,
.cta,
nav button,
nav label,
.tally,
.watch {
    display: flex;
    align-items: center;
}
nav,
header,
.about {
    max-width: 1080px;
    margin: auto;
    position: relative;
}
nav {
    gap: 12px;
}
.tally,
nav button,
nav label {
    height: 46px;
    gap: 9px;
    padding: 0 15px;
    border-radius: 20px;
    background: #ffffffdc;
    box-shadow: 0 4px #388db930;
    color: #194266;
    font-weight: 800;
}
.tally {
    margin-right: auto;
    font-size: 17px;
    font-variant-numeric: tabular-nums;
}
.tally span {
    width: 2px;
    height: 20px;
    background: #d7e9f2;
    margin: 0 4px;
}
.tally i:first-child {
    color: #ffcb33;
    -webkit-text-stroke: 1px #dc8219;
    font-size: 22px;
}
.tally i:last-child {
    color: #14a686;
}
.tally i.bi-flag-fill {
    color: #1aad90;
}
nav i {
    font-size: 21px;
    line-height: 1;
}
nav label {
    position: relative;
    cursor: pointer;
}
nav label i:last-child {
    font-size: 12px;
}
nav select {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
}
nav label:focus-within {
    outline: 3px solid #1855a6;
}
nav button:hover,
nav label:hover {
    background: white;
    transform: translateY(-2px);
}
header {
    height: 360px;
    justify-content: space-between;
    padding: 0 1.5% 12px;
}
.wordmark {
    z-index: 1;
    flex: 0 0 56%;
}
h1 {
    font: 700 clamp(68px, 8.2vw, 102px)/1 var(--display);
    letter-spacing: -0.04em;
    text-align: left;
    transform: rotate(-3deg);
    color: white;
    -webkit-text-stroke: 10px #183651;
    paint-order: stroke fill;
    filter: drop-shadow(0 6px 0 #183651) drop-shadow(0 6px 0 #147faf26);
    margin: 0 0 30px;
}
h1 span {
    color: #ffcf32;
}
.wordmark p {
    text-wrap: balance;
    font-size: clamp(17px, 1.7vw, 21px);
    line-height: 1.35;
    font-weight: 800;
    margin: 0 0 26px;
    color: #1c5073;
}
.cta {
    gap: 18px;
}
.action {
    min-width: 184px;
    font-size: 26px;
    padding: 12px 30px;
}
.action i {
    font-size: 32px;
    line-height: 1;
}
.watch {
    gap: 8px;
    padding: 12px 16px;
    background: #ffffffa8;
    border-radius: 17px;
    font-size: 17px;
}
.watch i {
    font-size: 21px;
    color: #256eb3;
}
.watch:hover {
    background: white;
}
.flight {
    width: 46%;
    position: absolute;
    right: 1%;
    aspect-ratio: 500/320;
}
.flight svg {
    width: 100%;
    height: 100%;
}
.flight > img {
    position: absolute;
    width: 62%;
    left: 28%;
    top: 10%;
    animation: float 3s ease-in-out infinite alternate;
    filter: drop-shadow(0 10px 0 #1777a821);
}
.flight .follower {
    position: absolute;
    width: 17%;
    animation: float 2.3s ease-in-out infinite alternate;
}
@keyframes float {
    from {
        transform: translateY(-5px) rotate(2deg);
    }
    to {
        transform: translateY(12px) rotate(-4deg);
    }
}
.about {
    margin: 28px auto;
    text-align: left;
    max-width: 730px;
    user-select: text;
}
summary {
    cursor: pointer;
    text-align: center;
    color: #476988;
    font-weight: 800;
}
footer {
    justify-content: space-between;
    gap: 20px;
    flex-wrap: wrap;
}
footer button {
    color: var(--danger-color);
    background: white;
    font-size: 12px;
}
@media (max-width: 850px) {
    header {
        padding-left: 0;
    }
    .cta {
        gap: 8px;
    }
    .watch {
        font-size: 15px;
        padding: 10px;
    }
    .action {
        font-size: 21px;
        min-width: 138px;
        padding: 10px 16px;
    }
}
@media (max-width: 700px) {
    .home {
        padding: 16px 14px 26px;
    }
    nav {
        gap: 7px;
    }
    .wiki span {
        display: none;
    }
    .tally,
    nav button,
    nav label {
        height: 40px;
        font-size: 14px;
        gap: 5px;
        padding: 0 10px;
        border-radius: 15px;
    }
    nav i {
        font-size: 18px;
    }
    .tally {
        padding: 0 9px;
    }
    .tally span {
        margin: 0 1px;
    }
    header {
        height: 382px;
        display: block;
        padding: 0;
    }
    .flight {
        width: 250px;
        top: 7px;
        right: 50%;
        translate: 50% 0;
    }
    .wordmark {
        position: relative;
        text-align: center;
        padding-top: 162px;
    }
    h1 {
        font-size: clamp(48px, 12.8vw, 68px);
        -webkit-text-stroke-width: 6px;
        margin-bottom: 20px;
        text-align: center;
        filter: drop-shadow(0 4px #183651);
    }
    .wordmark p {
        margin-bottom: 18px;
        font-size: 16px;
    }
    .cta {
        justify-content: center;
        gap: 14px;
    }
}
@media (max-width: 374px) {
    .tally i {
        font-size: 16px;
    }
    .watch,
    .action {
        font-size: 15px;
        min-width: auto;
    }
    .watch {
        padding: 10px 6px;
    }
}
nav .closet {
    color: #8e50b4;
}
@media (max-width: 430px) {
    nav {
        gap: 4px;
    }
    nav button,
    nav label,
    .tally {
        padding: 0 7px;
    }
    nav label i:last-child {
        display: none;
    }
    .tally {
        white-space: nowrap;
        gap: 4px;
    }
}
@media (max-width: 360px) {
    nav label i:first-child,
    .tally span {
        display: none;
    }
    .tally {
        font-size: 13px;
        padding: 0 6px;
    }
    .tally i:first-child {
        font-size: 17px;
    }
}
/* Screen-reader only */
.sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border-width: 0;
}

/* Demo modal (mobile-first) */
:global(.demo-modal-content) {
    width: 100%;
    max-width: 60rem;
}

.demo-modal {
    display: flex;
    flex-direction: column;
    width: 100%;
    background: white;
    border-radius: var(--radius-md);
    overflow: hidden;
    box-shadow: var(--shadow-sm);
}

.demo-modal__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 12px;
    border-bottom: 1px solid var(--border-color);
}

.demo-modal__title {
    margin: 0;
    font-size: 1rem;
}

.demo-modal__close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border-radius: 999px;
    border: 1px solid var(--border-color);
    background: white;
}

.demo-modal__body {
    display: flex;
    flex-direction: column;
    padding: 12px;
    min-height: 0;
}

.demo-modal__video {
    width: 100%;
    min-height: 0;
    object-fit: contain;
    border-radius: var(--radius-md);
    background: #000;
}

@media (max-width: 600px) {
    .demo-cta {
        width: 100%;
    }

    :global(.demo-modal-content) {
        max-width: 100%;
        margin: 0;
        max-height: 100%;
    }

    .demo-modal {
        height: 100vh;
        border-radius: 0;
    }

    .demo-modal__body {
        padding: 12px;
        overflow: auto;
    }
}
</style>
