// Solo is an overlay on a finite course. Only flight.js decides when a roll,
// gate, contact or finish happens. Nothing here writes a campaign score.
export const COAST_TRIAL = Object.freeze({ kind: 'solo', courseId: 'v2-coast-94-1', rules: 1, layout: 1 });
export const TICKS_PER_SECOND = 120;
export const MAX_FACTOR = 4;

export function closingRatio(remaining) {
  return remaining === 1 ? 0.8 : remaining === 0 ? 0.6 : null;
}

export function newLedger(course) {
  const rock = course.obstacles.find(item => item.id === `${course.id}-spire-6-2`);
  if (course.id !== COAST_TRIAL.courseId || course.gates.length !== 8 || !rock
    || !(course.gates[3].z < rock.z && rock.z < course.gates[4].z)) {
    throw new Error('Coast trial layout does not match the generated course.');
  }
  return sealFrame({
    spec: COAST_TRIAL, pennant: Object.freeze({ x: 10, y: 124, z: rock.z, radius: 5 }),
    tick: 0, sequence: 0, events: [], fork: 'available', lastRollTick: null,
    pending: 0, secured: 0, lost: 0, chain: 0, expiresAt: null, result: null,
    secureHeld: false, secureQueued: false, rollHeld: false, rollQueued: false,
  });
}

// Work on a fresh copy for this frame. Edges survive short frames and are
// consumed on the first substep, even if they earn nothing.
export function nextFrame(previous, controls) {
  const secure = controls?.secure === true, roll = controls?.trick === true;
  return { ...previous, events: [],
    secureHeld: secure, secureQueued: previous.secureQueued || (secure && !previous.secureHeld),
    rollHeld: roll, rollQueued: previous.rollQueued || (roll && !previous.rollHeld) };
}

export function sealFrame(trial) {
  Object.freeze(trial.events);
  return Object.freeze(trial);
}

function emit(trial, type, details) {
  trial.events.push(Object.freeze({ tick: trial.tick, sequence: ++trial.sequence, type, ...details }));
}

function clearChain(trial) {
  trial.pending = 0;
  trial.chain = 0;
  trial.expiresAt = null;
}

function forfeit(trial, reason) {
  if (!trial.pending) return;
  emit(trial, 'loss', { reason, amount: trial.pending });
  trial.lost += trial.pending;
  clearChain(trial);
}

export function beginTick(trial) {
  trial.tick++;
  if (trial.expiresAt !== null && trial.tick > trial.expiresAt) forfeit(trial, 'expiry');
}

export function completedRoll(trial) {
  trial.lastRollTick = trial.tick;
  emit(trial, 'roll');
}

export function sweepPennant(trial, before, after) {
  const marker = trial.pennant;
  if (!(before.z < marker.z && marker.z <= after.z)) return;
  const t = (marker.z - before.z) / (after.z - before.z);
  const x = before.x + t * (after.x - before.x), y = before.y + t * (after.y - before.y);
  const distance = Math.hypot(x - marker.x, y - marker.y);
  const hit = trial.fork === 'armed' && distance <= marker.radius;
  trial.fork = hit ? 'crossed' : 'failed';
  emit(trial, 'pennant', { x, y, z: marker.z, distance, hit });
}

export function windowTicks(course, number) {
  const seconds = (course.gates[number].z - course.gates[number - 1].z) / course.startSpeed + 0.90;
  return Math.ceil(TICKS_PER_SECOND * Math.max(2.75, Math.min(6, seconds)));
}

export function resolveGate(trial, course, number, passed, x, y, error) {
  const cut = number === 5 && passed && trial.fork === 'crossed';
  if (number === 4) trial.fork = passed ? 'armed' : 'failed';
  if (number === 5) trial.fork = cut ? 'resolved' : 'failed';
  const timed = trial.lastRollTick !== null && trial.tick - trial.lastRollTick <= 11;
  trial.lastRollTick = null;
  const target = { number, x, y, z: course.gates[number - 1].z, error };
  if (!passed) {
    emit(trial, 'miss', target);
    forfeit(trial, 'miss');
    return;
  }

  const remaining = course.gates.length - number;
  const ratio = closingRatio(remaining);
  const closing = ratio !== null && error <= ratio;
  const factor = Math.min(MAX_FACTOR, ++trial.chain);
  const amount = ((cut ? 90 : 30) + (timed ? 30 : 0) + (closing ? 10 : 0)) * factor;
  trial.pending += amount;
  trial.expiresAt = remaining ? trial.tick + windowTicks(course, number) : null;
  emit(trial, 'pass', { ...target, cut, timed, closing, factor, amount });
}

export function applySecure(trial) {
  if (!trial.secureQueued || !trial.pending) return;
  emit(trial, 'secure', { amount: trial.pending });
  trial.secured += trial.pending;
  clearChain(trial);
}

export function settle(trial, flight) {
  const eligible = flight.status === 'finished';
  if (trial.fork !== 'resolved') trial.fork = 'failed';
  forfeit(trial, eligible ? 'finish' : 'crash');
  trial.result = Object.freeze({ eligible, base: flight.score, secured: trial.secured,
    total: flight.score + trial.secured, lost: trial.lost });
  emit(trial, eligible ? 'finish' : 'crash', trial.result);
}
