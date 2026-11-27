import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import assert from 'node:assert/strict'
import ts from 'typescript'
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')
function compile(file,imports={}){
  const compiled={exports:{}}
  const code=ts.transpileModule(fs.readFileSync(path.join(root,file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText
  new Function('require','module','exports',code)(name=>{if(!(name in imports))throw Error('Unexpected import '+name);return imports[name]},compiled,compiled.exports)
  return compiled.exports
}
const client=compile('features/guestbook/client.ts')
const message=id=>({id,nickname:'test',content:'text',createdAt:'2026-11-21T00:00:00Z'})
const deferred=()=>{let resolve;const promise=new Promise(r=>{resolve=r});return{promise,resolve}}
const flush=()=>new Promise(resolve=>setImmediate(resolve))
function renderer(file,seed=[]){
  const state=[],refs=[],effects=[];let si=0,ri=0,ei=0
  const hooks={useState(initial){const i=si++;if(!(i in state))state[i]=i in seed?seed[i]:initial;return[state[i],value=>{state[i]=typeof value==='function'?value(state[i]):value}]},useRef(initial){const i=ri++;return refs[i]??=( {current:initial} )},useEffect(effect){const i=ei++;effects[i]=effect},useCallback(fn){return fn}}
  const jsx=(type,props)=>({type,props})
  const component=Object.values(compile(file,{'react':hooks,'react/jsx-runtime':{jsx,jsxs:jsx},'../client':client,'@/components/ui/button':{Button:'button'},'@/components/ui/input':{Input:'input'},'@/components/ui/textarea':{Textarea:'textarea'}}))[0]
  function render(){si=0;ri=0;ei=0;return component()}
  return{state,render,mount(){const cleanups=effects.map(effect=>effect());return()=>cleanups.forEach(cleanup=>cleanup?.())}}
}
function find(node,type){if(!node||typeof node!=='object')return; if(node.type===type)return node;for(const child of [node.props?.children].flat(Infinity)){const found=find(child,type);if(found)return found}}

test('Unicode form limits, whitespace and NUL validation',()=>{
  assert.equal(client.formError('', '😀'.repeat(500)),'')
  for(const [nick,content] of [['',' '],['','😀'.repeat(501)],['猫'.repeat(41),'x'],['','a\0b']])assert.ok(client.formError(nick,content))
})
test('merge preserves backend order and deduplicates current and incoming IDs',()=>{
  assert.deepEqual(client.mergeMessages([message('b')],[message('b'),message('a'),message('a'),message('c')]).map(m=>m.id),['b','a','c'])
})
test('all API status messages are safe and response shapes checked',()=>{
  for(const status of [400,413,415,429,500])assert.ok(client.statusMessage(status).length)
  assert.equal(client.statusMessage(500),'留言服务暂时不可用，请稍后再试。')
  assert.throws(()=>client.parseMessagePage({messages:[],page:2,limit:20,hasMore:false},1))
  assert.throws(()=>client.parseMessagePage({messages:[{...message('a'),createdAt:'bad'}],page:1,limit:20,hasMore:false},1))
})
test('Mock hooks: same-tick double submit sends one POST; success clears body only',async()=>{
  const previous=globalThis.fetch;const response=deferred();let calls=0,payload
  globalThis.fetch=async(_url,options)=>{calls++;payload=JSON.parse(options.body);return response.promise}
  try{
    const r=renderer('features/guestbook/components/message-form.tsx',['  ','hello'])
    const submit=find(r.render(),'form').props.onSubmit
    const one=submit({preventDefault(){}});const two=submit({preventDefault(){}})
    assert.equal(calls,1);assert.deepEqual(payload,{nickname:'  ',content:'hello'})
    response.resolve(new Response('{}',{status:201}));await Promise.all([one,two])
    assert.equal(r.state[1],'');assert.equal(r.state[0],'  ');assert.equal(r.state[4],'留言已提交，审核通过后会显示')
  }finally{globalThis.fetch=previous}
})
test('Mock hooks: failed POST preserves inputs, exposes no raw server error',async()=>{
  const previous=globalThis.fetch;globalThis.fetch=async()=>Response.json({error:'internal password secret'},{status:500})
  try{const r=renderer('features/guestbook/components/message-form.tsx',['nick','retained']);await find(r.render(),'form').props.onSubmit({preventDefault(){}});assert.equal(r.state[1],'retained');assert.equal(r.state[0],'nick');assert.equal(r.state[3],client.statusMessage(500))}finally{globalThis.fetch=previous}
})
test('Mock hooks: Strict Mode cleanup and newer response reject stale first response',async()=>{
  const previous=globalThis.fetch;const one=deferred(),two=deferred();let calls=0
  globalThis.fetch=()=> (++calls===1?one:two).promise
  try{
    const r=renderer('features/guestbook/components/message-list.tsx');r.render();const unmount=r.mount();await flush();unmount();r.mount();await flush()
    two.resolve(Response.json({messages:[message('new')],page:1,limit:20,hasMore:false}));await flush()
    one.resolve(Response.json({messages:[message('old')],page:1,limit:20,hasMore:false}));await flush()
    assert.deepEqual(r.state[0].map(m=>m.id),['new']);assert.equal(r.state[1],1)
  }finally{globalThis.fetch=previous}
})
test('Mock hooks: failed load-more retains list and retries the same page',async()=>{
  const previous=globalThis.fetch;const urls=[];let calls=0
  globalThis.fetch=async url=>{urls.push(url);calls++;return calls===1?Response.json({messages:[message('a')],page:1,limit:20,hasMore:true}):calls===2?new Response('',{status:429}):Response.json({messages:[message('a'),message('b')],page:2,limit:20,hasMore:false})}
  try{const r=renderer('features/guestbook/components/message-list.tsx');r.render();r.mount();await flush();find(r.render(),'button').props.onClick();await flush();assert.deepEqual(r.state[0].map(m=>m.id),['a']);assert.equal(r.state[1],1);assert.equal(r.state[4],client.statusMessage(429));find(r.render(),'button').props.onClick();await flush();assert.deepEqual(r.state[0].map(m=>m.id),['a','b']);assert.equal(urls[1],urls[2])}finally{globalThis.fetch=previous}
})
test('client and server agree on outer whitespace at Unicode limits',()=>{
  const server=compile('features/guestbook/validation.ts')
  for(const [nickname,content] of [['',' '+ '😀'.repeat(500)+' \n'],[' '+ '猫'.repeat(40)+' ','ok'],[' '.repeat(50),'ok']]){
    assert.doesNotThrow(()=>server.validateMessage({nickname,content}))
    assert.equal(client.formError(nickname,content),'')
  }
})
test('Mock hooks: refresh first page replaces previously approved entries',async()=>{
  const previous=globalThis.fetch;let calls=0
  globalThis.fetch=async()=>Response.json({messages:++calls===1?[message('previously-approved')]:[],page:1,limit:20,hasMore:false})
  try{
    const r=renderer('features/guestbook/components/message-list.tsx');r.render();const unmount=r.mount();await flush()
    assert.equal(r.state[0].length,1)
    unmount();r.render();r.mount();await flush()
    assert.deepEqual(r.state[0],[])
  }finally{globalThis.fetch=previous}
})
test('Mock hooks: interrupted submission becomes usable after page reactivation',async()=>{
  const previous=globalThis.fetch;const response=deferred();let calls=0;let pending
  globalThis.fetch=()=>{calls++;return response.promise}
  try{
    const r=renderer('features/guestbook/components/message-form.tsx',['nick','keep after leaving'])
    const submit=find(r.render(),'form').props.onSubmit;const unmount=r.mount()
    pending=submit({preventDefault(){}});assert.equal(r.state[2],true)
    unmount();r.render();r.mount();await flush()
    assert.equal(r.state[2],false)
    assert.equal(r.state[1],'keep after leaving')
    assert.ok(r.state[3].includes('未能确认提交结果'))
    assert.equal(calls,1)
  }finally{response.resolve(new Response('{}',{status:201}));if(pending)await pending;globalThis.fetch=previous}
})
