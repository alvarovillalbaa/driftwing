import assert from 'node:assert/strict';
import test from 'node:test';
import { createFlight, createTrial, getCourse, stepFlight } from '../../public/src/flight.js';
import { keepRecord, normalizeSave } from '../../public/src/records.js';
import {
  COAST_TRIAL, nextFrame, resolveGate, sweepPennant, windowTicks,
} from '../../public/src/wind-trials.js';
import { replay, steering } from '../../scripts/replay-coast.mjs';

const dt = 1 / 120;
const course = getCourse(COAST_TRIAL.courseId);
const fresh = () => createTrial(COAST_TRIAL);
const types = state => state.trial.events.map(event => event.type);
const amounts = state => [state.trial.pending, state.trial.secured, state.trial.lost];

// Place the aircraft just before a chosen plane for same-tick boundary cases.
function atGate(state, number, miss = false) {
  const gate = course.gates[number - 1];
  return { ...state, gateIndex: number - 1, x: gate.x + (miss ? 32 : 0), y: gate.y, z: gate.z - 0.1 };
}

test('only the canonical Solo comparison key can launch, with independent attempts', () => {
  assert.throws(() => createFlight(course.id, 'solo'), RangeError);
  for (const spec of [null, {}, ...[{ courseId: 'v2-coast-094-1' }, { courseId: 'v2-coast-95-1' },
    { courseId: 'coast' }, { kind: 'course' }, { rules: '1' }, { layout: 2 }, { tourId: 'other' }]
    .map(change => ({ ...COAST_TRIAL, ...change }))]) assert.throws(() => createTrial(spec), RangeError);
  const spec = { ...COAST_TRIAL }, state = createTrial(spec);
  spec.rules = 2;
  assert.equal(state.trial.spec.rules, 1);
  assert.equal(state.mode, 'solo');
  assert.notEqual(fresh().trial, state.trial);
  assert.ok(Object.isFrozen(state.trial) && Object.isFrozen(state.trial.pennant));
  assert.ok(!('trial' in course));
});

test('five Coast tapes reproduce the measured lines, recovery and swept impact', () => {
  for (const [line, ticks, passes, base, distance, margin, route] of [
    ['usual', 4570, 8, 1743, '18.91', '31.74', 'failed'],
    ['cut', 4538, 8, 1691, '0.49', '12.98', 'resolved'],
    ['near', 4541, 8, 1675, '3.47', '9.48', 'resolved'],
    ['wide', 4544, 8, 1653, '6.77', '6.18', 'failed'],
    ['impact', 2306, 3, 427, null, '0.00', 'failed'],
  ]) {
    const r = replay(line);
    assert.deepEqual([r.tick, r.passed, r.base, r.distance?.toFixed(2) ?? null, r.clearance.toFixed(2), r.route],
      [ticks, passes, base, distance, margin, route], line);
    assert.equal(r.eligible, line !== 'impact');
    assert.deepEqual(r.events.map(event => event.sequence), r.events.map((_, i) => i + 1));
    if (!r.eligible) {
      assert.equal(r.z.toFixed(2), '901.43');
      assert.equal(r.events.at(-1).type, 'crash');
      assert.ok(r.z < fresh().trial.pennant.z);
    } else {
      assert.equal(r.status, 'finished');
      assert.equal(r.events.filter(e => e.cut).length, route === 'resolved' ? 1 : 0);
    }
  }
});

test('Secure timing changes the lead, without changing ordinary points or travel time', () => {
  for (const [schedule, usual, cut] of [
    ['each', 1993, 2001], ['split', 2373, 2381], ['last', 2563, 2751], ['never', 1743, 1691],
  ]) {
    const a = replay('usual', schedule), b = replay('cut', schedule);
    assert.deepEqual([a.total, b.total, a.tick - b.tick, a.base - b.base], [usual, cut, 32, 52]);
    assert.deepEqual([a.lost, b.lost], schedule === 'never' ? [820, 1060] : [0, 0]);
    assert.equal(b.events.find(e => e.number === 5).amount, schedule === 'last' || schedule === 'never' ? 360 : 90);
  }
});

test('a boundary pennant needs G4 then G5, pays once and survives Secure', () => {
  for (const missing of [4, 'flag', 5, null]) {
    const state = stepFlight(atGate(fresh(), 4, missing === 4), { secure: true }, dt);
    const trial = nextFrame(state.trial, {});
    const { z } = trial.pennant;
    // At the plane the interpolated centre is x=15 (boundary) or x=15.01.
    sweepPennant(trial, { x: 14, y: 124, z: z - 1 }, { x: missing === 'flag' ? 16.02 : 16, y: 124, z: z + 1 });
    const joined = stepFlight(atGate({ ...state, trial }, 5, missing === 5), {}, dt);
    assert.equal(joined.trial.pending, missing === 5 ? 0 : missing ? 30 : 90);
    assert.equal(joined.trial.fork, missing ? 'failed' : 'resolved');
    const next = stepFlight(atGate(joined, 6), {}, dt);
    assert.equal(next.trial.events[0].cut, false);
  }
});

test('closing marks use the raw normalized error, inclusive at both radii', () => {
  for (const [gate, error, expected] of [[7, 0.8, 40], [7, 0.7, 40], [8, 0.7, 30], [8, 0.6, 40], [8, 1, 30]]) {
    const trial = nextFrame(fresh().trial, {});
    resolveGate(trial, course, gate, true, 0, 0, error);
    assert.equal(trial.pending, expected);
  }
});

test('a miss beats Secure, while earlier transfers survive without mutating the prior frame', () => {
  const pass = stepFlight(atGate(fresh(), 1), {}, dt);
  const pair = stepFlight(atGate(pass, 2), {}, dt);
  const saved = stepFlight(pair, { secure: true }, dt);
  const again = stepFlight(stepFlight(saved, {}, dt), { secure: true }, dt);
  assert.deepEqual(types(again), []);
  const safe = stepFlight(atGate(again, 3, true), {}, dt);
  const lost = stepFlight(atGate(pair, 3, true), { secure: true }, dt);
  assert.equal(safe.score, lost.score);
  assert.deepEqual(amounts(safe), [0, 90, 0]);
  assert.deepEqual(amounts(lost), [0, 0, 90]);
  assert.deepEqual(types(lost), ['miss', 'loss']);
  assert.deepEqual(amounts(pair), [90, 0, 0]);
  assert.ok(Object.isFrozen(pair.trial.events[0]) && Object.isFrozen(pair.trial.events));
});

test('deadline is inclusive, expiry precedes new awards and the final pass has no clock', () => {
  assert.equal(windowTicks(course, 1), 621);
  assert.equal(windowTicks(getCourse('v2-coast-94-50'), 1), 383);
  const s = stepFlight(atGate(fresh(), 1), {}, dt);
  assert.equal(s.trial.expiresAt, 622);
  const held = stepFlight(s, { trick: true }, 0.1);
  assert.equal(held.trial.expiresAt, 622);
  const before = tick => ({ ...s, trial: { ...s.trial, tick } });
  assert.deepEqual(amounts(stepFlight(before(621), { secure: true }, dt)), [0, 30, 0]);
  const onTime = stepFlight(atGate(before(621), 2), { secure: true }, dt);
  const late = stepFlight(atGate(before(622), 2), { secure: true }, dt);
  assert.deepEqual(amounts(onTime), [0, 90, 0]);
  assert.deepEqual(amounts(late), [0, 30, 30]);
  assert.deepEqual(types(late), ['loss', 'pass', 'secure']);
  assert.equal(stepFlight(atGate(fresh(), 8), {}, dt).trial.expiresAt, null);
});

test('short frames preserve both edges, a held Secure from an empty tick cannot collect later', () => {
  const queued = stepFlight(atGate(fresh(), 1), { trick: true, secure: true }, dt / 2);
  assert.equal(queued.trial.tick, 0);
  const pass = stepFlight(queued, {}, dt / 2);
  assert.ok(pass.trickActive);
  assert.deepEqual(types(pass), ['pass', 'secure']);
  assert.deepEqual(amounts(pass), [0, 30, 0]);
  const empty = stepFlight(fresh(), { secure: true }, dt);
  const later = stepFlight(atGate(empty, 1), { secure: true }, dt);
  assert.deepEqual(amounts(later), [30, 0, 0]);
  const zero = stepFlight(stepFlight(later, {}, 0), { secure: true }, 0);
  assert.deepEqual(types(zero), []);
  assert.equal(zero.trial.tick, later.trial.tick);
  assert.deepEqual(amounts(stepFlight(zero, {}, dt)), [0, 30, 0]);
});

test('a release between ticks rearms Solo Roll even as the distance lock opens', () => {
  let approach = fresh();
  while (stepFlight(approach, {}, dt).z < approach.nextTrickZ) approach = stepFlight(approach, {}, dt);
  const early = stepFlight(approach, { trick: true }, dt);
  assert.ok(approach.z < early.nextTrickZ && early.z >= early.nextTrickZ);
  assert.equal(early.trickActive, false);
  assert.equal(stepFlight(early, { trick: true }, dt).trickActive, false);
  for (const gap of [0, dt / 4]) {
    const released = stepFlight(early, {}, gap);
    assert.equal(released.trial.tick, early.trial.tick);
    const pressed = stepFlight(released, { trick: true }, dt - gap);
    assert.equal(pressed.trial.tick, early.trial.tick + 1);
    assert.equal(pressed.trickActive, true);
  }
});

test('roll, gate, Secure stay in order inside a frame, timed bonus lasts 11 ticks and is consumed', () => {
  const rolling = { ...atGate(fresh(), 1), trickActive: true, trickAngle: Math.PI * 2 - 0.001 };
  const completed = stepFlight(rolling, { secure: true }, 0.1);
  assert.deepEqual(types(completed), ['roll', 'pass', 'secure']);
  assert.equal(completed.tricks, 1);
  assert.deepEqual(amounts(completed), [0, 60, 0]);
  for (const gap of [11, 12]) {
    let s = stepFlight({ ...rolling, z: 230 }, {}, dt);
    s = stepFlight(s, {}, (gap - 1) * dt);
    const pass = stepFlight(atGate(s, 1), {}, dt);
    assert.equal(pass.trial.pending, gap === 11 ? 60 : 30);
    assert.equal(pass.trial.lastRollTick, null);
  }
});

test('contact cancels queued Secure, roll completion and the unresolved fork', () => {
  const s = stepFlight(atGate(fresh(), 4), {}, dt);
  const rock = course.obstacles.find(item => item.z === s.trial.pennant.z);
  const crash = stepFlight({ ...s, x: rock.x, z: rock.z - rock.radius - 3.1,
    trickActive: true, trickAngle: Math.PI * 2 - 0.001 }, { secure: true }, dt);
  assert.deepEqual(types(crash), ['loss', 'crash']);
  assert.equal(crash.trial.fork, 'failed');
  assert.equal(crash.tricks, 0);
  assert.equal(crash.trial.result.eligible, false);
  assert.deepEqual(amounts(crash), [0, 0, 30]);
  assert.equal(stepFlight(crash, { secure: true }, dt), crash);
});

test('last-tick cash out precedes finish, unpaid points are lost, campaign rejects Solo finishes', () => {
  const s = stepFlight(atGate(fresh(), 8), {}, dt);
  const final = { ...s, passed: 8, z: course.gates.at(-1).z + 89.9 };
  const secured = stepFlight(final, { secure: true }, dt);
  const lost = stepFlight(final, {}, dt);
  assert.deepEqual(types(secured), ['secure', 'finish']);
  assert.deepEqual(types(lost), ['loss', 'finish']);
  assert.equal(secured.trial.result.total - lost.trial.result.total, 40);
  assert.equal(secured.score, lost.score);
  assert.equal(stepFlight(lost, { secure: true }, dt), lost);
  const save = normalizeSave(null);
  assert.equal(keepRecord(save, secured).value, save);
  const mislabeled = { ...secured, mode: 'course' };
  assert.equal(keepRecord(save, mislabeled).value, save);
  const { trial, ...ordinary } = mislabeled;
  assert.ok(keepRecord(save, ordinary).improved);
});

test('a timeout cannot claim a record and a finish at the limit still wins', () => {
  const s = stepFlight(atGate(fresh(), 8), {}, dt);
  const deadline = { ...s, time: course.limitSeconds - dt / 2 };
  const timeout = stepFlight(deadline, {}, dt);
  assert.deepEqual(types(timeout), ['loss', 'crash']);
  assert.equal(timeout.trial.result.eligible, false);
  assert.equal(timeout.trial.result.lost, 40);
  const finish = stepFlight({ ...deadline, z: course.gates.at(-1).z + 89.9 }, { secure: true }, dt);
  assert.deepEqual(types(finish), ['secure', 'finish']);
  assert.equal(finish.trial.result.eligible, true);
});

test('30, 60, 120 Hz and jittered frames follow the same cut tape, cap long frames at twelve ticks', () => {
  const reference = replay('cut', 'never');
  for (const cadence of [[4], [2], [1], [0.25, 0.75, 4, 1, 2]]) {
    let s = fresh(), frame = 0;
    const events = [];
    while (s.status === 'flying' && frame < 10000) {
      const { tick } = s.trial;
      const input = steering('cut', tick);
      let ticks = cadence[frame++ % cadence.length];
      // Split a frame at input changes so the same command owns each tick.
      for (let i = 1; i < ticks; i++) {
        const other = steering('cut', tick + i);
        if (input.bank !== other.bank || input.pitch !== other.pitch) ticks = i;
      }
      s = stepFlight(s, input, ticks * dt);
      events.push(...s.trial.events);
    }
    assert.deepEqual(events, reference.events);
    assert.equal(s.z, reference.z);
  }
  assert.equal(stepFlight(fresh(), {}, 10).trial.tick, 12);
});

test('ordinary Coast roll, Canyon impact and Islands free flight preserve the three study controls', () => {
  for (const [id, mode, rollTick, expected, firstEvents] of [
    ['v2-coast-29-1', 'course', 721, [4503, 'finished', '1775.22', 5, 3, 1232], [[627, 'pass'], [846, 'trick'], [1162, 'miss']]],
    ['v2-canyon-29-50', 'course', 0, [516, 'crashed', '302.59', 0, 1, 0], [[427, 'miss'], [516, 'crash']]],
    ['v2-islands-7-1', 'free', 0, [7200, 'flying', '2904.29', 0, 0, 0], []],
  ]) {
    let s = createFlight(id, mode), tick = 0;
    const events = [];
    while (tick < 7200 && s.status === 'flying') {
      const previous = s.lastEvent?.id;
      s = stepFlight(s, { trick: ++tick === rollTick }, dt);
      if (s.lastEvent?.id !== previous) events.push([tick, s.lastEvent.type]);
      if (rollTick && tick === 960) assert.equal(s.wind.y.toFixed(3), '3.164');
    }
    assert.ok(!('trial' in s));
    assert.deepEqual([tick, s.status, s.z.toFixed(2), s.passed, s.missed, s.score], expected);
    assert.deepEqual(events.slice(0, 3), firstEvents);
  }
});
