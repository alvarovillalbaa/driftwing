// Real game handlers, deterministic DOM/rAF edges. No browser, device or network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { environment, preferences, flush } from '../game-environment.mjs';
import { replay, steering } from '../../scripts/replay-coast.mjs';
import { createTrial, finishZ, getCourse, actionTick } from '../../public/src/flight.js';
import { COAST_TRIAL, TICKS_PER_SECOND as Hz } from '../../public/src/wind-trials.js';

const course = getCourse(COAST_TRIAL.courseId);
const stamp = tick => 1000 + tick * 1000 / Hz;
function key(h, code, down = true, extra = {}) {
  h.windowEvent(down ? 'keydown' : 'keyup', { code, target: h.nodes.get('sky'), preventDefault() {}, ...extra });
}
function start(h) {
  h.click('trials-button'); h.click('trial-start-button'); h.runNextFrame(1000);
}

for (const line of ['usual', 'cut', 'near', 'wide', 'impact']) {
  test(`${line} through keyboard and animation frames matches the input tape`, () => {
    const h = environment(), before = h.app.state(), reference = replay(line);
    start(h);
    let previous = {}, gate8 = reference.events.find(e => e.number === 8)?.tick;
    for (let tick = 0; tick < reference.tick; tick++) {
      const { bank, pitch } = steering(line, tick);
      const held = { KeyA: bank < 0, KeyD: bank > 0, KeyW: pitch > 0, KeyS: pitch < 0 };
      for (const [code, down] of Object.entries(held)) if (previous[code] !== down) key(h, code, down);
      previous = held;
      if (tick === gate8) {
        assert.match(h.nodes.get('trial-hint').textContent, /Secure now/);
        key(h, 'KeyB', true, { timeStamp: stamp(tick) }); key(h, 'KeyB', false);
      }
      h.runNextFrame(stamp(tick + 1));
    }
    assert.deepEqual(h.errors, []);
    const { flight, mode } = h.app.state();
    assert.equal(mode, 'result'); assert.equal(flight.trial.tick, reference.tick);
    assert.equal(flight.trial.result.total, reference.total);
    assert.equal(flight.trial.fork, reference.route);
    assert.equal(h.nodes.get('result-score').textContent, reference.total.toLocaleString());
    assert.equal(h.nodes.get('result-time').textContent, `${(reference.tick / Hz).toFixed(2)}s`);
    assert.equal(h.nodes.get('prior-mark').hidden, true);
    assert.equal(h.nodes.get('next-level-button').hidden, true);
    assert.equal(h.document.activeElement.id, 'again-button');
    const message = h.nodes.get('result-message').textContent;
    if (line === 'wide') assert.match(message, /1\.77 m/);
    if (line === 'impact') {
      assert.match(message, /Rock spire contact.*not reached/);
      assert.doesNotMatch(h.nodes.get('trial-distance').textContent, /100%/);
    } else assert.match(h.nodes.get('trial-distance').textContent, /100%/);
    h.click('next-level-button'); assert.equal(h.app.state().mode, 'result');
    h.click('again-button'); h.click('again-button');
    assert.equal(h.app.state().runNumber, 2);
    assert.equal(h.app.state().flight.trial.tick, 0);
    assert.equal(h.document.activeElement.id, 'sky');
    h.click('pause-button'); h.click('pause-menu-button');
    assert.equal(h.document.activeElement.id, 'trials-button');
    assert.equal(h.app.state().flight.courseId, before.flight.courseId);
    assert.deepEqual(h.app.state().save, before.save);
    assert.deepEqual(h.writes, []);
  });
}

test('briefing, Escape and exit leave the selected campaign level and free flight intact', () => {
  const h = environment();
  h.click('new-map-button');
  const before = h.app.state(), count = h.writes.length;
  h.click('trials-button'); assert.equal(h.app.state().mode, 'briefing');
  key(h, 'Escape'); assert.equal(h.app.state().mode, 'menu');
  start(h); key(h, 'KeyP'); h.click('restart-button');
  assert.equal(h.app.state().flight.courseId, course.id);
  key(h, 'KeyP'); h.click('pause-menu-button');
  assert.deepEqual(h.app.state().save, before.save); assert.equal(h.writes.length, count);
  h.click('free-button');
  assert.equal(h.app.state().flight.courseId, before.flight.courseId);
  assert.equal(h.app.state().flight.mode, 'free');
  assert.equal(h.nodes.get('secure-button').hidden, true);
});

function atGate(h, distance = 0.1) {
  const gate = course.gates[0];
  h.app.replaceFlight({ ...createTrial(COAST_TRIAL), ...gate, z: gate.z - distance });
}

test('second-finger Secure keeps steering, ignores compatibility click and is never backdated', () => {
  const h = environment(); start(h); atGate(h);
  h.nodes.get('stick-area').dispatch('pointerdown', { pointerId: 1, clientX: 760, clientY: 320 });
  const button = h.nodes.get('secure-button');
  button.dispatch('pointerdown', { pointerId: 2, pointerType: 'touch', isPrimary: false, timeStamp: stamp(1.5) });
  h.runNextFrame(stamp(0.5)); h.runNextFrame(stamp(1));
  assert.equal(h.app.state().flight.trial.pending, 30);
  assert.match(button.textContent, /Secure \+30/);
  h.runNextFrame(stamp(2));
  const flight = h.app.state().flight;
  assert.equal(flight.trial.secured, 30);
  assert.equal(flight.trial.events[0].tick, 2);
  assert.ok(flight.roll > 0);
  assert.equal(h.nodes.get('score').textContent, (flight.score + 30).toLocaleString());
  atGate(h);
  button.dispatch('click', { detail: 1, pointerType: 'touch', timeStamp: stamp(2) });
  h.runNextFrame(stamp(3));
  assert.equal(h.app.state().flight.trial.pending, 30);
  assert.ok(h.app.state().flight.roll > 0);
});

test('B and Space survive sub-tick taps and dispatch together exactly once at the assigned tick', () => {
  const h = environment(); start(h); atGate(h);
  for (const code of ['KeyB', 'Space']) {
    key(h, code, true, { timeStamp: stamp(1.6) }); key(h, code, false);
  }
  h.runNextFrame(stamp(0.3)); h.runNextFrame(stamp(1));
  assert.equal(h.app.state().flight.trickActive, false);
  h.runNextFrame(stamp(5));
  const f = h.app.state().flight;
  assert.equal(f.trickActive, true); assert.equal(f.trial.secured, 30);
  assert.equal(f.trial.events.length, 1); assert.equal(f.trial.events[0].tick, 2);
  assert.equal(actionTick(f, 90), 18);
});

test('tab hide drops pending actions and held keys, stale audio cannot change a retry', async () => {
  const h = environment(preferences(true)); start(h); atGate(h);
  key(h, 'KeyB'); key(h, 'Space'); h.document.hidden = true; h.documentEvent('visibilitychange');
  h.runNextFrame(20000); assert.equal(h.app.state().mode, 'paused');
  h.document.hidden = false; h.click('resume-button'); h.runNextFrame(30000); h.runNextFrame(30010);
  const f = h.app.state().flight;
  assert.equal(f.trial.tick, 1); assert.equal(f.trial.pending, 30); assert.equal(f.trickActive, false);
  key(h, 'KeyR'); atGate(h);
  key(h, 'KeyR', true, { repeat: true }); key(h, 'KeyB', true, { repeat: true });
  h.audioCalls[0].resolve(false); await flush();
  h.runNextFrame(31000); h.runNextFrame(31010);
  assert.equal(h.app.state().runNumber, 2);
  assert.equal(h.app.state().flight.trial.pending, 30);
  assert.deepEqual(h.writes, []);
});

test('prior distance is a visit best and a crash at the stripe never earns 100%', () => {
  const h = environment(); start(h);
  for (const [z, prior] of [[500, ''], [350, '500'], [finishZ(course) - 0.5, '500'], [600, '1774']]) {
    h.app.replaceFlight({ ...createTrial(COAST_TRIAL), z, y: 1 });
    h.runNextFrame(stamp(1));
    assert.equal(h.app.state().mode, 'result');
    assert.equal(h.nodes.get('prior-distance').textContent, prior ? `Previous best · ${prior} m` : '');
    assert.doesNotMatch(h.nodes.get('trial-distance').textContent, /100%/);
    assert.match(h.nodes.get('record-message').textContent, /Finish Coast/);
    key(h, 'KeyR'); h.runNextFrame(1000);
  }
});
