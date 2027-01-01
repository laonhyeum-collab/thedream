import test from 'node:test';
import assert from 'node:assert/strict';
import { order, check, answer, talk, tip, lean, HEFT, PALS, MAXPAL } from '../js/seesaw.js';
const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const each = (L, f) => { let prev = null; for (let s = 1; s <= 600; s++) { const o = order('seesaw', L, rng(s * 7 + L), prev); f(o, prev); prev = o; } };

test('모든 주문은 풀 수 있고 말에 빈 곳이 없어요', () => { for (const L of [0, 1, 2, 3]) each(L, (o) => { const r = check('seesaw', o, answer('seesaw', o)); assert.ok(r.ok); for (const t of [talk('seesaw', o), tip('seesaw', o), r.say]) assert.ok(t && !/undefined|NaN|  /.test(t), t); }); });
test('과일: 답은 정말 가장 무겁거나 가벼운 것 하나뿐이에요', () => { for (const L of [0, 1, 2]) each(L, (o) => { assert.equal(new Set(o.items).size, L === 1 ? 3 : 2); const w = o.items.map((n) => HEFT[n]), best = Math[o.ask === 'heavy' ? 'max' : 'min'](...w); assert.equal(w.filter((x) => x === best).length, 1); o.items.forEach((_, i) => assert.equal(check('seesaw', o, i).ok, w[i] === best)); }); });
test('어려움: 큰 것이 가벼울 때도 무거울 때도 있어요', () => { let light = 0, heavy = 0; each(2, (o) => { if (o.items.some((n) => n.startsWith('큰'))) light++; else { assert.ok(o.items.includes('수박')); heavy++; } }); assert.ok(light > heavy && heavy > 60); });
test('말랑 시소: 딱 그 수일 때만 똑바르고, 아홉 마리 안에서 넘칠 수도 있어요', () => { const seen = new Set(); each(3, (o) => { seen.add(o.big + o.small); assert.ok(o.n >= 2 && o.n < MAXPAL); for (let n = 1; n <= MAXPAL; n++) { const a = lean(PALS[o.big], PALS[o.small] * n, 7); assert.equal(a === 0, n === o.n); assert.equal(check('seesaw', o, n).ok, n === o.n); assert.ok(n === o.n || Math.abs(a) > 0.07); } }); assert.ok(seen.size >= 10); assert.ok(seen.has('호랑이토끼')); });
test('말: 받침에 맞게 읽어요', () => { assert.equal(talk('seesaw', { mode: 'two', items: ['귤', '배'], ask: 'light' }), '귤과 배 가운데 <b>더 가벼운 것</b>은 무엇일까요?'); assert.equal(check('seesaw', { mode: 'two', items: ['수박', '귤'], ask: 'heavy', ans: 0 }, 0).say, '수박이 귤보다 더 무거워요!'); assert.equal(check('seesaw', { mode: 'ride', big: '호랑이', small: '토끼', n: 3 }, 3).say, '호랑이 한 마리는 토끼 세 마리와 무게가 같아요!'); });
