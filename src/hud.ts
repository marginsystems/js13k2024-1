import { cam } from "./cam"
import { addPhysicsComp } from "./components/physics"
import { addRenderComp } from "./components/render"
import {
    BLACK0,
    BLACK1,
    BLUE,
    DDGREEN,
    DGREEN,
    GREY,
    HEIGHT,
    JOYSTICK_SIZE,
    JOYSTICK_THUMB_SIZE,
    LGREEN,
    RED,
    WHITE,
    WIDTH,
} from "./const"
import { measureFont, renderFont, renderFontCentered } from "./core/font"
import { keys } from "./core/input"
import { hero } from "./hero"
import { isMuted } from "./sound"
import { stats } from "./stat"

let unloadPhysics: (() => void) | undefined
let unloadRender: (() => void) | undefined

export const unloadHud = () => {
    unloadPhysics?.()
    unloadRender?.()
    unloadPhysics = undefined
    unloadRender = undefined
}

const BAR_X = 18
const BAR_Y = 7
const BAR_W = 112
const HP_H = 6
const XP_H = 5
const CURSE_TOTAL_SECS = 780

export const formatTime = (secsTotal: number) => {
    const abstime = Math.max(0, ~~secsTotal)
    const mins = ~~(abstime / 60)
    const secs = abstime % 60
    return mins + ":" + (secs < 10 ? "0" + secs : secs)
}

export const loadHud = () => {
    unloadHud()
    unloadPhysics = addPhysicsComp((dt) => {
        stats.time += dt / 1e3
        if (stats.hurtFlash > 0) {
            stats.hurtFlash = Math.max(0, stats.hurtFlash - dt)
        }
        if (stats.levelFlash > 0) {
            stats.levelFlash = Math.max(0, stats.levelFlash - dt)
        }
    })

    unloadRender = addRenderComp((ctx, assets) => {
        // stage light vignette
        ctx.fillStyle = BLACK0 + "44"
        ctx.beginPath()
        ctx.arc(hero.x - cam.x, hero.y - cam.y, 122, 0, Math.PI * 2)
        ctx.rect(WIDTH, 0, -WIDTH, HEIGHT)
        ctx.fill()
        ctx.beginPath()
        ctx.arc(hero.x - cam.x, hero.y - cam.y, 100, 0, Math.PI * 2)
        ctx.rect(WIDTH, 0, -WIDTH, HEIGHT)
        ctx.fill()

        // hurt red flash / low-HP warning edge
        const lowHp = stats.maxHealth > 0 && stats.health / stats.maxHealth <= 0.25
        if (stats.hurtFlash > 0 || lowHp) {
            const alpha =
                stats.hurtFlash > 0
                    ? Math.min(0.42, (stats.hurtFlash / 260) * 0.42)
                    : 0.12 + 0.08 * Math.sin(stats.time * 7)
            ctx.strokeStyle = `rgba(180, 82, 82, ${alpha.toFixed(2)})`
            ctx.lineWidth = 6
            ctx.strokeRect(3, 3, WIDTH - 6, HEIGHT - 6)
            ctx.lineWidth = 1
        }

        // top-left bars backdrop
        ctx.fillStyle = BLACK0 + "cc"
        ctx.fillRect(4, 4, 166, 23)
        ctx.strokeStyle = BLACK1
        ctx.strokeRect(4.5, 4.5, 165, 22)

        // HP bar
        const hpRatio = Math.max(
            0,
            Math.min(1, stats.maxHealth > 0 ? stats.health / stats.maxHealth : 0),
        )
        ctx.fillStyle = BLACK1
        ctx.fillRect(BAR_X, BAR_Y, BAR_W, HP_H)
        ctx.fillStyle = RED
        ctx.fillRect(BAR_X, BAR_Y, ~~(BAR_W * hpRatio), HP_H)
        ctx.strokeStyle = BLACK0
        ctx.strokeRect(BAR_X + 0.5, BAR_Y + 0.5, BAR_W - 1, HP_H - 1)
        ctx.drawImage(assets.eHeart, 7, BAR_Y - 1, 8, 8)
        ctx.fillStyle = WHITE
        renderFont(ctx, String(Math.max(0, ~~stats.health)), 1, BAR_X + BAR_W + 4, BAR_Y + 1)

        // XP bar
        const xpRatio = Math.max(
            0,
            Math.min(1, stats.levelXp > 0 ? stats.xp / stats.levelXp : 0),
        )
        const xpY = BAR_Y + HP_H + 3
        ctx.fillStyle = BLACK1
        ctx.fillRect(BAR_X, xpY, BAR_W, XP_H)
        ctx.fillStyle = BLUE
        ctx.fillRect(BAR_X, xpY, ~~(BAR_W * xpRatio), XP_H)
        ctx.strokeStyle = BLACK0
        ctx.strokeRect(BAR_X + 0.5, xpY + 0.5, BAR_W - 1, XP_H - 1)
        ctx.drawImage(assets.eXp, 7, xpY - 2, 8, 8)
        ctx.fillStyle = LGREEN
        renderFont(ctx, "LV" + stats.level, 1, BAR_X + BAR_W + 4, xpY)

        // top-right telemetry box (TIME + KILLS + 13:00 progress)
        const timeStr = formatTime(stats.time)
        const killsStr = "KILLS:" + stats.score
        const rightW = Math.max(measureFont(timeStr, 1), measureFont(killsStr, 1), 58) + 12
        const rightX = WIDTH - rightW - 4
        ctx.fillStyle = BLACK0 + "cc"
        ctx.fillRect(rightX, 4, rightW, 25)
        ctx.strokeStyle = BLACK1
        ctx.strokeRect(rightX + 0.5, 4.5, rightW - 1, 24)

        const timeW = measureFont(timeStr, 1)
        ctx.fillStyle = WHITE
        renderFont(ctx, timeStr, 1, rightX + rightW - timeW - 5, 7)

        const killsW = measureFont(killsStr, 1)
        ctx.fillStyle = LGREEN
        renderFont(ctx, killsStr, 1, rightX + rightW - killsW - 5, 15)

        // subtle 13:00 curse countdown progress bar
        const progW = rightW - 10
        const progRatio = Math.min(1, stats.time / CURSE_TOTAL_SECS)
        ctx.fillStyle = BLACK1
        ctx.fillRect(rightX + 5, 23, progW, 2)
        ctx.fillStyle = DGREEN
        ctx.fillRect(rightX + 5, 23, ~~(progW * progRatio), 2)

        // bottom-left active weapon dock
        const weapons: Array<{ icon: CanvasImageSource; badge?: string }> = [
            { icon: assets.eBullet },
        ]
        if (stats.auraRadius > 0) weapons.push({ icon: assets.ePlasma })
        if (stats.orbs > 0)
            weapons.push({ icon: assets.eOrbs, badge: String(stats.orbs) })
        if (stats.saber) weapons.push({ icon: assets.eSaber })

        for (let i = 0; i < weapons.length; i++) {
            const wx = 5 + i * 15
            const wy = HEIGHT - 17
            ctx.fillStyle = BLACK0 + "cc"
            ctx.fillRect(wx, wy, 13, 13)
            ctx.strokeStyle = DDGREEN
            ctx.strokeRect(wx + 0.5, wy + 0.5, 12, 12)
            ctx.imageSmoothingEnabled = false
            ctx.drawImage(weapons[i].icon, wx + 2, wy + 2, 9, 9)
            if (weapons[i].badge) {
                ctx.fillStyle = LGREEN
                renderFont(ctx, weapons[i].badge!, 1, wx + 8, wy + 7)
            }
        }

        // bottom-right discreet control hint
        const hint = isMuted() ? "[P]PAUSE [M]MUTED" : "[P]PAUSE [M]MUTE"
        const hintW = measureFont(hint, 1)
        ctx.fillStyle = BLACK0 + "99"
        ctx.fillRect(WIDTH - hintW - 9, HEIGHT - 13, hintW + 5, 9)
        ctx.fillStyle = isMuted() ? RED : GREY
        renderFont(ctx, hint, 1, WIDTH - hintW - 6, HEIGHT - 11)

        // brief LEVEL UP toast
        if (stats.levelFlash > 0) {
            renderFontCentered(
                ctx,
                "LEVEL " + stats.level + "!",
                2,
                WIDTH / 2,
                34,
                LGREEN,
                BLACK0,
            )
        }

        // virtual joystick
        if (keys.touchStartPos) {
            ctx.fillStyle = "#ffe7"
            ctx.beginPath()
            ctx.arc(
                keys.touchStartPos.x * WIDTH,
                keys.touchStartPos.y * HEIGHT,
                JOYSTICK_SIZE,
                0,
                Math.PI * 2,
            )
            ctx.closePath()
            ctx.fill()

            ctx.beginPath()
            ctx.arc(
                (keys.touchStartPos.x + keys.clampedTouchPos.x) * WIDTH,
                (keys.touchStartPos.y + keys.clampedTouchPos.y) * HEIGHT,
                JOYSTICK_THUMB_SIZE,
                0,
                Math.PI * 2,
            )
            ctx.closePath()
            ctx.fill()
        }
    })
}
