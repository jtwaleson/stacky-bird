import { createApp, markRaw, watchEffect } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { detectLanguage, useStore } from './store'
import instructions from './instructions'
import './assets/theme.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import { createVfm } from 'vue-final-modal'
import 'vue-final-modal/style.css'
import Toast from 'vue-toastification'
import 'vue-toastification/dist/index.css'
import type { Level } from './store'

import T from './components/T.vue'

const pinia = createPinia()
const app = createApp(App)

app.use(pinia)
app.use(router)

app.use(createVfm())

const storeInstance = useStore()
window.addEventListener('languagechange', () => {
    storeInstance.browserLanguage = detectLanguage()
})
watchEffect(() => {
    document.documentElement.lang = storeInstance.locale
})

for (const [instructionName, instruction] of Object.entries(instructions)) {
    ;(instruction as { name?: string }).name = instructionName
    storeInstance.registerInstruction(instruction)
}

const levelModules = import.meta.glob('./levels/*.ts', { eager: true })

Object.keys(levelModules).forEach((fileName) => {
    const level = (
        levelModules[fileName] as {
            default: { name?: string; levelTiles?: unknown[]; [key: string]: unknown }
        }
    ).default
    const levelName = fileName
        .replace(/\.\//, '')
        .replace(/levels\//, '')
        .replace(/\.ts/, '')
    level.name = levelName

    // Process levelTiles to add name property to each tile
    if (level.levelTiles) {
        level.levelTiles = level.levelTiles.map((tile: unknown) => {
            const tileObj = tile as {
                name?: string
                symbol?: string
                execute?: unknown
                description?: string
                [key: string]: unknown
            }
            // If tile already has a name, keep it
            if (tileObj.name) {
                return tileObj
            }
            // Portals and several stack operations share a symbol.
            const entries = Object.entries(storeInstance.instructions)
            const match =
                entries.find(
                    ([, tile]) =>
                        tile.description === tileObj.description ||
                        (tile.execute && tile.execute === tileObj.execute),
                ) ?? entries.find(([, tile]) => tile.symbol === tileObj.symbol)
            if (match) return { ...tileObj, name: match[0] }
            // If no match found, return tile as-is (might cause issues but at least won't crash)
            console.warn(`Could not find instruction name for tile with symbol: ${tileObj.symbol}`)
            return tileObj
        })
    }

    if (level.name) {
        storeInstance.registerLevel(markRaw(level) as Level)
    }
})

const localeTranslations: Record<string, Record<string, unknown>> = {}

const translationModules = import.meta.glob('./translations/*.json', { eager: true })

Object.keys(translationModules).forEach((fileName) => {
    const locale = fileName
        .replace(/\.json/, '')
        .replace(/\.\//, '')
        .replace(/translations\//, '')
    localeTranslations[locale] = (
        translationModules[fileName] as { default: Record<string, unknown> }
    ).default
})

// eslint-disable-next-line vue/multi-word-component-names
app.component('T', T)
app.use(Toast, {})

function applyReplacements(text: string, replacements?: Record<string, string | number>) {
    let result = text
    for (const [key, value] of Object.entries(replacements || {})) {
        result = result.replaceAll(`{${key}}`, () => String(value))
    }
    return result
}

function getNestedValue(obj: Record<string, unknown>, path: string): string | undefined {
    const keys = path.split('.')
    let current: unknown = obj
    for (const key of keys) {
        if (current && typeof current === 'object' && key in current) {
            current = (current as Record<string, unknown>)[key]
        } else {
            return undefined
        }
    }
    return typeof current === 'string' ? current : undefined
}

app.mixin({
    methods: {
        $tr: function (key: string, replacements?: Record<string, string | number>) {
            const store = storeInstance
            const englishDict = localeTranslations['en'] || {}
            const localeDict = localeTranslations[store.locale] || {}

            // Always get English translation first as fallback
            let translation = getNestedValue(englishDict, key)

            // If translation not found in English, return the key (shouldn't happen in production)
            if (!translation) {
                if (import.meta.env.DEV) {
                    console.warn(`Translation key not found: ${key}`)
                }
                return applyReplacements(key, replacements)
            }

            // Try to get translation for current locale
            const localeTranslation = getNestedValue(localeDict, key)
            if (localeTranslation) {
                translation = localeTranslation
            }

            return applyReplacements(translation, replacements)
        },
        $t: function (key: string) {
            const store = storeInstance
            const englishDict = localeTranslations['en'] || {}
            const localeDict = localeTranslations[store.locale] || {}

            // Always get English translation first as fallback
            let translation = getNestedValue(englishDict, key)

            // If translation not found in English, return the key (shouldn't happen in production)
            if (!translation) {
                if (import.meta.env.DEV) {
                    console.warn(`Translation key not found: ${key}`)
                }
                return key
            }

            // Try to get translation for current locale
            const localeTranslation = getNestedValue(localeDict, key)
            if (localeTranslation) {
                translation = localeTranslation
            }

            return translation
        },
    },
})

app.mount('#app')
