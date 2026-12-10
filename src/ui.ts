import { Assets } from "./asset"
import {
    BLACK0,
    BLACK1,
    BROWN,
    DDGREEN,
    DGREEN,
    GREY,
    HEIGHT,
    LGREEN,
    RED,
    WHITE,
    WIDTH,
} from "./const"
import { type CTX } from "./core/canvas"
import { measureFont, renderFont, renderFontCentered } from "./core/font"
import { keys, setCursorPointer } from "./core/input"
import { ticker } from "./core/interpolation"
import { clamp, lerp, pointInRect } from "./core/math"
import { obsListen } from "./core/observer"
import { isCrtEnabled, toggleCrt } from "./core/post-process"
import { formatTime } from "./hud"
import { Observable } from "./observables"
import {
    loadTitle,
    pauseGame,
    resumeGame,
    Scene,
    startGame,
    unpauseGame,
} from "./scene"
import { isMuted, playUiClick, toggleMute } from "./sound"
import {
    getBest,
    Powerup,
    powerupSprite,
    powerupTag,
    powerupText,
    randomPowerups,
    stats,
    usePowerup,
} from "./stat"

type PowerupId = 0 | 1 | 2
let hoveredPowerup: PowerupId = 0
let pauseCursor = 0
let uiTime = 0
const powerups: Powerup[] = []

const selectPowerup = (id: PowerupId) => () => {
    if (powerups[id] === undefined) return
    playUiClick()
    usePowerup(powerups[id])
    resumeGame()
}

const TRANSITION_MS = 380
const transition = ticker(TRANSITION_MS)
const halfSecond = ticker(450)
let buttonBlink = false

let runTransition = false
let scene: Scene = Scene.title
let prevScene: Scene = Scene.title

obsListen(Observable.scene, (next: Scene) => {
    if (
        next === Scene.powerup ||
        ((scene === Scene.title || scene === Scene.gameover) &&
            next === Scene.gameplay)
    ) {
        transition.reset()
        runTransition = true
    } else {
        runTransition = false
    }
    if (next === Scene.powerup) {
        powerups.splice(0)
        powerups.push(...randomPowerups())
        hoveredPowerup = 1
    }
    if (next === Scene.paused) {
        pauseCursor = 0
    }
    prevScene = scene
    scene = next
})

type Btn = {
    x: number
    y: number
    w: number
    h: number
    hovered: boolean
    update: () => boolean
    click: () => void
}

const makeBtn = (
    x: number,
    y: number,
    w: number,
    h: number,
    onClick: () => void,
): Btn => {
    const obj: Btn = {
        x,
        y,
        w,
        h,
        hovered: false,
        update: () => {
            if (runTransition) {
                obj.hovered = false
                return false
            }
            obj.hovered = pointInRect(
                keys.ptr.x * WIDTH,
                keys.ptr.y * HEIGHT,
                x,
                y,
                w,
                h,
            )
            if (keys.btnp.clk && obj.hovered) {
                onClick()
                return true
            }
            return false
        },
        click: onClick,
    }
    return obj
}

// Title buttons
const playBtn = makeBtn(96, 98, 128, 22, () => {
    playUiClick()
    startGame()
})

// Powerup full-card hitboxes (3 cards across 320px width)
const CARD_W = 86
const CARD_H = 92
const CARD_Y = 44
const CARD_XS = [20, 117, 214]
const powerupBtns: [Btn, Btn, Btn] = [
    makeBtn(CARD_XS[0], CARD_Y, CARD_W, CARD_H, selectPowerup(0)),
    makeBtn(CARD_XS[1], CARD_Y, CARD_W, CARD_H, selectPowerup(1)),
    makeBtn(CARD_XS[2], CARD_Y, CARD_W, CARD_H, selectPowerup(2)),
]

// Pause menu buttons
const PAUSE_X = 76
const PAUSE_W = 168
const pauseActions = [
    () => {
        playUiClick()
        unpauseGame()
    },
    () => {
        playUiClick()
        startGame()
    },
    () => {
        toggleMute()
    },
    () => {
        playUiClick()
        toggleCrt()
    },
    () => {
        playUiClick()
        loadTitle()
    },
]
const pauseBtns = pauseActions.map((fn, i) =>
    makeBtn(PAUSE_X + 12, 62 + i * 16, PAUSE_W - 24, 13, fn),
)

// Game over buttons
const retryBtn = makeBtn(64, 125, 116, 20, () => {
    playUiClick()
    startGame()
})
const titleBtn = makeBtn(188, 125, 68, 20, () => {
    playUiClick()
    loadTitle()
})

export const updateUI = (dt: number) => {
    uiTime += dt / 1e3
    if (halfSecond.tick(dt)) {
        buttonBlink = !buttonBlink
    }

    // Global audio / CRT toggles everywhere
    if (keys.btnp.mute) {
        toggleMute()
    }
    if (keys.btnp.crt) {
        playUiClick()
        toggleCrt()
    }

    let anyHover = false

    switch (scene) {
        case Scene.title:
            playBtn.update()
            anyHover = playBtn.hovered
            if (!runTransition && (keys.btnp.spc || keys.btnp.ent)) {
                playBtn.click()
            }
            break

        case Scene.gameplay:
            if (keys.btnp.pause || keys.btnp.esc) {
                playUiClick()
                pauseGame()
            }
            break

        case Scene.paused: {
            if (keys.btnp.pause || keys.btnp.esc) {
                playUiClick()
                unpauseGame()
                break
            }
            if (keys.btnp.restart) {
                playUiClick()
                startGame()
                break
            }
            if (keys.btnp.up) {
                pauseCursor =
                    (pauseCursor + pauseBtns.length - 1) % pauseBtns.length
                playUiClick()
            }
            if (keys.btnp.dn) {
                pauseCursor = (pauseCursor + 1) % pauseBtns.length
                playUiClick()
            }
            for (let i = 0; i < pauseBtns.length; i++) {
                pauseBtns[i].update()
                if (pauseBtns[i].hovered) {
                    pauseCursor = i
                    anyHover = true
                }
            }
            if (keys.btnp.spc || keys.btnp.ent) {
                pauseBtns[pauseCursor].click()
            }
            break
        }

        case Scene.powerup: {
            if (runTransition) break
            if (keys.btnp.k1) {
                powerupBtns[0].click()
                break
            }
            if (keys.btnp.k2) {
                powerupBtns[1].click()
                break
            }
            if (keys.btnp.k3) {
                powerupBtns[2].click()
                break
            }
            for (let i = 0; i < 3; i++) {
                powerupBtns[i].update()
                if (powerupBtns[i].hovered) {
                    hoveredPowerup = i as PowerupId
                    anyHover = true
                }
            }
            if (keys.btnp.rt) {
                const next = clamp(hoveredPowerup + 1, 0, 2) as PowerupId
                if (next !== hoveredPowerup) {
                    hoveredPowerup = next
                    playUiClick()
                }
            }
            if (keys.btnp.lf) {
                const next = clamp(hoveredPowerup - 1, 0, 2) as PowerupId
                if (next !== hoveredPowerup) {
                    hoveredPowerup = next
                    playUiClick()
                }
            }
            if (keys.btnp.spc || keys.btnp.ent) {
                powerupBtns[hoveredPowerup].click()
            }
            break
        }

        case Scene.gameover:
            retryBtn.update()
            titleBtn.update()
            anyHover = retryBtn.hovered || titleBtn.hovered
            if (keys.btnp.spc || keys.btnp.ent || keys.btnp.restart) {
                retryBtn.click()
            } else if (keys.btnp.esc) {
                titleBtn.click()
            }
            break
    }

    setCursorPointer(anyHover)

    if (runTransition && transition.tick(dt)) {
        runTransition = false
    }
}

const drawBackdropArena = (ctx: CTX, assets: Assets) => {
    // Live atmospheric wasteland backdrop under CRT shader
    ctx.fillStyle = BROWN
    ctx.fillRect(0, 0, WIDTH, HEIGHT)

    const driftX = uiTime * 14
    const driftY = uiTime * 5
    const rocks = [
        [24, 24, 0],
        [188, 38, 1],
        [98, 134, 0],
        [264, 128, 1],
        [52, 92, 1],
        [236, 72, 0],
    ]
    for (let i = 0; i < rocks.length; i++) {
        const rx = (((rocks[i][0] - driftX) % WIDTH) + WIDTH) % WIDTH
        const ry = (((rocks[i][1] - driftY) % HEIGHT) + HEIGHT) % HEIGHT
        ctx.drawImage(assets.rocks[rocks[i][2]], ~~rx, ~~ry)
    }

    // Idle hero + orbiting wisps in spotlight
    const hx = WIDTH / 2
    const hy = 72
    ctx.fillStyle = LGREEN + "24"
    ctx.beginPath()
    ctx.arc(hx, hy, 22 + Math.sin(uiTime * 2.4) * 2, 0, Math.PI * 2)
    ctx.fill()

    const heroFrame = assets.hero[[0, 1, 2, 0][~~(uiTime * 4) % 4]]
    ctx.drawImage(heroFrame, ~~(hx - 8), ~~(hy - 8))

    for (let o = 0; o < 2; o++) {
        const ang = uiTime * 2.2 + o * Math.PI
        ctx.drawImage(
            assets.orb,
            ~~(hx + Math.cos(ang) * 24 - 4),
            ~~(hy + Math.sin(ang) * 14 - 4),
        )
    }

    // Ambient patrol silhouettes at edges
    const blobFrame = assets.mob0[~~(uiTime * 4) % 3]
    ctx.drawImage(blobFrame, 32, ~~(104 + Math.sin(uiTime * 2) * 5))
    const ghostFrame = assets.mob3[3 + (~~(uiTime * 4) % 3)]
    ctx.drawImage(ghostFrame, 272, ~~(96 + Math.cos(uiTime * 1.8) * 5))

    // Concentric spotlight darkness matching gameplay atmosphere
    ctx.fillStyle = BLACK0 + "88"
    ctx.beginPath()
    ctx.arc(hx, hy + 4, 118, 0, Math.PI * 2)
    ctx.rect(WIDTH, 0, -WIDTH, HEIGHT)
    ctx.fill()
    ctx.fillStyle = BLACK0 + "55"
    ctx.beginPath()
    ctx.arc(hx, hy + 4, 82, 0, Math.PI * 2)
    ctx.rect(WIDTH, 0, -WIDTH, HEIGHT)
    ctx.fill()
}

const drawPixelPanel = (
    ctx: CTX,
    x: number,
    y: number,
    w: number,
    h: number,
    fill = BLACK0,
    border = DGREEN,
) => {
    ctx.fillStyle = fill
    ctx.fillRect(x, y, w, h)
    ctx.strokeStyle = BLACK1
    ctx.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1)
    ctx.strokeStyle = border
    ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3)
}

const drawPixelBtn = (
    ctx: CTX,
    b: Btn,
    label: string,
    active: boolean,
    size = 2,
    accent = DGREEN,
) => {
    ctx.fillStyle = BLACK0
    ctx.fillRect(b.x + 2, b.y + 2, b.w, b.h)
    ctx.fillStyle = active ? accent : BLACK1
    ctx.fillRect(b.x, b.y, b.w, b.h)
    ctx.strokeStyle = active ? WHITE : DGREEN
    ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1)
    const ty = b.y + ~~((b.h - size * 5) / 2)
    renderFontCentered(
        ctx,
        label,
        size,
        b.x + b.w / 2,
        ty,
        WHITE,
        BLACK0,
    )
}

const drawTitleLogo = (ctx: CTX, y: number) => {
    const parts: Array<{ t: string; c: string }> = [
        { t: "XII", c: RED },
        { t: "CUR SURVI", c: WHITE },
        { t: "I", c: RED },
        { t: "VORS", c: WHITE },
    ]
    const size = 3
    const full = "XIICUR SURVIIVORS"
    const totalW = measureFont(full, size)
    let cx = ~~((WIDTH - totalW) / 2)

    ctx.fillStyle = BLACK0
    renderFont(ctx, full, size, cx + 2, y + 2)
    ctx.fillStyle = BLACK1
    renderFont(ctx, full, size, cx + 1, y + 1)

    for (let i = 0; i < parts.length; i++) {
        ctx.fillStyle = parts[i].c
        renderFont(ctx, parts[i].t, size, cx, y)
        cx += measureFont(parts[i].t, size) + size
    }
}

export const renderUI = (ctx: CTX, assets: Assets) => {
    if (runTransition) {
        const norm = transition.ticks / TRANSITION_MS
        switch (scene) {
            case Scene.gameplay:
                if (prevScene === Scene.title || prevScene === Scene.gameover) {
                    const lerpval = 1 - norm
                    ctx.fillStyle = BLACK0
                    ctx.fillRect(0, 0, WIDTH, lerp(0, HEIGHT, lerpval))
                }
                break
            case Scene.powerup:
                ctx.fillStyle = BLACK0 + "99"
                ctx.fillRect(0, 0, WIDTH, HEIGHT)
                ctx.fillStyle = DDGREEN
                ctx.fillRect(14, 16, ~~(292 * norm), 148)
                return
        }
    }

    switch (scene) {
        case Scene.title: {
            drawBackdropArena(ctx, assets)
            drawTitleLogo(ctx, 20)

            renderFontCentered(
                ctx,
                "SURVIVE 13:00 TO LIFT THE CURSE",
                1,
                WIDTH / 2,
                42,
                LGREEN,
                BLACK0,
            )

            // Framed Play button
            drawPixelBtn(
                ctx,
                playBtn,
                buttonBlink || playBtn.hovered ? "> PLAY <" : "PLAY",
                playBtn.hovered || buttonBlink,
                2,
                DGREEN,
            )

            // Personal best badge (only when player has recorded a run)
            const best = getBest()
            if (best.score > 0) {
                renderFontCentered(
                    ctx,
                    "BEST: " + best.score + " KILLS  (" + formatTime(best.time) + ")",
                    1,
                    WIDTH / 2,
                    126,
                    WHITE,
                    BLACK0,
                )
            } else {
                renderFontCentered(
                    ctx,
                    "SPACE / ENTER OR CLICK TO START",
                    1,
                    WIDTH / 2,
                    126,
                    WHITE,
                    BLACK0,
                )
            }

            // Bottom pixel controls strip
            ctx.fillStyle = BLACK0 + "dd"
            ctx.fillRect(8, 146, WIDTH - 16, 26)
            ctx.strokeStyle = BLACK1
            ctx.strokeRect(8.5, 146.5, WIDTH - 17, 25)
            renderFontCentered(
                ctx,
                "WASD/ARROWS MOVE  AUTO-FIRE  P PAUSE  M MUTE  C CRT",
                1,
                WIDTH / 2,
                152,
                LGREEN,
            )
            renderFontCentered(
                ctx,
                "ORIGINAL BY SAUD (JS13K 2024)  -  ARCADE EDITION",
                1,
                WIDTH / 2,
                162,
                GREY,
            )
            break
        }

        case Scene.powerup: {
            ctx.fillStyle = BLACK0 + "bb"
            ctx.fillRect(0, 0, WIDTH, HEIGHT)

            drawPixelPanel(ctx, 12, 12, WIDTH - 24, HEIGHT - 24, BLACK0 + "f5", DGREEN)

            renderFontCentered(
                ctx,
                "LEVEL " + stats.level + "! SELECT UPGRADE",
                2,
                WIDTH / 2,
                21,
                WHITE,
                BLACK1,
            )

            ctx.imageSmoothingEnabled = false
            for (let i = 0; i < 3; i++) {
                const p = powerups[i]
                if (p === undefined) continue
                const b = powerupBtns[i]
                const sel = hoveredPowerup === i

                // Card shadow + body
                ctx.fillStyle = BLACK1
                ctx.fillRect(b.x + 2, b.y + 2, b.w, b.h)
                ctx.fillStyle = sel ? DDGREEN : "#27272c"
                ctx.fillRect(b.x, b.y, b.w, b.h)
                ctx.strokeStyle = sel ? WHITE : DGREEN
                ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1)
                if (sel) {
                    ctx.strokeStyle = LGREEN
                    ctx.strokeRect(b.x + 1.5, b.y + 1.5, b.w - 3, b.h - 3)
                }

                // Hotkey badge [1] [2] [3]
                ctx.fillStyle = sel ? WHITE : BLACK0
                ctx.fillRect(b.x + 4, b.y + 4, 13, 9)
                ctx.fillStyle = sel ? BLACK0 : LGREEN
                renderFont(ctx, "[" + (i + 1) + "]", 1, b.x + 5, b.y + 6)

                // Tag (NEW! / UPGRADE / +5 HP)
                const tag = powerupTag(p)
                const tagW = measureFont(tag, 1)
                ctx.fillStyle = tag === "NEW!" ? LGREEN : GREY
                renderFont(ctx, tag, 1, b.x + b.w - tagW - 4, b.y + 6)

                // Sprite icon centered
                const iconSize = 28
                const ix = b.x + ~~((b.w - iconSize) / 2)
                const iy = b.y + 18
                ctx.drawImage(assets.eBg, ix, iy, iconSize, iconSize)
                ctx.drawImage(powerupSprite(p, assets), ix, iy, iconSize, iconSize)

                // Clear 2-line upgrade label
                renderFontCentered(
                    ctx,
                    powerupText(p),
                    1,
                    b.x + b.w / 2,
                    b.y + 54,
                    WHITE,
                    BLACK0,
                )

                // Selected indicator pill at bottom of card
                if (sel) {
                    ctx.fillStyle = LGREEN
                    ctx.fillRect(b.x + 14, b.y + b.h - 13, b.w - 28, 9)
                    renderFontCentered(
                        ctx,
                        "PICK",
                        1,
                        b.x + b.w / 2,
                        b.y + b.h - 11,
                        BLACK0,
                    )
                }
            }

            renderFontCentered(
                ctx,
                "PRESS 1 / 2 / 3  OR  ARROWS + SPACE / CLICK",
                1,
                WIDTH / 2,
                148,
                LGREEN,
            )
            break
        }

        case Scene.paused: {
            ctx.fillStyle = BLACK0 + "aa"
            ctx.fillRect(0, 0, WIDTH, HEIGHT)
            drawPixelPanel(ctx, PAUSE_X, 20, PAUSE_W, 136, BLACK0 + "f5", DGREEN)

            renderFontCentered(ctx, "PAUSED", 2, WIDTH / 2, 29, WHITE, BLACK1)
            renderFontCentered(
                ctx,
                "KILLS:" + stats.score + "  LV:" + stats.level + "  " + formatTime(stats.time),
                1,
                WIDTH / 2,
                46,
                LGREEN,
            )

            const labels = [
                "RESUME [P/ESC]",
                "RESTART [R]",
                "SOUND: " + (isMuted() ? "OFF" : "ON") + " [M]",
                "CRT FILTER: " + (isCrtEnabled() ? "ON" : "OFF") + " [C]",
                "TITLE SCREEN",
            ]
            for (let i = 0; i < pauseBtns.length; i++) {
                const b = pauseBtns[i]
                const sel = pauseCursor === i
                ctx.fillStyle = sel ? DGREEN : BLACK1
                ctx.fillRect(b.x, b.y, b.w, b.h)
                ctx.strokeStyle = sel ? WHITE : DDGREEN
                ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1)
                renderFontCentered(
                    ctx,
                    sel ? "> " + labels[i] + " <" : labels[i],
                    1,
                    b.x + b.w / 2,
                    b.y + 4,
                    WHITE,
                )
            }
            break
        }

        case Scene.gameplay:
            break

        case Scene.gameover: {
            drawBackdropArena(ctx, assets)
            ctx.fillStyle = BLACK0 + "aa"
            ctx.fillRect(0, 0, WIDTH, HEIGHT)

            drawPixelPanel(ctx, 48, 18, 224, 144, BLACK0 + "f5", stats.won ? LGREEN : RED)

            renderFontCentered(
                ctx,
                stats.won ? "CURSE LIFTED!" : "GAME OVER!",
                3,
                WIDTH / 2,
                28,
                stats.won ? LGREEN : RED,
                BLACK1,
            )

            if (stats.won) {
                renderFontCentered(
                    ctx,
                    "YOU SURVIVED ALL 13 MINUTES!",
                    1,
                    WIDTH / 2,
                    49,
                    WHITE,
                )
            } else if (stats.newBest) {
                renderFontCentered(
                    ctx,
                    "NEW PERSONAL RECORD!",
                    1,
                    WIDTH / 2,
                    49,
                    LGREEN,
                )
            }

            // 2x2 Stats summary box
            const best = getBest()
            const bx = 64
            const by = 62
            const bw = 192
            const bh = 52
            ctx.fillStyle = BLACK1
            ctx.fillRect(bx, by, bw, bh)
            ctx.strokeStyle = DDGREEN
            ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1)

            const rows: Array<[string, string, string]> = [
                ["KILLS", String(stats.score), WHITE],
                ["TIME SURVIVED", formatTime(stats.time), WHITE],
                ["LEVEL REACHED", "LV " + stats.level, LGREEN],
                ["BEST KILLS", String(best.score), LGREEN],
            ]
            for (let r = 0; r < rows.length; r++) {
                const ry = by + 7 + r * 11
                ctx.fillStyle = GREY
                renderFont(ctx, rows[r][0], 1, bx + 10, ry)
                const vw = measureFont(rows[r][1], 1)
                ctx.fillStyle = rows[r][2]
                renderFont(ctx, rows[r][1], 1, bx + bw - vw - 10, ry)
            }

            drawPixelBtn(
                ctx,
                retryBtn,
                "PLAY AGAIN",
                retryBtn.hovered || buttonBlink,
                1,
                DGREEN,
            )
            drawPixelBtn(
                ctx,
                titleBtn,
                "TITLE",
                titleBtn.hovered,
                1,
                DDGREEN,
            )

            renderFontCentered(
                ctx,
                "SPACE / ENTER TO RETRY   ESC FOR TITLE",
                1,
                WIDTH / 2,
                150,
                GREY,
            )
            break
        }
    }
}
