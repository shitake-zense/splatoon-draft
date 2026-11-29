'use strict';
// 回帰: 代表者ピックでホストを観戦（未割り当て）にし、2人を各チームの代表者にして進めると、
// 1ピック目がホストに割り当てられる／ホストがアルファの手番を操作できてしまっていた。
// 原因: ①ピック順カードを出さないモードでロビーのピック順が同期されず、観戦へ移したホストが残る
//       ②観戦者の所属が「ホスト＝アルファ」にフォールバックしていた
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load-app');

const app = loadApp();

const members = {
  h:{name:'ホスト', team:'unassigned', isHost:true, joinedAt:1},
  a:{name:'A', team:'alpha', isHost:false, joinedAt:2},
  b:{name:'B', team:'bravo', isHost:false, joinedAt:3},
};
function options(overrides={}){
  return {an:'アルファ',bn:'ブラボー',ts:4,bc:0,ft:'alpha',po:'sim',rm:'ガチエリア',sm:'ゴンズイ地区',
    pickMode:'team',banMode:'representative',banGenres:{cat:0,sub:0,special:0},
    // ホストがアルファにいた頃の古いピック順が残っている
    pickOrderAlpha:['h','a'],pickOrderBravo:['b'],
    members, ...overrides};
}
const as = (id, S) => app.__set({ isMulti:true, isHost:id==='h', myMemberId:id, state:S });

test('同時ピック: 古いピック順にホストが残っていても、全ラウンドを各チームの代表者が担当する', ()=>{
  const S = app.createInitialDraftState(options(), true);
  const picks = S.seq.filter(s=>s.phase==='pick');
  assert.equal(picks.length, 4);
  picks.forEach(step=>{
    assert.equal(step.alphaMemberId, 'a');
    assert.equal(step.bravoMemberId, 'b');
  });
  assert.deepEqual([...S.pickOrderAlpha], ['a']);
  as('h', S); assert.equal(app.mySimPickTeam(S, picks[0]), null, '観戦ホストは担当外');
  as('a', S); assert.equal(app.mySimPickTeam(S, picks[3]), 'alpha');
  as('b', S); assert.equal(app.mySimPickTeam(S, picks[3]), 'bravo');
});

test('交互ピック: 観戦ホストはアルファの手番を操作できず、各チームの代表者だけが操作できる', ()=>{
  const S = app.createInitialDraftState(options({po:'alt'}), true);
  const alphaStep = S.seq.find(s=>s.phase==='pick' && s.team==='alpha');
  const bravoStep = S.seq.find(s=>s.phase==='pick' && s.team==='bravo');
  as('h', S);
  assert.equal(app.myPlayTeamOf(S), null);
  assert.equal(app.canOperatePickStep(S, alphaStep), false);
  assert.equal(app.canSelectGridWeapon(S, alphaStep), false);
  as('a', S);
  assert.equal(app.canOperatePickStep(S, alphaStep), true);
  assert.equal(app.canOperatePickStep(S, bravoStep), false);
  as('b', S);
  assert.equal(app.canOperatePickStep(S, bravoStep), true);
});

test('代表者ピック: 同じチームでも代表者以外は手番を操作しない', ()=>{
  const m2 = { ...members, a2:{name:'A2', team:'alpha', isHost:false, joinedAt:4} };
  const S = app.createInitialDraftState(options({po:'alt', members:m2, pickOrderAlpha:['a','a2']}), true);
  const alphaStep = S.seq.find(s=>s.phase==='pick' && s.team==='alpha');
  as('a2', S); assert.equal(app.canOperatePickStep(S, alphaStep), false);
  as('a', S);  assert.equal(app.canOperatePickStep(S, alphaStep), true);
});

test('同時ピック公開画面に「すぐ次へ」ボタンは無い', ()=>{
  const html = require('node:fs').readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
  assert.equal(html.includes('すぐ次へ'), false);
  assert.equal(html.includes('btn-reveal-next'), false);
});
