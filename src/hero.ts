import { cam, triggerShake } from "./cam"
import { addPhysicsComp } from "./components/physics"
import { addRenderComp } from "./components/render"
import {
    HEIGHT,
    HERO_MOB_COLLISION_PROXIMITY,
    VULNERABILITY_MS,
    SPRITE_ANIM_RATE_MS,
    WIDTH,
    WHITE,
} from "./const"
import { ticker } from "./core/interpolation"
import { aabb } from "./core/math"
import { endGame, prerpareDeathScene } from "./scene"
import { playHit, playHurt } from "./sound"
import { stats } from "./stat"

const enum State {
    idle,
    moving,
    dead,
}

const SIZE = 8
const center = SIZE / 2
// used for checking hero proximity(for collisions)
let pendingDamage = 0
let invulnerable = false
let flipped = false
let state = State.idle

export const hero = {
    x: WIDTH / 2,
    y: HEIGHT / 2,
}

const vulnerability = ticker(VULNERABILITY_MS)
const frameChange = ticker(SPRITE_ANIM_RATE_MS)
const deathAnim = ticker(1800)
const ms200 = ticker(220)
const s1400 = ticker(1400)

let currentFrame = 0
const frames = {
    [State.idle]: [0, 1, 2, 0],
    [State.moving]: [3, 0, 4, 0],
    [State.dead]: [0, 0, 0, 0],
}
const maxFrames = frames[State.idle].length

let unloadPhysics: (() => void) | undefined
let unloadRender: (() => void) | undefined

export const unloadHero = () => {
    unloadPhysics?.()
    unloadRender?.()
    unloadPhysics = undefined
    unloadRender = undefined
}

export const loadHero = () => {
    unloadHero()
    hero.x = WIDTH / 2
    hero.y = HEIGHT / 2
    stats.health = stats.maxHealth || 100
    state = State.idle
    pendingDamage = 0
    flipped = false
    invulnerable = false

    vulnerability.clear()
    frameChange.clear()
    deathAnim.clear()
    ms200.clear()
    s1400.clear()

    unloadPhysics = addPhysicsComp((dt, keys) => {
        if (state === State.dead) {
            if (deathAnim.tick(dt)) {
                endGame()
            }
            ms200.tick(dt)
            s1400.tick(dt)
            return
        }
        // movement
        hero.x += keys.dir.x * stats.speed * dt
        hero.y += keys.dir.y * stats.speed * dt
        if (keys.dir.x === 0 && keys.dir.y === 0) {
            state = State.idle
        } else {
            state = State.moving
            if (keys.dir.x !== 0) {
                flipped = keys.dir.x < 0
            }
        }

        // vulnerability
        if (invulnerable) {
            invulnerable = !vulnerability.tick(dt)
        }
        // reduce health and check if dead
        if (pendingDamage > 0) {
            stats.health -= 1
            pendingDamage -= 1
            if (stats.health <= 0) {
                stats.health = 0
                prerpareDeathScene()
                state = State.dead
            }
        }

        // animation frame
        if (frameChange.tick(dt)) {
            currentFrame = (currentFrame + 1) % maxFrames
        }
    })

    unloadRender = addRenderComp((ctx, assets) => {
        // blink if invulnerable
        if (
            invulnerable &&
            vulnerability.ticks % 10 === 0 &&
            state !== State.dead
        ) {
            return
        }
        const dirOffset = flipped ? 5 : 0
        const frame = assets.hero[frames[state][currentFrame] + dirOffset]
        if (state !== State.dead) {
            ctx.drawImage(
                frame,
                ~~(hero.x - center - cam.x),
                ~~(hero.y - center - cam.y),
            )
        } else {
            const time = deathAnim.ticks
            if (time < 300) {
                ctx.drawImage(
                    frame,
                    ~~(hero.x - center - cam.x),
                    ~~(hero.y - center - cam.y),
                )
            } else if (time < 1400) {
                ctx.drawImage(
                    frame,
                    ~~(hero.x - center - cam.x),
                    ~~(hero.y - center - cam.y),
                )
                const lerp = ms200.ticks / 220
                ctx.strokeStyle = WHITE
                ctx.beginPath()
                ctx.arc(
                    hero.x + 4 - cam.x,
                    hero.y + 4 - cam.y,
                    lerp * 24,
                    0,
                    Math.PI * 2,
                )
                if (lerp === 0) {
                    playHit()
                }
                ctx.stroke()
            } else {
                if (s1400.ticks === 0) {
                    playHurt()
                }
            }
        }
    })
}

export const hitHero = (amt: number) => {
    if (!invulnerable && state !== State.dead) {
        pendingDamage += amt
        invulnerable = true
        vulnerability.reset()
        stats.hurtFlash = 260
        triggerShake(2.6, 150)
        playHurt()
    }
}

export const isHittingHero = (x: number, y: number, w: number, h: number) => {
    return aabb(hero.x, hero.y, SIZE, SIZE, x, y, w, h)
}

export const isNearHero = (x: number, y: number, w: number, h: number) => {
    return aabb(
        hero.x - HERO_MOB_COLLISION_PROXIMITY / 2,
        hero.y - HERO_MOB_COLLISION_PROXIMITY / 2,
        HERO_MOB_COLLISION_PROXIMITY,
        HERO_MOB_COLLISION_PROXIMITY,
        x,
        y,
        w,
        h,
    )
}
