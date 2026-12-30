// Coast presentation. The flight ledger owns all awards and losses. These
// observations live for the current page only, separate from campaign saves.
import { finishZ } from './flight.js';
import { MAX_FACTOR, TICKS_PER_SECOND } from './wind-trials.js';

const seconds = ticks => `${(ticks / TICKS_PER_SECOND).toFixed(2)}s`;
const progress = (z, finish, eligible) => eligible ? 100 : Math.min(99, Math.max(0, Math.floor(z / finish * 100)));

function routeHint(flight) {
  const { trial, gateIndex } = flight;
  if (gateIndex < 2) return 'Ring 4 ahead · wide right or aim for the flag';
  if (gateIndex < 4) return 'Ring 4 · flag on the left · keep right of rock';
  if (trial.fork === 'armed') return 'Optional flag · stay right of the rock';
  if (trial.fork === 'crossed') return 'Flag caught · fly ring 5 to claim +60';
  if (gateIndex === 4) return 'Follow ring 5 · full ring points still available';
  if (gateIndex === 5) return 'Rings 7 & 8 · aim for the inner targets';
  if (gateIndex < 8) return `Ring ${gateIndex + 1} · inner target +10 before multiplier`;
  return trial.pending ? 'Secure now · pending points expire at finish' : 'Fly on to the finish';
}

function eventText(events) {
  const find = type => events.find(event => event.type === type);
  const loss = find('loss'), secured = find('secure'), pass = find('pass'), miss = find('miss');
  if (loss) return `${miss ? 'Missed ring ' + miss.number : 'Chain expired'} · lost ${loss.amount}`;
  if (secured) return `${pass ? 'Ring ' + pass.number + ' · ' : ''}Secured +${secured.amount}`;
  if (pass) {
    const extras = [pass.cut && 'flag', pass.timed && 'roll', pass.closing && 'centre'].filter(Boolean);
    return [`Ring ${pass.number}`, ...extras, `×${pass.factor} · +${pass.amount} pending`].join(' · ');
  }
  if (miss) return `Missed ring ${miss.number} · keep flying`;
  if (find('pennant')?.hit) return 'Flag caught · rejoin at 5';
  if (find('roll')) return 'Barrel roll · +250';
}

export function createSoloView(byId) {
  let best = null, farthest = null;
  let pennant, missedFourth, misses;
  function reset() { pennant = null; missedFourth = false; misses = 0; }
  function write(id, value) {
    const node = byId(id);
    if (node.textContent !== value) node.textContent = value;
  }
  function update(flight, course) {
    const { trial } = flight;
    const remaining = flight.gateIndex === course.gates.length
      ? `${Math.max(0, Math.ceil(finishZ(course) - flight.z))} m left`
      : trial.expiresAt === null ? 'Pass a ring' : `${seconds(trial.expiresAt - trial.tick)} left`;
    write('pending', `${trial.pending} pending`);
    write('factor', `Next ×${Math.min(MAX_FACTOR, trial.chain + 1)}`);
    write('trial-time', remaining);
    write('trial-hint', routeHint(flight));
    write('score', (flight.score + trial.secured).toLocaleString());
    write('secure-button', trial.pending ? `B · Secure +${trial.pending}` : 'B · Secure');
    const ready = String(trial.pending > 0), button = byId('secure-button');
    if (button.dataset.ready !== ready) button.dataset.ready = ready;
  }
  function observe(flight, announce, audio) {
    const events = flight.trial.events;
    if (!events.length) return;
    for (const event of events) {
      if (event.type === 'pennant') pennant = event;
      if (event.type === 'pass') misses = 0;
      if (event.type === 'miss') { misses++; if (event.number === 4) missedFourth = true; }
    }
    if (flight.status !== 'flying') return;
    const text = eventText(events);
    if (text) announce(text, 1200);
    if (events.some(event => event.type === 'pass') && !events.some(event => ['loss', 'secure'].includes(event.type))) audio.chime('pass');
  }
  function routeResult(trial) {
    if (trial.fork === 'resolved') return 'Flag claimed at ring 5.';
    if (!pennant) return 'Flag plane not reached.';
    if (missedFourth) return 'Ring 4 missed. Pass it to open the flag route.';
    if (pennant.hit) return 'Flag caught. Pass ring 5 to claim it.';
    const gap = pennant.distance - trial.pennant.radius;
    return `Flag missed by ${gap < 0.01 ? 'under 0.01' : gap.toFixed(2)} m.`;
  }
  function result(flight, course) {
    const { trial, z } = flight, { eligible, base, total, secured, lost } = trial.result;
    const finish = finishZ(course);
    const percent = progress(z, finish, eligible);
    const distance = Math.min(finish, Math.floor(z));
    write('result-eyebrow', 'WIND TRIALS · SOLO / COAST');
    write('result-title', eligible ? 'Coast complete.' : 'Try another line.');
    write('result-message', [!eligible && flight.lastEvent.text, routeResult(trial)].filter(Boolean).join(' '));
    write('trial-distance', `${distance} / ${finish} m · ${percent}%`);
    byId('trial-bar').style.width = `${percent}%`;
    byId('prior-mark').hidden = !farthest;
    if (farthest) {
      byId('prior-mark').style.left = `${farthest.percent}%`;
      write('prior-distance', `Previous best · ${farthest.distance} m`);
    } else write('prior-distance', '');
    if (!farthest || distance > farthest.distance || eligible) farthest = { distance, percent };
    if (eligible && (!best || total > best.total || (total === best.total && trial.tick < best.tick))) {
      best = { total, tick: trial.tick };
    }
    write('result-time', seconds(trial.tick));
    write('result-score', total.toLocaleString());
    write('result-tricks', `${base} base + ${secured} secured · ${lost} lost · ${flight.tricks} rolls`);
    write('record-message', best ? `Best finish this visit · ${best.total.toLocaleString()} in ${seconds(best.tick)}` : 'Finish Coast to set a best this visit.');
  }
  return { reset, update, observe, result, get guide() { return misses >= 2 && byId('trial-guide').checked; } };
}
