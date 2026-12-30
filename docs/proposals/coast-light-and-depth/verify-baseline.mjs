// Source check for the proposal's original camera and Canvas path conventions.
// No pixels, browser, saved state, timing measurements or changes to the game.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createFlight, getCourse, stepFlight, terrainHeight } from '../../../public/src/flight.js';
import { createRenderer } from '../../../public/src/renderer.js';

const plan = JSON.parse(readFileSync(new URL('./scenarios.json', import.meta.url), 'utf8'));
const ref = plan.reference;
let calls = 0, states = 0;

// The original renderer draws 48 segments at 2.5 CSS px for the next gate.
// Its cap triangles end at the projected spire axis. Compare centres at C0.
function recorder() {
  const gradient = { addColorStop() {} };
  let path = [];
  const rim = [], caps = [];
  const context = {
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
    beginPath() { path = []; },
    moveTo(x, y) {
      assert.ok(Number.isFinite(x) && Number.isFinite(y), 'Non-finite path coordinate');
      path.push([x, y]);
    },
    lineTo(x, y) { this.moveTo(x, y); },
    stroke() { if (this.lineWidth === 2.5 && path.length === 2) rim.push(path[0]); },
    fill() { if (path.length === 3) caps.push(path[2]); },
  };
  for (const method of ['setTransform', 'translate', 'rotate', 'ellipse', 'fillRect', 'arc',
    'save', 'restore', 'closePath', 'fillText', 'clearRect']) context[method] = () => {};
  const renderer = createRenderer({ getContext: () => context });
  return { renderer, rim, caps };
}

function checkView(state, course, view) {
  const before = JSON.stringify(state);
  const { renderer, rim, caps } = recorder();
  renderer.resize(view.width, view.height, view.dpr);
  renderer.render(state, course, { steadyCamera: ref.steadyCamera, preview: ref.preview });
  assert.equal(JSON.stringify(state), before, 'Drawing changed the flight');
  assert.ok(caps.length > 0, 'Expected projected triangles');
  assert.equal(rim.length, state.mode === 'free' ? 0 : 48);
  if (view === ref) {
    const rock = course.obstacles.find(o => o.id === `${course.id}-spire-3-1`);
    const gap = rock.z - course.gates[0].z;
    const ringX = (rim[0][0] + rim[24][0]) / 2;
    const cap = caps.find(([x, y]) => Math.abs(x - 456.25) < 0.02 && Math.abs(y - 172.89) < 0.02);
    assert.ok(cap && Math.abs(gap - 233.54) < 0.01 && Math.abs(ringX - 459.98) < 0.02);
    console.log(`C0 · ring x ${ringX.toFixed(2)} px · rock x ${cap[0].toFixed(2)} px · gap ${gap.toFixed(2)} m`);
  }
  renderer.destroy();
  calls++;
}

for (const c of plan.cases) {
  let s = createFlight(c.level, c.mode);
  const course = getCourse(c.level);
  assert.equal(s.courseId, c.level);
  assert.equal(s.mode, c.mode);
  assert.deepEqual(c.frames, [...new Set(c.frames)].sort((a, b) => a - b));
  for (const z of [-280, 0, 203, 820, 4201]) {
    const wet = ['coast', 'islands'].includes(course.map);
    for (const x of [54.99, 55, 55.01]) {
      assert.equal(terrainHeight(course, x, z) === 0, wet && x <= 55);
    }
  }

  for (let t = 0; t <= c.frames.at(-1); t++) {
    if (c.frames.includes(t)) {
      if (c.id === ref.case && t === ref.tick) checkView(s, course, ref);
      for (const view of plan.viewports) checkView(s, course, view);
      states++;
    }
    if (t === c.frames.at(-1)) break;
    assert.equal(s.status, 'flying', `${c.id} stopped early at tick ${t}`);
    const active = c.inputs.filter(i => i.from <= t && t < i.until);
    assert.ok(active.length <= 1);
    const { bank = 0, pitch = 0, trick = false } = active[0] ?? {};
    s = stepFlight(s, { bank, pitch, trick }, 1 / plan.hz);
    if (c.id === 'C' && t === 582) assert.ok(Math.abs(s.trickAngle - Math.PI) < 1e-8);
    if (c.id === 'C' && t === 645) assert.equal(s.tricks, 1);
    if (c.id === 'W' && t === 999) assert.ok(s.y > 7 && s.y < 9);
  }
  assert.equal(s.status, c.status);
  if (c.id === 'A') assert.ok(s.z > course.gates.at(-1).z + 90);
  if (c.id === 'D') assert.match(s.lastEvent.text, /spire/i);
  console.log(`${c.id} · ${c.frames.length} states · ${s.status} at z ${s.z.toFixed(2)} m`);
}
assert.equal(states, 36);
assert.equal(calls, 109);
console.log(`PASS · ${states} flight states · ${calls} Canvas command checks`);
