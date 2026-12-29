import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const require=createRequire(import.meta.url);
function load(path,deps={}){
 const {outputText}=ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}});
 const exports={};
 new Function('exports','require',outputText)(exports, name=>deps[name]??require(name));
 return exports;
}
const stock=load('app/yard-hardware-stock.ts');
const {MarketCards,countMatches}=load('app/studio-cards.tsx',{'./yard-hardware-stock':stock});
function shown(filter,query){
 const html=renderToStaticMarkup(React.createElement(MarketCards,{filter,query}));
 const ids=[...html.matchAll(/<a class="market-tile"[^>]*>/g)].filter(m=>!m[0].includes('hidden=""')).map(m=>m[0].match(/ id="([^"]+)"/)[1]);
 assert.equal(ids.length,countMatches(filter,query));
 return ids;
}
test('catalogue filters count the five released resources and preserve their routes',()=>{
 assert.deepEqual(shown('all',''),['trade-units','pack','yard-hardware','free-sample','yard-starter']);
 assert.deepEqual(shown('props',''),['yard-hardware']);
 assert.deepEqual(shown('free',''),['free-sample','yard-starter']);
 assert.deepEqual(shown('buildings',''),['trade-units']);
 assert.deepEqual(shown('signage',''),['pack']);
});
test('actual Yard Hardware object names and synonyms are discoverable',()=>{
 for(const query of ['wheel chock','rubber dock bumper','speed bumps','tyre chock','2m guardrail','bollards','guardrail corner post','KEL-YH-014','wheel stop','truck guide','ramp speed','YARD HARDWARE'])
   assert.deepEqual(shown('all',query),['yard-hardware'],query);
 assert.deepEqual(shown('free','bollard'),[]);
 assert.deepEqual(shown('all','giraffe'),[]);
 assert.deepEqual(shown('all','goods in'),['free-sample']);
 assert.deepEqual(shown('free','thermoplastic'),['yard-starter']);
});
test('public inventory contains 14 unique released model IDs and 42 LOD statistics',()=>{
 assert.equal(stock.yardHardwareStock.length,14);
 assert.equal(new Set(stock.yardHardwareStock.map(x=>x.id)).size,14);
 for(const x of stock.yardHardwareStock){
  assert.equal(x.dimensions.length,3);
  assert.ok(x.dimensions.every(d=>d>0));
  assert.equal(x.triangles.length,3);
  assert.ok(x.triangles[0]>=x.triangles[1]&&x.triangles[1]>=x.triangles[2]);
  assert.ok(shown('all',x.id).includes('yard-hardware'));
  assert.ok(!('files' in x));
 }
});
