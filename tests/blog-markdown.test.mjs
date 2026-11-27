import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ts from 'typescript'
import * as jsx from 'react/jsx-runtime'
import * as markdown from 'react-markdown'
import * as gfm from 'remark-gfm'
import * as math from 'remark-math'
import * as katex from 'rehype-katex'
import { parsePost, readPosts } from '../features/blog/lib/read-posts.mjs'
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')
const source=(date='2026-11-24',body='正文')=>`---\ntitle: "测试标题"\ndate: "${date}"\nsummary: "仅供测试"\ntags: ["React", "React"]\n---\n\n${body}`
function compileRenderer(){const output={exports:{}};const code=ts.transpileModule(fs.readFileSync(path.join(root,'features/blog/components/note-content.tsx'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;const modules={'react/jsx-runtime':jsx,'react-markdown':markdown,'remark-gfm':gfm,'remark-math':math,'rehype-katex':katex,'katex/dist/katex.min.css':{},'./post-content.module.css':{default:{content:'content'}},'./note-content.module.css':{default:{note:'note',tableScroll:'scroll'}}};new Function('require','module','exports',code)(key=>Object.assign({__esModule:true},modules[key]),output,output.exports);return output.exports.NoteContent}
const NoteContent=compileRenderer()

test('front matter: filename slug, tags and strict valid dates',()=>{
 assert.deepEqual(parsePost(source(),'file-name'),{slug:'file-name',title:'测试标题',date:'2026-11-24',summary:'仅供测试',tags:['React'],content:'正文'})
 for(const value of ['2026-02-30','2026-13-01','not-date'])assert.throws(()=>parsePost(source(value),'bad'))
 for(const input of ['no front matter',source().replace('title: "测试标题"','title: 123'),source().replace('tags: ["React", "React"]','tags: [1]')])assert.throws(()=>parsePost(input,'bad'))
 assert.equal(parsePost(source('2026-01-01','    indented code'),'indent').content,'    indented code')
 assert.deepEqual(parsePost(source().replace('tags: ["React", "React"]',''),'no-tags').tags,[])
})
test('reads added Markdown automatically, descending dates, stable ties and empty directory',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'blog-notes-'))
 try{assert.deepEqual(readPosts(dir),[]);fs.writeFileSync(path.join(dir,'old.md'),source('2024-01-01'));fs.writeFileSync(path.join(dir,'new-b.md'),source());fs.writeFileSync(path.join(dir,'new-a.md'),source());fs.writeFileSync(path.join(dir,'.draft.md'),'not a post');assert.deepEqual(readPosts(dir).map(p=>p.slug),['new-a','new-b','old']);assert.equal(readPosts(dir).find(p=>p.slug==='not-exist'),undefined);assert.equal(parsePost(source('2026-01-01',''),'empty').content,'')}finally{for(const f of fs.readdirSync(dir))fs.unlinkSync(path.join(dir,f));fs.rmdirSync(dir)}
})
test('real renderer supports headings, tables, lists, code, quote, image and KaTeX safely',()=>{
 const content='# H1\n\n## H2\n\n- item\n\n1. ordered\n\n|A|B|\n|-|-|\n|1|2|\n\n`inline`\n\n```ts\nconst x = 1\n```\n\n> quote\n\n![local](/images/blog/example.png)\n\n$x^2$\n\n$$\n\\sum_{i=1}^n i\n$$\n\n<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n[bad](javascript:alert)\n\n$\\href{javascript:alert(1)}{bad}$'
 const html=renderToStaticMarkup(React.createElement(NoteContent,{content}))
 for(const marker of ['<h1','<h2','<ul','<ol','<table','<pre','<code','<blockquote','<img','/images/blog/example.png','katex','<math'])assert.ok(html.includes(marker),marker)
 assert.doesNotMatch(html,/<script|onerror=|href="javascript:/i)
 assert.ok(renderToStaticMarkup(React.createElement(NoteContent,{content:'  '})).includes('暂无正文'))
})
