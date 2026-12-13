// Run with Node.js from any directory. Exercise the exact pure core shipped in the report.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const html = fs.readFileSync(path.join(__dirname, 'report.html'), 'utf8');
const source = html.match(/<script id="model">([\s\S]*?)<\/script>/)[1];
const {simulate, historical, corrected} = vm.runInNewContext(source + '\n;({simulate,historical,corrected})');
const profiles = [historical, corrected,
  {...corrected, before:true, shape:'spine', slots:1, reviewSlots:1, fixShare:55, redShare:40},
  {...corrected, cards:60, chains:12, slots:2, reviewSlots:1, codeMin:15, redShare:80, waitSlope:75},
  {...historical, cards:1, chains:1, quota:0},
  {...corrected, before:true, quota:4},
  {...historical, autoRound:true, repairNow:true, slots:1, codeMin:1, testMin:1}];
let runs = 0, frames = 0, starts = 0;
for (const profile of profiles) {
  for (const seed of [261126, 0, 7, 42, 991, 1234567]) {
    const c = Object.freeze({...profile, seed});
    const first = simulate(c);
    assert.deepEqual(simulate(c), first, 'Seed and inputs must reproduce the full trace');
    const integrated = new Set();
    for (const e of first.eventLog) {
      if (e.kind === 'integrated') integrated.add(e.id);
      if (e.kind !== 'first pass started' && e.kind !== 'fix started' && e.kind !== 'conflict started') continue;
      const dep = first.cards[e.id].dep;
      assert.ok(dep === null || integrated.has(dep), 'Dependency must already be published at dispatch');
      starts++;
    }
    const limits = {code:c.slots, review:c.reviewSlots, gate:1, merge:1, test:1};
    for (const f of first.frames) {
      for (const [state, capacity] of Object.entries(limits)) {
        assert.ok(f.states.filter(x=>x===state).length <= capacity, state+' slots over capacity');
      }
      frames++;
    }
    runs++;
  }
}
console.log('PASS: dependency order (' + starts + ' dispatches), slot capacity (' + frames +
  ' event frames), deterministic full trace (' + runs + ' paired runs).');
