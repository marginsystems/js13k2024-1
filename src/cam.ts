import { addPhysicsComp } from "./components/physics"
import { stats } from "./stat"

export const cam = { x: 0, y: 0 }

let baseX = 0
let baseY = 0
let shakeMs = 0
let shakeAmt = 0
let unloadPhysics: (() => void) | undefined

export const triggerShake = (amount = 2.5, durationMs = 140) => {
    shakeAmt = Math.max(shakeAmt, amount)
    shakeMs = Math.max(shakeMs, durationMs)
}

export const unloadCam = () => {
    if (unloadPhysics) {
        unloadPhysics()
        unloadPhysics = undefined
    }
}

export const loadCam = () => {
    unloadCam()
    baseX = 0
    baseY = 0
    cam.x = 0
    cam.y = 0
    shakeMs = 0
    shakeAmt = 0
    unloadPhysics = addPhysicsComp((dt, keys) => {
        baseX += keys.dir.x * stats.speed * dt
        baseY += keys.dir.y * stats.speed * dt
        if (shakeMs > 0) {
            shakeMs = Math.max(0, shakeMs - dt)
            const mag = shakeAmt * (shakeMs / 140)
            cam.x = baseX + (Math.random() * 2 - 1) * mag
            cam.y = baseY + (Math.random() * 2 - 1) * mag
        } else {
            shakeAmt = 0
            cam.x = baseX
            cam.y = baseY
        }
    })
}
