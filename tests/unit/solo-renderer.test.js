// Source-level drawing commands. Pixels, legibility and hit targets still
// require separate browser evaluation.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRenderer } from '../../public/src/renderer.js';
import { createFlight, createTrial, getCourse, stepFlight } from '../../public/src/flight.js';
import { COAST_TRIAL, TICKS_PER_SECOND as Hz } from '../../public/src/wind-trials.js';
import { steering } from '../../scripts/replay-coast.mjs';

const course = getCourse(COAST_TRIAL.courseId);
function drawCommands() {
  const labels = [];
  let gold = 0, paths = 0;
  const ctx = new Proxy({}, {
    get(target, key) {
      if (key in target) return target[key];
      return (...args) => {
        if (key === 'fillText') labels.push(args[0]);
        if (key === 'fill' && target.fillStyle === 'rgb(255,215,95)') gold++;
        if (key === 'beginPath') paths++;
        for (const arg of args) if (typeof arg === 'number') assert.ok(Number.isFinite(arg), key);
        if (key === 'createLinearGradient' || key === 'createRadialGradient') return { addColorStop() {} };
      };
    },
  });
  const renderer = createRenderer({ getContext: () => ctx });
  return (flight, width, height, options) => {
    labels.length = 0; gold = 0; paths = 0;
    const snapshot = structuredClone(flight);
    renderer.resize(width, height);
    renderer.render(flight, course, { steadyCamera: true, ...options });
    assert.deepEqual(flight, snapshot);
    return { gold, paths, labels: [...labels] };
  };
}

test('flag and two streamers precede the decision, disappear on crossing and stay out of ordinary flight', () => {
  const draw = drawCommands();
  let f = createTrial(COAST_TRIAL);
  for (const tick of [8 * Hz, 18 * Hz, 21 * Hz, 29 * Hz, 34 * Hz]) {
    while (f.trial.tick < tick) f = stepFlight(f, steering('cut', f.trial.tick), 1 / Hz);
    for (const [w, h] of [[320, 568], [568, 320], [1200, 900]]) {
      const { gold, labels } = draw(f, w, h);
      assert.equal(gold, tick <= 18 * Hz ? 3 : 0);
      if (f.gateIndex >= 6) assert.deepEqual(labels, [`${f.gateIndex + 1} · +10`]);
    }
  }
  const ordinary = draw(createFlight(course.id), 320, 568);
  assert.equal(ordinary.gold, 0); assert.deepEqual(ordinary.labels, ['NEXT']);
});

test('optional correction cue uses predicted miss, does not alter physics and resets on retry', () => {
  const draw = drawCommands();
  const f = { ...createTrial(COAST_TRIAL), x: 45 };
  const plain = draw(f, 1200, 900, { guide: false, attempt: 1 });
  const guided = draw(f, 1200, 900, { guide: true, attempt: 1 });
  assert.equal(guided.paths, plain.paths + 1);
  assert.deepEqual(draw(f, 1200, 900, { attempt: 2 }), plain);
});
