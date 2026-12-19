// A kit and every bag use the same item order: pencil, eraser, ruler.
export function demo() {
  return { kit: [1, 1, 1], bags: [[1, 2, 0], [1, 0, 2], [1, 0, 1]] };
}

export const isComplete = (bag, kit) =>
  bag !== null && bag.every((count, i) => count === kit[i]);

// Positive quantities travel from a to b; negative quantities go back.
function between(a, b, kit) {
  return kit.map((need, i) => {
    const spareA = a[i] - need;
    const spareB = b[i] - need;
    if (spareA > 0 && spareB < 0) return Math.min(spareA, -spareB);
    if (spareB > 0 && spareA < 0) return -Math.min(spareB, -spareA);
    return 0;
  });
}

export function bestPair({ kit, bags }) {
  let best = null;
  for (let a = 0; a < bags.length; a++) {
    if (!bags[a]) continue;
    for (let b = a + 1; b < bags.length; b++) {
      if (!bags[b]) continue;
      const move = between(bags[a], bags[b], kit);
      const units = move.reduce((sum, n) => sum + Math.abs(n), 0);
      if (units === 0) continue;
      const left = bags[a].map((n, i) => n - move[i]);
      const right = bags[b].map((n, i) => n + move[i]);
      const closed = Number(isComplete(left, kit)) + Number(isComplete(right, kit));
      if (!best || closed > best.closed || (closed === best.closed && units > best.units)) {
        best = { a, b, move, left, right, closed, units };
      }
    }
  }
  return best;
}

// A positive balance is missing from the room. A negative balance belongs on the shelf.
export function balance({ kit, bags }) {
  if (bags.some(bag => bag === null)) return null;
  return kit.map((need, i) =>
    need * bags.length - bags.reduce((sum, bag) => sum + bag[i], 0));
}

export function applyPair(state, pair) {
  const bags = state.bags.slice();
  bags[pair.a] = pair.left;
  bags[pair.b] = pair.right;
  return { ...state, bags };
}

// Once no pair can help, settle one bag against the shelf.
export function shelfStep(state) {
  const room = balance(state);
  if (room === null || bestPair(state)) return null;
  const index = state.bags.findIndex(bag => !isComplete(bag, state.kit));
  if (index < 0) return null;
  const change = state.kit.map((need, i) => need - state.bags[index][i]);
  return { index, change };
}
