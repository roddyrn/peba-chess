import test from 'node:test';import assert from 'node:assert/strict';import {combatProfiles,facingYaw} from '../src/combat-profiles.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9);
test('calibrated knight and king face each other across cardinal and diagonal axes',()=>{assert.equal(combatProfiles.k.forward,Math.PI);for(const to of [{x:2,z:0},{x:0,z:2},{x:-2,z:0},{x:0,z:-2},{x:1,z:-2}]){const from={x:0,z:0},a=facingYaw('n',from,to)-combatProfiles.n.forward,b=facingYaw('k',to,from)-combatProfiles.k.forward;near(Math.sin(a),-Math.sin(b));near(Math.cos(a),-Math.cos(b));}});
test('attack rotation preserves the authored facing correction',()=>{const from={x:0,z:0},to={x:1,z:1};near(facingYaw('n',from,to,.2)-facingYaw('n',from,to),.2);});
