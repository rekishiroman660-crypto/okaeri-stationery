import assert from 'node:assert/strict';
import test from 'node:test';
import { demo, isComplete, bestPair, applyPair, balance, shelfStep } from './model.mjs';

test('swap the two misplaced pieces before fetching one eraser', () => {
  const state=demo(), pair=bestPair(state);
  assert.deepEqual([pair.a,pair.b,pair.move],[0,1,[0,1,-1]]);
  assert.equal(pair.closed,2);
  assert.equal(shelfStep(state),null);
  const after=applyPair(state,pair);
  assert.deepEqual(state,demo());
  assert.deepEqual(balance(after),[0,1,0]);
  assert.equal(bestPair(after),null);
  const step=shelfStep(after);
  assert.deepEqual(step,{index:2,change:[0,1,0]});
  const final={...after,bags:[...after.bags.slice(0,2),after.kit.slice()]};
  assert.ok(final.bags.every(bag=>isComplete(bag,final.kit)));
  assert.equal(shelfStep(final),null);
});

test('unknown is distinct from empty; known pairs can still be sorted', () => {
  const state=demo();
  state.bags[2]=null;
  assert.equal(balance(state),null);
  const sorted=applyPair(state,bestPair(state));
  assert.equal(shelfStep(sorted),null);
  sorted.bags[2]=[0,0,0];
  assert.deepEqual(balance(sorted),[1,1,1]);
});

test('one-way moves and surplus shelf returns', () => {
  const state={kit:[1,0,0],bags:[[3,0,0],[0,0,0]]};
  const sorted=applyPair(state,bestPair(state));
  assert.deepEqual(sorted.bags,[[2,0,0],[1,0,0]]);
  assert.deepEqual(shelfStep(sorted),{index:0,change:[-1,0,0]});
});

test('all two-bag inventories with two item types conserve stock and terminate', () => {
  for(let k=0;k<256;k++){
    const counts=Array.from({length:4},(_,i)=>Math.floor(k/4**i)%4);
    const state={kit:[1,1],bags:[counts.slice(0,2),counts.slice(2)]};
    const pair=bestPair(state);
    if (!pair) continue;
    const sorted=applyPair(state,pair);
    assert.deepEqual(balance(sorted),balance(state));
    assert.ok(sorted.bags.flat().every(n=>n>=0));
    assert.equal(bestPair(sorted),null);
  }
});
