import test from 'node:test';import assert from 'node:assert/strict';import {scenario,scenarios} from '../src/mate-scenarios.js';
test('each legal direct mate uses actual selected attacker',()=>{for(const t of Object.keys(scenarios)){const s=scenario(t);assert.equal(s.move.piece,t);assert.match(s.move.san,/#$/);}});
