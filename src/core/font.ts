import { FONT_SIZE, WHITE } from "../const"
import { texture } from "./canvas"

// source: https://github.com/PaulBGD/PixelFont
// prettier-ignore
const letters: Record<string, number[][]> = {
    'A': [
        [0, 1],
        [1, 0, 1],
        [1, 0, 1],
        [1, 1, 1],
        [1, 0, 1]
    ],
    'B': [
        [1, 1],
        [1, 0, 1],
        [1, 1, 1],
        [1, 0, 1],
        [1, 1]
    ],
    'C': [
        [1, 1, 1],
        [1],
        [1],
        [1],
        [1, 1, 1]
    ],
    'D': [
        [1, 1],
        [1, 0, 1],
        [1, 0, 1],
        [1, 0, 1],
        [1, 1]
    ],
    'E': [
        [1, 1, 1],
        [1],
        [1, 1, 1],
        [1],
        [1, 1, 1]
    ],
    'F': [
        [1, 1, 1],
        [1],
        [1, 1],
        [1],
        [1]
    ],
    'G': [
        [0, 1, 1],
        [1],
        [1, 0, 1, 1],
        [1, 0, 0, 1],
        [0, 1, 1]
    ],
    'H': [
        [1, 0, 1],
        [1, 0, 1],
        [1, 1, 1],
        [1, 0, 1],
        [1, 0, 1]
    ],
    'I': [
        [1, 1, 1],
        [0, 1],
        [0, 1],
        [0, 1],
        [1, 1, 1]
    ],
    'J': [
        [1, 1, 1],
        [0, 0, 1],
        [0, 0, 1],
        [1, 0, 1],
        [1, 1, 1]
    ],
    'K': [
        [1, 0, 0, 1],
        [1, 0, 1],
        [1, 1],
        [1, 0, 1],
        [1, 0, 0, 1]
    ],
    'L': [
        [1],
        [1],
        [1],
        [1],
        [1, 1, 1]
    ],
    'M': [
        [1, 1, 1, 1, 1],
        [1, 0, 1, 0, 1],
        [1, 0, 1, 0, 1],
        [1, 0, 0, 0, 1],
        [1, 0, 0, 0, 1]
    ],
    'N': [
        [1, 0, 0, 1],
        [1, 1, 0, 1],
        [1, 0, 1, 1],
        [1, 0, 0, 1],
        [1, 0, 0, 1]
    ],
    'O': [
        [1, 1, 1],
        [1, 0, 1],
        [1, 0, 1],
        [1, 0, 1],
        [1, 1, 1]
    ],
    'P': [
        [1, 1, 1],
        [1, 0, 1],
        [1, 1, 1],
        [1],
        [1]
    ],
    'Q': [
        [0, 1, 1],
        [1, 0, 0, 1],
        [1, 0, 0, 1],
        [1, 0, 1, 1],
        [1, 1, 1, 1]
    ],
    'R': [
        [1, 1],
        [1, 0, 1],
        [1, 0, 1],
        [1, 1],
        [1, 0, 1]
    ],
    'S': [
        [1, 1, 1],
        [1],
        [1, 1, 1],
        [0, 0, 1],
        [1, 1, 1]
    ],
    'T': [
        [1, 1, 1],
        [0, 1],
        [0, 1],
        [0, 1],
        [0, 1]
    ],
    'U': [
        [1, 0, 1],
        [1, 0, 1],
        [1, 0, 1],
        [1, 0, 1],
        [1, 1, 1]
    ],
    'V': [
        [1, 0, 0, 0, 1],
        [1, 0, 0, 0, 1],
        [0, 1, 0, 1],
        [0, 1, 0, 1],
        [0, 0, 1]
    ],
    'W': [
        [1, 0, 0, 0, 1],
        [1, 0, 0, 0, 1],
        [1, 0, 0, 0, 1],
        [1, 0, 1, 0, 1],
        [1, 1, 1, 1, 1]
    ],
    'X': [
        [1, 0, 0, 0, 1],
        [0, 1, 0, 1],
        [0, 0, 1],
        [0, 1, 0, 1],
        [1, 0, 0, 0, 1]
    ],
    'Y': [
        [1, 0, 1],
        [1, 0, 1],
        [0, 1],
        [0, 1],
        [0, 1]
    ],
    'Z': [
        [1, 1, 1, 1, 1],
        [0, 0, 0, 1],
        [0, 0, 1],
        [0, 1],
        [1, 1, 1, 1, 1]
    ],
    '0': [
        [1, 1, 1],
        [1, 0, 1],
        [1, 0, 1],
        [1, 0, 1],
        [1, 1, 1]
    ],
    '1': [
        [0, 1],
        [0, 1],
        [0, 1],
        [0, 1],
        [0, 1]
    ],
    '2': [
        [1,1,1],
        [0,0,1],
        [1,1,1],
        [1,0,0],
        [1,1,1]
    ],
    '3':[
        [1,1,1],
        [0,0,1],
        [1,1,1],
        [0,0,1],
        [1,1,1]
    ],
    '4':[
        [1,0,1],
        [1,0,1],
        [1,1,1],
        [0,0,1],
        [0,0,1]
    ],
    '5':[
        [1,1,1],
        [1,0,0],
        [1,1,1],
        [0,0,1],
        [1,1,1]
    ],
    '6':[
        [1,1,1],
        [1,0,0],
        [1,1,1],
        [1,0,1],
        [1,1,1]
    ],
    '7':[
        [1,1,1],
        [0,0,1],
        [0,0,1],
        [0,0,1],
        [0,0,1]
    ],
    '8':[
        [1,1,1],
        [1,0,1],
        [1,1,1],
        [1,0,1],
        [1,1,1]
    ],
    '9':[
        [1,1,1],
        [1,0,1],
        [1,1,1],
        [0,0,1],
        [1,1,1]
    ],
    ' ': [
        [0, 0],
        [0, 0],
        [0, 0],
        [0, 0],
        [0, 0]
    ],
    '.': [
        [],
        [],
        [],
        [1, 1],
        [1, 1]
    ],
    '-':[
        [],
        [],
        [1, 1],
        [],
        []
    ],
    '_':[
        [],
        [],
        [],
        [],
        [1, 1, 1],
    ],
    '%':[
        [1, 0, 0, 0, 1],
        [0, 0, 0, 1],
        [0, 0, 1],
        [0, 1],
        [1, 0, 0, 0, 1],
    ],
    '/':[
        [0, 0, 0, 0, 1],
        [0, 0, 0, 1],
        [0, 0, 1],
        [0, 1],
        [1],
    ],
    'x':[
        [],
        [],
        [1, 0, 1],
        [0, 1],
        [1, 0, 1],
    ],
    '+':[
        [],
        [],
        [0, 1],
        [1, 1, 1],
        [0, 1],
    ],
    ':':[
        [],
        [1],
        [],
        [1],
        [],
        [],
    ],
    '!':[
        [1],
        [1],
        [1],
        [0],
        [1],
    ],
    '[':[
        [1, 1],
        [1],
        [1],
        [1],
        [1, 1],
    ],
    ']':[
        [1, 1],
        [0, 1],
        [0, 1],
        [0, 1],
        [1, 1],
    ],
    '(':[
        [0, 1],
        [1],
        [1],
        [1],
        [0, 1],
    ],
    ')':[
        [1],
        [0, 1],
        [0, 1],
        [0, 1],
        [1],
    ],
    ',':[
        [],
        [],
        [],
        [0, 1],
        [1],
    ],
    '>':[
        [1],
        [0, 1],
        [0, 0, 1],
        [0, 1],
        [1],
    ],
    '<':[
        [0, 0, 1],
        [0, 1],
        [1],
        [0, 1],
        [0, 0, 1],
    ],
};

export const measureFont = (str: string, size = FONT_SIZE) => {
    const up = str.toUpperCase()
    let maxW = 0
    let currW = 0
    for (let i = 0; i < up.length; i++) {
        const ch = up[i]
        if (ch === "\n") {
            maxW = Math.max(maxW, currW > 0 ? currW - size : 0)
            currW = 0
            continue
        }
        const letter = letters[ch] ?? letters[str[i]] ?? letters[" "]
        let w = 0
        for (let r = 0; r < letter.length; r++) {
            w = Math.max(w, letter[r].length * size)
        }
        currW += w + size
    }
    return Math.max(maxW, currW > 0 ? currW - size : 0)
}

export const renderFont = (
    ctx: CanvasRenderingContext2D,
    str: string,
    size: number,
    x: number,
    y: number,
) => {
    let currX = x
    let currY = y
    for (let i = 0; i < str.length; i++) {
        const ch = str[i]
        if (ch === "\n") {
            currY += size * 6
            currX = x
            continue
        }
        const letter = letters[ch] ?? letters[ch.toUpperCase()] ?? letters[" "]
        let lineY = currY
        let addX = 0
        for (let rowIdx = 0; rowIdx < letter.length; rowIdx++) {
            const row = letter[rowIdx]
            for (let colIdx = 0; colIdx < row.length; colIdx++) {
                if (row[colIdx]) {
                    ctx.fillRect(~~(currX + colIdx * size), ~~lineY, size, size)
                }
            }
            addX = Math.max(addX, row.length * size)
            lineY += size
        }
        currX += size + addX
    }
}

export const renderFontCentered = (
    ctx: CanvasRenderingContext2D,
    str: string,
    size: number,
    cx: number,
    y: number,
    color?: string,
    shadowColor?: string,
) => {
    const lines = str.split("\n")
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i]
        const w = measureFont(line, size)
        const lx = ~~(cx - w / 2)
        const ly = ~~(y + i * (size * 6 + 1))
        if (shadowColor) {
            ctx.fillStyle = shadowColor
            renderFont(ctx, line, size, lx + 1, ly + 1)
        }
        if (color) {
            ctx.fillStyle = color
        }
        renderFont(ctx, line, size, lx, ly)
    }
}

// build cache
const letterCache: Record<string, { i: HTMLCanvasElement; w: number }> = {}
for (const letter in letters) {
    const fontWidth = Math.max(
        1,
        Math.max(...letters[letter].map((v) => v.length)) * FONT_SIZE,
    )
    const tex = texture(
        (ctx) => {
            ctx.fillStyle = WHITE
            renderFont(ctx, letter, FONT_SIZE, 0, 0)
        },
        fontWidth,
        // height is always 5
        FONT_SIZE * 5,
    )
    letterCache[letter] = {
        i: tex,
        w: fontWidth,
    }
}

/**
 * This is faster as it uses cached bitmap fonts generated at init time
 * But has a fixed font size.
 */
export const renderFontTex = (
    ctx: CanvasRenderingContext2D,
    str: string,
    x: number,
    y: number,
) => {
    let currX = x
    let currY = y
    for (let i = 0; i < str.length; i++) {
        const chr = str[i]
        if (chr === "\n") {
            // height is always 5
            currY += FONT_SIZE * 5 + 2
            currX = x
        } else {
            const font =
                letterCache[chr] ??
                letterCache[chr.toUpperCase()] ??
                letterCache[" "]
            ctx.drawImage(font.i, ~~currX, ~~currY)
            currX += font.w + FONT_SIZE
        }
    }
}
