import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import assert from 'node:assert/strict'
import ts from 'typescript'
import * as jsx from 'react/jsx-runtime'
import {parseEssay,readEssays} from '../features/essays/lib/read-essays.mjs'
const source=(date='2026-11-24',cover='')=>`---\ntitle: "验收随笔"\ndate: "${date}"\nsummary: "仅供测试"\n${cover}\n---\n\n真实内容待作者填写。`
function component(file,name,react,extra={}){const output={exports:{}};const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;const imports={'react':react,'react/jsx-runtime':jsx,'./essay-card':{EssayCard:'card'},'next/image':{default:'image'},'./macrame-wall.module.css':{default:{}},...extra};new Function('require','module','exports',code)(key=>Object.assign({__esModule:true},imports[key]),output,output.exports);return output.exports[name]}
function find(node,type){if(!node||typeof node!=='object')return;if(node.type===type)return node;for(const child of [node.props?.children].flat(Infinity)){const hit=find(child,type);if(hit)return hit}}

test('essay metadata uses filename, optional cover, strict dates and safe local paths',()=>{
 assert.equal(parseEssay(source(),'filename').slug,'filename');assert.ok(!('coverImage' in parseEssay(source(),'no-cover')))
 assert.equal(parseEssay(source('2026-11-24','coverImage: "/images/essays/a.jpg"'),'cover').coverImage,'/images/essays/a.jpg')
 for(const cover of ['coverImage: 12','coverImage: "javascript:alert(1)"','coverImage: "//evil.invalid/a.png"','coverImage: "/images/essays/../../secret"'])assert.throws(()=>parseEssay(source('2026-11-24',cover),'bad'))
 assert.throws(()=>parseEssay(source('2026-02-30'),'bad-date'));assert.equal(parseEssay(source('2026-11-24','coverImage: " "'),'empty-cover').coverImage,undefined)
})
test('directory discovery handles zero, one and three entries and keeps date order',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'essay-content-'))
 try{assert.deepEqual(readEssays(dir),[]);fs.writeFileSync(path.join(dir,'single.md'),source());assert.equal(readEssays(dir).length,1);fs.writeFileSync(path.join(dir,'old.md'),source('2020-01-01'));fs.writeFileSync(path.join(dir,'middle.md'),source('2024-01-01'));assert.deepEqual(readEssays(dir).map(e=>e.slug),['single','middle','old']);assert.equal(readEssays(dir).find(e=>e.slug==='not-exist'),undefined)}finally{for(const f of fs.readdirSync(dir))fs.unlinkSync(path.join(dir,f));fs.rmdirSync(dir)}
})
test('existing list still toggles descending/ascending and handles empty/single data (Mock hook)',()=>{
 let order='desc';const List=component('features/essays/components/essay-list.tsx','EssayList',{useState:()=>[order,value=>{order=value}]})
 const essays=[parseEssay(source('2020-01-01'),'old'),parseEssay(source(),'new'),parseEssay(source('2024-01-01'),'middle')]
 const getOrder=tree=>find(tree,'ul').props.children.map(li=>li.props.children.find(child=>child?.type==='card').props.essay.slug)
 assert.deepEqual(getOrder(List({essays})),['new','middle','old']);find(List({essays}),'select').props.onChange({target:{value:'asc'}});assert.deepEqual(getOrder(List({essays})),['old','middle','new'])
 assert.equal(find(List({essays:[] }),'select').props.disabled,true);assert.equal(getOrder(List({essays:[essays[0]]})).length,1)
})
test('existing cover stays plain when absent and falls back after image error (Mock hook)',()=>{
 let failed=false;const Cover=component('features/essays/components/essay-cover.tsx','EssayCover',{useState:()=>[failed,value=>{failed=value}]})
 assert.equal(find(Cover({}),'image'),undefined);const image=find(Cover({coverImage:'/images/essays/missing.jpg'}),'image');assert.ok(image);image.props.onError();assert.equal(find(Cover({coverImage:'/images/essays/missing.jpg'}),'image'),undefined)
})
