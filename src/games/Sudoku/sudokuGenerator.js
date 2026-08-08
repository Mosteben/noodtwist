// Standalone 9x9 Sudoku generator/solver — no dependencies. Generates a
// fully solved grid via randomized backtracking, then removes cells one
// at a time (checking the puzzle still has exactly one solution after
// each removal) until the target number of givens is reached.

const SIZE = 9
const BOX = 3

function shuffled(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function isSafe(grid, row, col, num) {
  for (let x = 0; x < SIZE; x++) {
    if (grid[row][x] === num || grid[x][col] === num) return false
  }
  const boxRow = row - (row % BOX)
  const boxCol = col - (col % BOX)
  for (let r = 0; r < BOX; r++) {
    for (let c = 0; c < BOX; c++) {
      if (grid[boxRow + r][boxCol + c] === num) return false
    }
  }
  return true
}

function findEmpty(grid) {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (grid[r][c] === 0) return [r, c]
    }
  }
  return null
}

// Fills an empty 9x9 grid with a random valid, fully-solved Sudoku.
export function generateSolvedGrid() {
  const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(0))

  function fill() {
    const empty = findEmpty(grid)
    if (!empty) return true
    const [row, col] = empty
    for (const num of shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
      if (isSafe(grid, row, col, num)) {
        grid[row][col] = num
        if (fill()) return true
        grid[row][col] = 0
      }
    }
    return false
  }

  fill()
  return grid
}

// Counts solutions up to `limit` (stops early once limit is reached) —
// used to confirm a puzzle still has exactly one solution while carving
// cells out of a solved grid.
function countSolutions(grid, limit = 2) {
  let count = 0
  const g = grid.map((row) => [...row])

  function solve() {
    if (count >= limit) return
    const empty = findEmpty(g)
    if (!empty) {
      count++
      return
    }
    const [row, col] = empty
    for (let num = 1; num <= 9; num++) {
      if (count >= limit) return
      if (isSafe(g, row, col, num)) {
        g[row][col] = num
        solve()
        g[row][col] = 0
      }
    }
  }

  solve()
  return count
}

// difficulty -> target number of remaining givens (out of 81 cells).
export const DIFFICULTY_GIVENS = {
  easy: 42,
  medium: 33,
  hard: 26,
}

// Returns { puzzle, solution } where puzzle has 0 for empty cells.
export function generatePuzzle(difficulty = 'medium') {
  const solution = generateSolvedGrid()
  const puzzle = solution.map((row) => [...row])
  const targetGivens = DIFFICULTY_GIVENS[difficulty] ?? DIFFICULTY_GIVENS.medium
  const targetRemovals = SIZE * SIZE - targetGivens

  const cells = shuffled(
    Array.from({ length: SIZE * SIZE }, (_, i) => [Math.floor(i / SIZE), i % SIZE])
  )

  let removed = 0
  for (const [row, col] of cells) {
    if (removed >= targetRemovals) break
    const backup = puzzle[row][col]
    if (backup === 0) continue
    puzzle[row][col] = 0
    // Only keep the removal if the puzzle still has a unique solution.
    if (countSolutions(puzzle, 2) === 1) {
      removed++
    } else {
      puzzle[row][col] = backup
    }
  }

  return { puzzle, solution }
}

export function isBoardComplete(userGrid, solution) {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (userGrid[r][c] !== solution[r][c]) return false
    }
  }
  return true
}
