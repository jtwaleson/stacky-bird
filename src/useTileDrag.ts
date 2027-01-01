import { shallowRef } from 'vue'

interface Cell {
    x: number
    y: number
}
interface Pickup {
    pointer: number
    code: string
    origin?: Cell
    size: number
    startX: number
    startY: number
}

export function useTileDrag(
    targetAt: (x: number, y: number) => Cell | undefined,
    drop: (code: string, target: Cell, origin?: Cell) => void,
) {
    let pickup: Pickup | undefined
    const preview = shallowRef<Pickup & { x: number; y: number; target?: Cell }>()
    let suppressClick = false

    function start(event: PointerEvent, code?: string, origin?: Cell) {
        if (!code || !event.isPrimary || event.button !== 0) return
        const source = event.currentTarget as HTMLElement
        pickup = {
            pointer: event.pointerId,
            code,
            origin,
            size: Math.min(source.offsetWidth, 64),
            startX: event.clientX,
            startY: event.clientY,
        }
        source.setPointerCapture(event.pointerId)
    }

    function move(event: PointerEvent) {
        if (!pickup || pickup.pointer !== event.pointerId) return
        const { clientX: x, clientY: y } = event
        if (!preview.value && Math.hypot(x - pickup.startX, y - pickup.startY) < 6) return
        suppressClick = true
        preview.value = { ...pickup, x, y, target: targetAt(x, y) }
    }

    function cancel(event?: PointerEvent) {
        if (event && event.pointerId !== pickup?.pointer) return
        pickup = undefined
        preview.value = undefined
    }

    function end(event: PointerEvent) {
        if (!pickup || pickup.pointer !== event.pointerId) return
        const { code, origin } = pickup
        const cell = preview.value && targetAt(event.clientX, event.clientY)
        cancel()
        if (cell) drop(code, cell, event.ctrlKey || event.metaKey ? undefined : origin)
    }

    // Pointer capture sends the synthetic click back to the source even on a
    // cancelled drop. A new press or a keyboard click always remains usable.
    function beforeClick(event: MouseEvent) {
        if (suppressClick && event.detail) {
            event.preventDefault()
            event.stopPropagation()
        }
        suppressClick = false
    }

    const listeners = {
        pointerdown: () => {
            suppressClick = false
        },
        pointermove: move,
        pointerup: end,
        pointercancel: cancel,
        lostpointercapture: cancel,
    }
    return { start, preview, cancel, beforeClick, listeners }
}
