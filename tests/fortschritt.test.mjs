import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../public/fortschritt.js';
const F=globalThis.LeonidaFortschritt;
const M=[['p',0,0],['a1',1,0],['a2',1,1],['a3',1,0],['b1',2,0],['b2',2,1],['c1',3,0],['c2',3,0]].map(([id,kap,opt])=>({id,kap,opt:!!opt}));
const done=(...ids)=>Object.fromEntries(ids.map(id=>['m:'+id,1]));
test('Haken in Kapitel 3 zieht alle Hauptaufgaben aus Prolog, Kapitel 1 und 2 nach, keine optionalen',()=>{
  assert.deepEqual(F.nachziehen(M,{},'c2'),['m:p','m:a1','m:a3','m:b1']);
  assert.deepEqual(F.nachziehen(M,done('a1'),'c1'),['m:p','m:a3','m:b1']);
});
test('optionale Aufgabe in späterem Kapitel zählt ebenfalls als Beleg',()=>{assert.deepEqual(F.nachziehen(M,{},'b2'),['m:p','m:a1','m:a3']);});
test('Haken im selben Kapitel zieht dort nichts nach',()=>{assert.deepEqual(F.nachziehen(M,done('p'),'a3'),[]);assert.deepEqual(F.nachziehen(M,{},'gibtsnicht'),[]);});
test('Bis hierher: alle Hauptaufgaben davor und die gewählte Mission, auch wenn sie optional ist',()=>{
  assert.deepEqual(F.bisHier(M,{},'a3'),['m:p','m:a1','m:a3']);
  assert.deepEqual(F.bisHier(M,done('p'),'b2'),['m:a1','m:a3','m:b1','m:b2']);
});
test('Kapitel aus Haken: leer 1, Prolog 1, volles Kapitel rückt vor, Ende 6 nur mit passender Liste',()=>{
  assert.equal(F.kapitel(M,{}),1);assert.equal(F.kapitel(M,done('p')),1);
  assert.equal(F.kapitel(M,done('a1')),1);assert.equal(F.kapitel(M,done('a1','a3')),2);
  assert.equal(F.kapitel(M,done('b2')),2);assert.equal(F.kapitel(M,done('c1','c2')),4);
});
test('Lücken eines alten Spielstands',()=>{assert.deepEqual(F.luecken(M,{}),[]);assert.deepEqual(F.luecken(M,done('a1','c1')),['m:p','m:a3','m:b1']);});
test('Bilanz trennt Haupt- und optionale Aufgaben',()=>{assert.deepEqual(F.bilanz(M,done('a1','a2'),1),{haupt:2,hauptDone:1,opt:1,optDone:1,fertig:false});assert.equal(F.bilanz(M,done('b1'),2).fertig,true);});
