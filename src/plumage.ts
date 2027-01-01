import { computed, ref } from 'vue'
import { useStore } from './store'
import pip from './assets/pip.svg?raw'

// Recolor the three feather gradient stops and two wing strokes. The
// goggles, beak, outlines and scarf keep their contrast at tile scale.
const gold = ['fff28a', 'ffdc40', 'ffa722', 'fff499', 'f59a27']
function paint(name: string, cost: number, colors: string[]) {
    const svg = gold.reduce((image, hex, i) => image.replaceAll('#' + hex, '#' + colors[i]), pip)
    return { name, cost, src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) }
}

export const birds = [
    paint('menu.sunny', 0, gold),
    paint('menu.mint', 3, ['caffa2', '53eda3', '0ab39d', 'd1ffb3', '07977e']),
    paint('menu.sky', 10, ['c7f5ff', '64d4ff', '3882e1', 'dffaff', '2960b4']),
    paint('menu.berry', 24, ['ffd2fa', 'ff82b7', 'dd4676', 'ffe9ff', 'c82663']),
    paint('menu.violet', 48, ['f8caff', 'c199ff', '8653dd', 'fcdfff', '6839bf']),
    paint('menu.sunset', 75, ['fff290', 'ff9940', 'eb4447', 'fffab4', 'bf403e']),
    paint('menu.aurora', 105, ['fff67d', '53efbd', '8a5ae7', 'faffbf', '7a3ade']),
]
const chosen = ref(localStorage.getItem('plumage'))
export function usePlumage() {
    const store = useStore()
    const current = computed(
        () => birds.find((b) => b.name === chosen.value && store.totalStars >= b.cost) ?? birds[0]!,
    )
    const upcoming = computed(() => birds.find((b) => b.cost > store.totalStars))
    // Keep the player's choice in front and contrast the other starts with it.
    const flock = computed(() => [
        current.value,
        ...[2, 3, 1, 0, 4, 5, 6].map((i) => birds[i]!).filter((b) => b !== current.value),
    ])
    function forStart(index = 0) {
        return flock.value[index] ?? current.value
    }
    function equip(bird: (typeof birds)[number]) {
        if (bird.cost > store.totalStars) return
        chosen.value = bird.name
        localStorage.setItem('plumage', bird.name)
    }
    return { current, upcoming, equip, forStart }
}
