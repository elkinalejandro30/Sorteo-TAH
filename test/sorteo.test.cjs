const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {test} = require('node:test');
const vm = require('node:vm');
const {webcrypto} = require('node:crypto');
const {join} = require('node:path');

const app = readFileSync(join(__dirname, '..', 'dist', 'app.js'), 'utf8');
const html = readFileSync(join(__dirname, '..', 'dist', 'index.html'), 'utf8');
const oldKey = 'batallon-supremacy-sorteo-octavos-v1';
const newKey = 'batallon-supremacy-sorteo-cuartos-v1';

function startApp(initialValues = [[oldKey, JSON.stringify(Array.from({length: 16}, (_, i) => i))]]) {
  const values = new Map(initialValues);
  const elements = new Map();
  function element(selector) {
    if (!elements.has(selector)) {
      elements.set(selector, {
        innerHTML: '', textContent: '', style: {}, disabled: false,
        classList: {toggle() {}},
        setAttribute(name, value) { this[name] = value; },
        replaceChildren() { this.children = []; },
        append(...children) { this.children.push(...children); },
        addEventListener() {}, scrollIntoView() {}, showModal() {}
      });
    }
    return elements.get(selector);
  }
  const context = vm.createContext({
    crypto: webcrypto,
    localStorage: {
      getItem: key => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value)
    },
    document: {querySelector: element, createElement: () => ({})},
    IntersectionObserver: class { observe() {} },
    window: {matchMedia: () => ({matches: true}), setTimeout: callback => callback(), scrollTo() {}}
  });
  vm.runInContext(app, context);
  return {context, values, element};
}

test('cuartos empieza vacío aunque el sorteo de octavos esté completo', () => {
  const {values, element} = startApp();
  assert.equal(element('#drawCount').textContent, '00');
  assert.equal(element('#progressBar')['aria-valuenow'], '0');
  assert.equal((element('#frontA').innerHTML.match(/class="match-card/g) ?? []).length, 2);
  assert.equal((element('#frontB').innerHTML.match(/class="match-card/g) ?? []).length, 2);
  assert.equal(values.has(newKey), false);
});

test('los 8 ganadores aparecen una vez y completan 4 combates', () => {
  const {context, values, element} = startApp();
  const expected = [
    'The kings 2', 'Pura Vida', 'Orden Ashura', 'EuropaVII',
    'GEM', 'Guardia Nocturna', 'Mort Imperium', 'The Golden Prophecy'
  ];
  const names = JSON.parse(vm.runInContext('JSON.stringify(ALLIANCES)', context));
  assert.deepEqual(names, expected);
  assert.equal((element('#rosterList').innerHTML.match(/<li>/g) ?? []).length, 8);
  vm.runInContext('for (let i = 0; i < 8; i++) draw()', context);
  const picks = JSON.parse(values.get(newKey));
  assert.equal(picks.length, 8);
  assert.equal(new Set(picks).size, 8);
  assert.equal(element('#drawCount').textContent, '08');
  assert.equal(element('#progressPercent').textContent, '100%');
  assert.equal(element('#progressBar')['aria-valuenow'], '8');
  assert.equal((element('#frontA').innerHTML.match(/EMPAREJADO/g) ?? []).length, 2);
  assert.equal((element('#frontB').innerHTML.match(/EMPAREJADO/g) ?? []).length, 2);
  assert.equal(element('#drawButton').disabled, true);
});

test('cuartos recupera su propio avance al recargar', () => {
  const {element} = startApp([[oldKey, '[0,1]'], [newKey, '[3,6]']]);
  assert.equal(element('#drawCount').textContent, '02');
  assert.equal(element('#remainingCount').textContent, '6 alianzas pendientes');
  assert.match(element('#frontA').innerHTML, /EuropaVII/);
  assert.match(element('#frontA').innerHTML, /Mort Imperium/);
});

test('la página muestra solo los datos de cuartos', () => {
  assert.match(html, /Sorteo de cuartos/);
  assert.match(html, /aria-valuemax="8"/);
  assert.match(html, /01—02/);
  assert.match(html, /03—04/);
  assert.doesNotMatch(html, /octavos de final|16 alianzas|8 enfrentamientos/i);
});
