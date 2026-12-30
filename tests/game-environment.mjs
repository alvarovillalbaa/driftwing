// T2: the complete actual game module, including registered user/lifecycle
// callbacks, executes against controlled DOM/renderer/audio/storage/rAF edges.
// This does not run a browser, Web Audio, Canvas rendering or a backend.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import * as flightApi from '../public/src/flight.js';
import * as recordApi from '../public/src/records.js';

import { COAST_TRIAL } from '../public/src/wind-trials.js';
import { createSoloView } from '../public/src/solo.js';

const gamePath = process.env.DRIFTWING_GAME_SOURCE || new URL('../public/src/game.js', import.meta.url);
const source = await readFile(gamePath, 'utf8');
const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
const elementMarkup = [...html.matchAll(/<([a-z][\w-]*)\b[^>]*\bid="([^"]+)"[^>]*>/gi)];
const plain = value => JSON.parse(JSON.stringify(value));
function deferred() { let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; }
const flush = async () => { for (let count = 0; count < 12; count++) await Promise.resolve(); };
function preferences(sound = false) {
  return { course: 'ridge', sound, steady: true, records: { coast: { score: 1234, time: 87, passed: 7 }, cloudline: { score: 888, time: 99, passed: 5 } } };
}

function environment(initial = preferences()) {
  const nodes = new Map(), windowListeners = new Map(), documentListeners = new Map(), frames = new Map();
  const storage = new Map([['driftwing.v1', JSON.stringify(initial)], ['unrelated-game', 'preserve this value']]);
  const writes = [], audioCalls = [], updates = [], events = [], errors = [];
  let destroyed = 0, rendererDestroyed = 0, rendererRendered = 0, frameID = 0;
  let seed = 421337;
  function element(tag = 'div', id = '') {
    const attributes = new Map(), classes = new Set(), listeners = new Map(), small = { textContent: '' };
    const node = {
      id, tagName: tag.toUpperCase(), hidden: false, checked: false, open: false, textContent: '', dataset: {}, style: {},
      firstChild: { textContent: '' }, children: [],
      classList: {
        add(...names) { names.forEach(name => classes.add(name)); }, remove(...names) { names.forEach(name => classes.delete(name)); },
        contains(name) { return classes.has(name); },
      },
      setAttribute(name, value) { attributes.set(name, String(value)); }, getAttribute(name) { return attributes.get(name) ?? null; },
      append(...items) { node.children.push(...items); },
      replaceChildren(...items) { node.children = [...items]; },
      addEventListener(name, callback) { const values = listeners.get(name) || []; values.push(callback); listeners.set(name, values); },
      dispatch(name, detail = {}) { return (listeners.get(name) || []).map(callback => callback({ target: node, currentTarget: node, preventDefault() {}, ...detail })); },
      focus() { document.activeElement = node; }, scrollIntoView() {},
      close() { node.open = false; }, showModal() { node.open = true; },
      querySelector(selector) { assert.equal(selector, 'small'); return small; },
      getBoundingClientRect() { return { width: 920, height: 640, left: 0, top: 0 }; },
      releasePointerCapture() {}, setPointerCapture() {},
    };
    return node;
  }
  for (const [markup, tag, id] of elementMarkup) {
    const node = element(tag, id); node.hidden = /\shidden(?:\s|=|>)/.test(markup); node.checked = /\schecked(?:\s|=|>)/.test(markup); nodes.set(id, node);
  }
  const document = {
    body: element('body'), hidden: false, activeElement: null,
    getElementById(id) { assert.ok(nodes.has(id), 'Unmodeled game element: ' + id); return nodes.get(id); },
    createElement: tag => element(tag),
    addEventListener(name, callback) { const list = documentListeners.get(name) || []; list.push(callback); documentListeners.set(name, list); },
  };
  const audio = {
    setEnabled(next) {
      events.push({ type: 'setEnabled', enabled: Boolean(next) });
      const gate = deferred(), call = { enabled: Boolean(next), ...gate }; audioCalls.push(call);
      if (!next) gate.resolve(true); // The actual disable path needs no resume acknowledgement.
      return gate.promise;
    },
    update(airspeed, wind, flying) { updates.push({ airspeed, wind, flying }); events.push({ type: 'audio-update', flying }); },
    chime(type) { events.push({ type: 'chime', kind: type }); },
    destroy() { destroyed++; events.push({ type: 'audio-destroy' }); },
  };
  const context = vm.createContext({
    ...flightApi, ...recordApi, COAST_TRIAL, createSoloView, document, Math, Map, Set, String, Number, Boolean, Object, JSON, structuredClone,
    crypto: { getRandomValues(array) { array[0] = seed++; return array; } },
    performance: { now: () => 1000 },
    console: { error(...args) { errors.push(args); } },
    window: {
      localStorage: {
        getItem(key) { return storage.get(key) ?? null; },
        setItem(key, value) { assert.equal(key, 'driftwing.v1'); storage.set(key, value); writes.push(JSON.parse(value)); events.push({ type: 'write', value: JSON.parse(value) }); },
      },
      matchMedia() { return { matches: false }; }, devicePixelRatio: 1,
      location: { reload() { throw new Error('Reload is outside sound checks.'); } },
      addEventListener(name, callback) { const list = windowListeners.get(name) || []; list.push(callback); windowListeners.set(name, list); },
    },
    createFlightAudio: () => audio,
    createRenderer: () => ({ resize() {}, render() { rendererRendered++; }, destroy() { rendererDestroyed++; } }),
    ResizeObserver: class { observe() {} },
    requestAnimationFrame(callback) { const id = ++frameID; frames.set(id, callback); return id; },
    cancelAnimationFrame(id) { frames.delete(id); },
    fetch() { throw new Error('Network is forbidden in in-memory game checks.'); },
  });
  const stripped = source.replace(/^import [^\n]+;\s*$/gm, '');
  vm.runInContext(stripped + '\nglobalThis.actualGame = { start, toggleSound, pause, resume, menu, selectCourse, endFlight, replaceFlight: next => { flight = next; }, state: () => ({ save: structuredClone(save), flight: structuredClone(flight), mode, runNumber }) };',
    context, { filename: String(gamePath) });
  assert.deepEqual(errors, [], 'The actual game must complete bootstrap through controlled platform boundaries.');
  return {
    app: context.actualGame, errors, nodes, storage, writes, audioCalls, updates, events, document,
    get destroyed() { return destroyed; }, get rendererDestroyed() { return rendererDestroyed; },
    get rendererRendered() { return rendererRendered; }, get scheduledFrames() { return frames.size; },
    runNextFrame(timestamp = 1016) {
      const next = frames.entries().next().value; assert.ok(next, 'The actual game must have scheduled a frame.');
      frames.delete(next[0]); next[1](timestamp);
    },
    click(id) { return nodes.get(id).dispatch('click'); },
    documentEvent(name) { for (const callback of documentListeners.get(name) || []) callback({}); },
    windowEvent(name, detail = {}) { for (const callback of windowListeners.get(name) || []) callback(detail); },
    observable() {
      return { state: plain(context.actualGame.state()), persisted: storage.get('driftwing.v1'), writes: writes.length,
        pressed: nodes.get('sound-button').getAttribute('aria-pressed'), label: nodes.get('sound-label').textContent,
        notice: nodes.get('flight-event').textContent, visible: nodes.get('flight-event').classList.contains('visible') };
    },
  };
}

export { environment, preferences, flush, plain };
