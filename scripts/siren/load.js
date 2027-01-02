// the game's data files without a browser: const CR = require('./load')
const fs = require('fs'), vm = require('vm'); const mk = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : mk(), apply: () => mk(), construct: () => mk() });
const CR = { look: (...a) => ({ look: a }), CAST: {}, save: { get: (k, d) => d }, G: mk() }; const ctx = vm.createContext({ window: { CR }, CR, console, document: mk(), navigator: { userAgent: '' }, localStorage: {}, Math, JSON });
for (const f of ['data/cases.js', 'data/town.js', 'data/dx.js', 'data/dx2.js', 'data/dx3.js', 'data/dx4.js', 'teach/pretend.js']) try { vm.runInContext(fs.readFileSync(require('path').join(__dirname, '../../public/game', f), 'utf8'), ctx, { filename: f }); } catch (e) { console.error(f, String(e).slice(0, 200)); }
module.exports = CR;
