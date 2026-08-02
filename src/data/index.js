import { apartmentArc, apartmentScenes } from './apartment.js'
import { elevatorArc, elevatorScenes } from './elevator.js'
import { microbusArc, microbusScenes } from './microbus.js'
import { coffeeArc, coffeeScenes } from './coffee.js'
import { endings } from './endings.js'

// -----------------------------------------------------------------------
// To add a new arc (wedding, supermarket, hospital, metro, university,
// government office...): create src/data/<arc>.js following the exact
// shape of apartment.js (an `xArc` metadata object + `xScenes` array),
// export its endings into endings.js with a matching `arc` id, then
// import + spread it below. Nothing else in the app needs to change —
// Home, Game, Collection and the engine all read from these maps.
// -----------------------------------------------------------------------

export const arcList = [apartmentArc, elevatorArc, microbusArc, coffeeArc]

export const arcs = Object.fromEntries(arcList.map((arc) => [arc.id, arc]))

const allScenes = [...apartmentScenes, ...elevatorScenes, ...microbusScenes, ...coffeeScenes]

export const scenesById = Object.fromEntries(allScenes.map((s) => [s.id, s]))

export const endingsList = endings
export const endingsById = Object.fromEntries(endings.map((e) => [e.id, e]))

export const secretEndingIds = endings.filter((e) => e.secret).map((e) => e.id)

export const totalEndingsCount = endings.length
export const totalScenesCount = allScenes.length
