import { JOYSTICK_SIZE } from "../const"
import { unlockAudio } from "../sound"
import { clamp, limitMagnitude, type Vec2 } from "./math"

export type Keys = {
    /** Direction keys, normalized */
    dir: Vec2
    /** Pointer position, normalized */
    ptr: Vec2
    /** Position when touch starts, only set when touch feature is detected
     * touch is happening, range: [0, 1] */
    touchStartPos: Vec2 | undefined
    /** Clamped position when dragging virtual joystick, range: [0, 1] */
    clampedTouchPos: Vec2
    /** True if key is down */
    btn: {
        spc: boolean
        clk: boolean
        ent: boolean
        esc: boolean
        pause: boolean
        mute: boolean
        restart: boolean
        crt: boolean
        k1: boolean
        k2: boolean
        k3: boolean
    }
    /** True only if key is just pressed (not pressed last frame) */
    btnp: {
        up: boolean
        dn: boolean
        lf: boolean
        rt: boolean
        spc: boolean
        clk: boolean
        ent: boolean
        esc: boolean
        pause: boolean
        mute: boolean
        restart: boolean
        crt: boolean
        k1: boolean
        k2: boolean
        k3: boolean
    }
}

export const keys: Keys = {
    dir: {
        x: 0,
        y: 0,
    },
    ptr: { x: 0, y: 0 },
    touchStartPos: undefined,
    clampedTouchPos: { x: 0, y: 0 },
    btn: {
        spc: false,
        clk: false,
        ent: false,
        esc: false,
        pause: false,
        mute: false,
        restart: false,
        crt: false,
        k1: false,
        k2: false,
        k3: false,
    },
    btnp: {
        up: false,
        lf: false,
        dn: false,
        rt: false,
        spc: false,
        clk: false,
        ent: false,
        esc: false,
        pause: false,
        mute: false,
        restart: false,
        crt: false,
        k1: false,
        k2: false,
        k3: false,
    },
}

let inputCanvas: HTMLCanvasElement | undefined

export const setCursorPointer = (pointer: boolean) => {
    if (inputCanvas) {
        inputCanvas.style.cursor = pointer ? "pointer" : "default"
    }
}

/**
 * Initialize onkey listeners
 */
export const initInput = (
    canvas: HTMLCanvasElement,
    width: number,
    height: number,
) => {
    inputCanvas = canvas
    let dirty = false
    let gamepad: Gamepad | undefined = undefined
    const hasTouch =
        "ontouchstart" in window || (navigator.maxTouchPoints ?? 0) > 0
    const dirPressed = {
        up: false,
        lf: false,
        dn: false,
        rt: false,
    }
    const lastFrame = {
        up: false,
        lf: false,
        dn: false,
        rt: false,
        spc: false,
        clk: false,
        ent: false,
        esc: false,
        pause: false,
        mute: false,
        restart: false,
        crt: false,
        k1: false,
        k2: false,
        k3: false,
    }

    const updatePtr = (clientX: number, clientY: number) => {
        const rect = canvas.getBoundingClientRect()
        if (rect.width > 0 && rect.height > 0) {
            keys.ptr.x = (clientX - rect.left) / rect.width
            keys.ptr.y = (clientY - rect.top) / rect.height
        }
    }

    const setKeyState = (pressed: boolean) => (e: KeyboardEvent) => {
        const { code } = e
        if (pressed) unlockAudio()
        if (
            code === "ArrowUp" ||
            code === "ArrowDown" ||
            code === "ArrowLeft" ||
            code === "ArrowRight" ||
            code === "Space"
        ) {
            e.preventDefault()
        }
        dirty = true
        switch (code) {
            case "ArrowUp":
            case "KeyW":
                dirPressed.up = pressed
                break
            case "ArrowDown":
            case "KeyS":
                dirPressed.dn = pressed
                break
            case "ArrowLeft":
            case "KeyA":
                dirPressed.lf = pressed
                break
            case "ArrowRight":
            case "KeyD":
                dirPressed.rt = pressed
                break
            case "Space":
                keys.btn.spc = pressed
                break
            case "Enter":
            case "NumpadEnter":
                keys.btn.ent = pressed
                break
            case "Escape":
                keys.btn.esc = pressed
                break
            case "KeyP":
                keys.btn.pause = pressed
                break
            case "KeyM":
                keys.btn.mute = pressed
                break
            case "KeyR":
                keys.btn.restart = pressed
                break
            case "KeyC":
                keys.btn.crt = pressed
                break
            case "Digit1":
            case "Numpad1":
                keys.btn.k1 = pressed
                break
            case "Digit2":
            case "Numpad2":
                keys.btn.k2 = pressed
                break
            case "Digit3":
            case "Numpad3":
                keys.btn.k3 = pressed
                break
        }
    }

    window.addEventListener("keydown", setKeyState(true), { passive: false })
    window.addEventListener("keyup", setKeyState(false))
    window.addEventListener("blur", () => {
        dirPressed.up = dirPressed.dn = dirPressed.lf = dirPressed.rt = false
        keys.dir.x = keys.dir.y = 0
        keys.btn.spc = keys.btn.clk = keys.btn.ent = false
    })

    // not using `window` breaks chrome
    window.ongamepadconnected = (e) => {
        // only consider gamepads with analog sticks
        if (e.gamepad.axes.length > 1 && e.gamepad.buttons.length > 0) {
            gamepad = e.gamepad
        }
    }
    window.ongamepaddisconnected = () => {
        gamepad = undefined
    }

    oncontextmenu = (e) => {
        e.preventDefault()
    }

    canvas.onpointerdown = (e) => {
        unlockAudio()
        updatePtr(e.clientX, e.clientY)
        keys.btn.clk = true
    }
    window.addEventListener("pointerup", () => {
        keys.btn.clk = false
    })
    canvas.onpointermove = (e) => {
        updatePtr(e.clientX, e.clientY)
    }

    if (hasTouch) {
        canvas.ontouchstart =
            canvas.ontouchmove =
            canvas.ontouchend =
            canvas.ontouchcancel =
                (e) => {
                    e.preventDefault()
                    if (e.touches.length > 0) {
                        const touch = e.touches[0]
                        updatePtr(touch.clientX, touch.clientY)
                    }
                }
    }

    return () => {
        if (dirty) {
            keys.dir.x = keys.dir.y = 0
            keys.dir.x += dirPressed.rt ? 1 : 0
            keys.dir.x -= dirPressed.lf ? 1 : 0
            keys.dir.y -= dirPressed.up ? 1 : 0
            keys.dir.y += dirPressed.dn ? 1 : 0
            limitMagnitude(keys.dir)
            dirty = false
        }

        if (gamepad) {
            const pads = navigator.getGamepads?.()
            const activePad = pads?.[gamepad.index] ?? gamepad
            if (activePad) {
                const ax = Math.abs(activePad.axes[0]) > 0.15 ? activePad.axes[0] : 0
                const ay = Math.abs(activePad.axes[1]) > 0.15 ? activePad.axes[1] : 0
                if (ax !== 0 || ay !== 0) {
                    keys.dir.x = ax
                    keys.dir.y = ay
                    limitMagnitude(keys.dir)
                }
                if (activePad.buttons[0]?.pressed) keys.btn.spc = true
            }
        }

        if (hasTouch) {
            if (keys.btn.clk) {
                if (keys.touchStartPos) {
                    const maxWidth = JOYSTICK_SIZE / width
                    const maxHeight = JOYSTICK_SIZE / height
                    keys.clampedTouchPos.x = clamp(
                        keys.ptr.x - keys.touchStartPos.x,
                        -maxWidth,
                        maxWidth,
                    )
                    keys.clampedTouchPos.y = clamp(
                        keys.ptr.y - keys.touchStartPos.y,
                        -maxHeight,
                        maxHeight,
                    )
                    keys.dir.x = keys.clampedTouchPos.x / maxWidth
                    keys.dir.y = keys.clampedTouchPos.y / maxHeight
                    limitMagnitude(keys.dir)
                } else {
                    keys.touchStartPos = {
                        x: keys.ptr.x,
                        y: keys.ptr.y,
                    }
                }
            } else {
                if (keys.touchStartPos) {
                    keys.touchStartPos = undefined
                    keys.dir.x = 0
                    keys.dir.y = 0
                }
            }
        }

        keys.btnp.up = dirPressed.up && !lastFrame.up
        keys.btnp.dn = dirPressed.dn && !lastFrame.dn
        keys.btnp.lf = dirPressed.lf && !lastFrame.lf
        keys.btnp.rt = dirPressed.rt && !lastFrame.rt
        keys.btnp.clk = keys.btn.clk && !lastFrame.clk
        keys.btnp.spc = keys.btn.spc && !lastFrame.spc
        keys.btnp.ent = keys.btn.ent && !lastFrame.ent
        keys.btnp.esc = keys.btn.esc && !lastFrame.esc
        keys.btnp.pause = keys.btn.pause && !lastFrame.pause
        keys.btnp.mute = keys.btn.mute && !lastFrame.mute
        keys.btnp.restart = keys.btn.restart && !lastFrame.restart
        keys.btnp.crt = keys.btn.crt && !lastFrame.crt
        keys.btnp.k1 = keys.btn.k1 && !lastFrame.k1
        keys.btnp.k2 = keys.btn.k2 && !lastFrame.k2
        keys.btnp.k3 = keys.btn.k3 && !lastFrame.k3

        lastFrame.up = dirPressed.up
        lastFrame.dn = dirPressed.dn
        lastFrame.lf = dirPressed.lf
        lastFrame.rt = dirPressed.rt
        lastFrame.clk = keys.btn.clk
        lastFrame.spc = keys.btn.spc
        lastFrame.ent = keys.btn.ent
        lastFrame.esc = keys.btn.esc
        lastFrame.pause = keys.btn.pause
        lastFrame.mute = keys.btn.mute
        lastFrame.restart = keys.btn.restart
        lastFrame.crt = keys.btn.crt
        lastFrame.k1 = keys.btn.k1
        lastFrame.k2 = keys.btn.k2
        lastFrame.k3 = keys.btn.k3
    }
}
