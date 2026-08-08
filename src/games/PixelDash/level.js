// Hand-authored level data for Pixel Dash — an original side-scrolling
// platformer (deliberately not using any licensed character design).
// All coordinates are in world pixels; canvas render size is
// CANVAS_W x CANVAS_H and the camera scrolls to follow the player.

export const CANVAS_W = 800
export const CANVAS_H = 400
export const GROUND_Y = 360
export const GRAVITY = 0.62
export const JUMP_VELOCITY = -11.5
export const MOVE_SPEED = 3.4
export const LEVEL_WIDTH = 2600

// Ground segments — gaps between them are pits (fall in = lose a life).
export const groundSegments = [
  { x: 0, w: 380 },
  { x: 460, w: 260 },
  { x: 800, w: 420 },
  { x: 1320, w: 200 },
  { x: 1620, w: 500 },
  { x: 2220, w: 380 },
]

// Floating platforms (rendered + collidable on top).
export const floatingPlatforms = [
  { x: 540, y: 260, w: 120, h: 18 },
  { x: 900, y: 220, w: 110, h: 18 },
  { x: 1150, y: 280, w: 100, h: 18 },
  { x: 1720, y: 240, w: 140, h: 18 },
  { x: 1980, y: 190, w: 100, h: 18 },
]

export const coins = [
  { x: 200, y: 300 },
  { x: 600, y: 220 },
  { x: 950, y: 180 },
  { x: 1000, y: 180 },
  { x: 1200, y: 240 },
  { x: 1400, y: 300 },
  { x: 1760, y: 200 },
  { x: 2020, y: 150 },
]

// Ground-patrolling enemies: back-and-forth between x0 and x0+range.
export const enemies = [
  { x0: 900, range: 220, y: GROUND_Y - 28, speed: 1.3 },
  { x0: 1700, range: 300, y: GROUND_Y - 28, speed: 1.5 },
  { x0: 2260, range: 260, y: GROUND_Y - 28, speed: 1.4 },
]

export const goal = { x: 2520, y: GROUND_Y - 90, w: 24, h: 90 }

export const PLAYER_START = { x: 40, y: GROUND_Y - 40 }
export const PLAYER_W = 30
export const PLAYER_H = 40
export const ENEMY_W = 30
export const ENEMY_H = 28
