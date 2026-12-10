import { loadCam, unloadCam } from "./cam"
import { loadCoin, unloadCoin } from "./coin"
import { physicsPause } from "./components/physics"
import { obsEmit, obsStart } from "./core/observer"
import { loadFloor, unloadFloor } from "./floor"
import { loadHero, unloadHero } from "./hero"
import { loadHud, unloadHud } from "./hud"
import { loadMob, unloadMob } from "./mob"
import { Observable } from "./observables"
import { playTheme, setMusicDim, stopTheme } from "./sound"
import { recordRunBest, resetStats, submitOwaScore } from "./stat"
import { loadText, unloadText } from "./text"
import { loadWeapon, unloadWeapon } from "./weapon"

export const enum Scene {
    intro,
    title,
    gameplay,
    powerup,
    paused,
    gameover,
}

let scene: Scene = Scene.title
let entitiesLoaded = false
obsStart(Observable.scene)

const unloadGameEntities = () => {
    if (entitiesLoaded) {
        entitiesLoaded = false
        physicsPause(false)
        unloadCam()
        unloadFloor()
        unloadMob()
        unloadCoin()
        unloadHero()
        unloadWeapon()
        unloadHud()
        unloadText()
    }
}

const loadGameEntities = () => {
    unloadGameEntities()
    // order matters
    loadCam()
    loadFloor()
    loadHero()
    loadCoin()
    loadMob()
    loadWeapon()
    loadText()
    loadHud()
    entitiesLoaded = true
}

export const loadIntro = () => {
    unloadGameEntities()
    scene = Scene.title
    obsEmit(Observable.scene, scene)
}

export const loadTitle = () => {
    stopTheme()
    unloadGameEntities()
    scene = Scene.title
    obsEmit(Observable.scene, scene)
}

export const startGame = () => {
    resetStats()
    loadGameEntities()
    physicsPause(false)
    scene = Scene.gameplay
    obsEmit(Observable.scene, scene)
    playTheme()
}

export const endGame = () => {
    submitOwaScore()
    recordRunBest()
    unloadGameEntities()
    scene = Scene.gameover
    obsEmit(Observable.scene, scene)
    stopTheme()
}

export const powerupMenu = () => {
    physicsPause(true)
    setMusicDim(true)
    scene = Scene.powerup
    obsEmit(Observable.scene, scene)
}

export const pauseGame = () => {
    if (scene !== Scene.gameplay) return
    physicsPause(true)
    setMusicDim(true)
    scene = Scene.paused
    obsEmit(Observable.scene, scene)
}

export const unpauseGame = () => {
    if (scene !== Scene.paused) return
    physicsPause(false)
    setMusicDim(false)
    scene = Scene.gameplay
    obsEmit(Observable.scene, scene)
}

export const prerpareDeathScene = () => {
    submitOwaScore()
    unloadHud()
    unloadWeapon()
    unloadCam()
    stopTheme()
    obsEmit(Observable.scene, scene)
}

export const resumeGame = () => {
    physicsPause(false)
    setMusicDim(false)
    scene = Scene.gameplay
    obsEmit(Observable.scene, scene)
}
