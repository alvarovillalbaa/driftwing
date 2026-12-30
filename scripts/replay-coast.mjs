// Input tape from the Coast study. One-based event ticks refer to the end of
// the step. Steering intervals use the zero-based clock at its start.
import { createTrial, getCourse, stepFlight } from '../public/src/flight.js';
import { COAST_TRIAL, TICKS_PER_SECOND as Hz } from '../public/src/wind-trials.js';

const corrections = { usual: 0, cut: 0, near: 0.25, wide: 0.5, impact: 1 };
const schedules = { each: [1, 2, 3, 4, 5, 6, 7, 8], split: [4, 8], last: [8], never: [] };

export function steering(line, tick) {
  const held = (start, end) => tick >= start * Hz && tick < end * Hz;
  const usual = line === 'usual';
  const left = held(1, 2) || held(22, 24) || held(27, 28.5)
    || (usual && held(19.25, 20.65)) || held(14.25, 14.25 + corrections[line]);
  return {
    bank: usual && held(11, 12.4) ? 1 : left ? -1 : 0,
    pitch: held(8, 8.75) ? 1 : held(25, 25.75) ? -1 : 0,
  };
}

// Minimum horizontal distance of the swept segment beyond the expanded spire.
function margin(a, b, rock) {
  const dx = b.x - a.x, dz = b.z - a.z, rx = a.x - rock.x, rz = a.z - rock.z;
  const u = Math.max(0, Math.min(1, -(rx * dx + rz * dz) / (dx * dx + dz * dz)));
  return Math.hypot(rx + u * dx, rz + u * dz) - rock.radius - 3;
}

export function replay(line, schedule = 'last') {
  if (!Object.hasOwn(corrections, line) || !Object.hasOwn(schedules, schedule)) {
    throw new RangeError('Unknown Coast tape or Secure schedule.');
  }
  let state = createTrial(COAST_TRIAL), clearance = Infinity, secure = false;
  const rock = getCourse(state.courseId).obstacles.find(item => item.z === state.trial.pennant.z);
  const events = [];
  for (let tick = 0; tick < 60 * Hz && state.status === 'flying'; tick++) {
    const previous = state;
    state = stepFlight(previous, { ...steering(line, tick), secure }, 1 / Hz);
    secure = state.passed > previous.passed && schedules[schedule].includes(state.gateIndex);
    clearance = Math.min(clearance, margin(previous, state, rock));
    events.push(...state.trial.events);
  }
  if (!state.trial.result) throw new Error(`Incomplete trace: ${line}`);
  const { status, time, z, passed, missed, trial } = state;
  const pennant = events.find(event => event.type === 'pennant');
  return { line, schedule, status, tick: trial.tick, time, z, passed, missed,
    clearance, distance: pennant?.distance ?? null, route: trial.fork, ...trial.result, events };
}

if (import.meta.main) {
  const traces = Object.keys(corrections).map(line => replay(line));
  const comparisons = Object.keys(schedules).map(schedule => {
    const total = line => schedule === 'last'
      ? traces.find(trace => trace.line === line).total : replay(line, schedule).total;
    const usual = total('usual'), cut = total('cut');
    return { schedule, usual, cut, lead: cut - usual };
  });
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ spec: COAST_TRIAL, traces, comparisons }, null, 2));
  } else {
    console.log('Coast · Secure after G8 · distance to pennant centre and clearance beyond spire margin');
    console.table(traces.map(({ line, status, tick, passed, distance, clearance, base, secured, lost, total }) =>
      ({ line, status, tick, passed, distance: distance?.toFixed(2) ?? '—', clearance: clearance.toFixed(2),
        base, secured, lost, total })));
    console.log('Secure after every gate, G4 and G8, G8 alone, or never');
    console.table(comparisons);
  }
}
