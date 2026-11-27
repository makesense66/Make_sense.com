// Test-only TypeScript loader: use the project's existing compiler, without adding a runner.
import fs from 'node:fs'
import path from 'node:path'
import Module, { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import test from 'node:test'
import assert from 'node:assert/strict'
const load = createRequire(import.meta.url)
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const resolve = Module._resolveFilename
Module._resolveFilename = function (name, ...args) {
  return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args)
}
Module._extensions['.ts'] = (module, filename) => {
  const result = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true }, fileName: filename,
  })
  module._compile(result.outputText, filename)
}
const { validateMessage, validatePage, parsePage } = load('../features/guestbook/validation.ts')
const { acceptRequest } = load('../features/guestbook/rate-limit.ts')
const route = load('../app/api/guestbook/route.ts')
const repository = load('../features/guestbook/repository.ts')

function resetLimits() { delete globalThis.__guestbookRequests }
function post(data, extra = {}) {
  return new Request('http://localhost/api/guestbook', { method: 'POST', headers: { 'Content-Type': 'application/json', ...extra }, body: JSON.stringify(data) })
}
test.beforeEach(resetLimits)

test('message validation, Unicode boundaries and managed fields', () => {
  assert.deepEqual(validateMessage({ content: '  hello  ' }), { nickname: '匿名访客', content: 'hello' })
  assert.equal(validateMessage({ content: '😀'.repeat(500), nickname: '猫'.repeat(40) }).content.length, 1000)
  for (const input of [null, [], 'text', {}, { content: '  ' }, { content: 1 }, { content: null }, { content: true }, { content: 'x', nickname: null }, { content: 'x', nickname: [] }, { content: 'x'.repeat(501) }, { content: 'x', nickname: '😀'.repeat(41) }, { content: 'x\0' }]) assert.throws(() => validateMessage(input))
  for (const key of ['status', 'id', 'createdAt', 'created_at', 'reviewedAt']) assert.throws(() => validateMessage({ content: 'x', [key]: 'approved' }))
})
test('pagination rejects invalid, duplicate and excessive values', () => {
  assert.deepEqual(parsePage(new URLSearchParams()), { page: 1, limit: 20 })
  assert.deepEqual(validatePage(1000, 50), { page: 1000, limit: 50 })
  for (const value of ['page=0', 'limit=51', 'page=1001', 'page=1.5', 'limit=-1', 'page=1&page=2', 'status=approved', 'limit=', 'page=1e2']) assert.throws(() => parsePage(new URLSearchParams(value)))
  for (const args of [[NaN, 20], [1, Infinity], [1, '20']]) assert.throws(() => validatePage(...args))
})
test('instance rate ceiling and window reset', () => {
  for (let i = 0; i < 20; i++) assert.equal(acceptRequest('post', 100).allowed, true)
  assert.equal(acceptRequest('post', 101).allowed, false)
  assert.equal(acceptRequest('get', 101).allowed, true)
  assert.equal(acceptRequest('post', 60100).allowed, true)
})
test('POST rejects bad JSON, types, managed fields and oversized streamed bodies', async () => {
  for (const data of [{ content: ' ' }, { content: 10 }, { content: 'x'.repeat(501) }, { content: 'x', status: 'approved' }]) assert.equal((await route.POST(post(data))).status, 400)
  const invalid = new Request('http://localhost/api/guestbook', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' })
  assert.equal((await route.POST(invalid)).status, 400)
  assert.equal((await route.POST(post({ content: 'x' }, { 'Content-Type': 'text/plain' }))).status, 415)
  assert.equal((await route.POST(post({ content: 'x' }, { Origin: 'https://evil.invalid' }))).status, 403)
  assert.equal((await route.POST(post({ content: 'x' }, { 'Sec-Fetch-Site': 'cross-site' }))).status, 403)
  assert.equal((await route.POST(post({ content: 'x' }, { 'Content-Length': '4097' }))).status, 413)
  const streamed = new Request('http://localhost/api/guestbook', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: new ReadableStream({ start(controller) { controller.enqueue(new Uint8Array(4097)); controller.close() } }), duplex: 'half' })
  assert.equal((await route.POST(streamed)).status, 413)
})
test('same-origin validation uses actual Host when Next normalizes request URL', async () => {
  assert.equal((await route.POST(post({content:' '}, {Host:'blog.example:3000',Origin:'http://blog.example:3000'}))).status,400)
  assert.equal((await route.POST(post({content:'x'}, {Host:'blog.example:3000',Origin:'http://evil.invalid','X-Forwarded-Host':'evil.invalid'}))).status,403)
})
test('rate limit responds with 429 and Retry-After', async () => {
  for (let i = 0; i < 20; i++) await route.POST(post({ content: ' ' }))
  const response = await route.POST(post({ content: ' ' }))
  assert.equal(response.status, 429); assert.ok(Number(response.headers.get('retry-after')) > 0)
})
test('GET and POST database failures return sanitized non-cacheable 500', async () => {
  const old = globalThis.__guestbookDb
  const secret = 'postgresql://user:secret-password@internal.invalid/db'
  globalThis.__guestbookDb = { select() { throw Error(secret) }, insert() { throw Error(secret) } }
  try {
    for (const response of [await route.GET(new Request('http://localhost/api/guestbook')), await route.POST(post({ content: 'hello' }))]) {
      assert.equal(response.status, 500)
      assert.equal(response.headers.get('cache-control'), 'no-store')
      assert.ok(!(await response.text()).includes('secret-password'))
    }
  } finally { if (old) globalThis.__guestbookDb = old; else delete globalThis.__guestbookDb }
})

test('real PostgreSQL: pending insert, approved-only pagination and stable ties', { skip: !process.env.GUESTBOOK_TEST_DATABASE_URL }, async () => {
  const url = new URL(process.env.GUESTBOOK_TEST_DATABASE_URL)
  assert.ok(['localhost', '127.0.0.1'].includes(url.hostname))
  assert.match(url.pathname, /^\/guestbook_task02_[a-f0-9]+$/)
  process.env.DATABASE_URL = url.href
  const db = load('../lib/db/index.ts').getDb()
  const sql = db.$client
  try {
    assert.equal((await sql`select count(*)::int as count from guestbook_messages`)[0].count, 0)
    const empty = await repository.listApprovedMessages()
    assert.deepEqual(empty.messages, []); assert.equal(empty.hasMore, false)
    const created = await route.POST(post({ content: '  real integration  ' }))
    assert.equal(created.status, 201)
    const { message } = await created.json()
    assert.equal(message.status, 'pending')
    const [stored] = await sql`select * from guestbook_messages where id=${message.id}`
    assert.equal(stored.content, 'real integration'); assert.equal(stored.nickname, '匿名访客'); assert.equal(stored.status, 'pending')
    await assert.rejects(repository.createMessage({ content: 'bypass', status: 'approved' }))
    for (let i = 1; i <= 5; i++) await sql`insert into guestbook_messages(id,content,status,created_at) values (${`00000000-0000-4000-8000-${String(i).padStart(12, '0')}`}, ${'approved-' + i}, 'approved', '2024-01-01T00:00:00Z')`
    await sql`insert into guestbook_messages(content,status) values ('hidden rejected','rejected')`
    const ids = []
    for (let page = 1; page <= 3; page++) {
      const response = await route.GET(new Request('http://localhost/api/guestbook?page=' + page + '&limit=2'))
      assert.equal(response.status, 200)
      const data = await response.json()
      assert.equal(data.hasMore, page < 3)
      assert.ok(data.messages.every(row => row.content.startsWith('approved-') && !('reviewedAt' in row) && !('status' in row)))
      ids.push(...data.messages.map(row => row.id))
    }
    assert.deepEqual(ids, [5,4,3,2,1].map(i => '00000000-0000-4000-8000-' + String(i).padStart(12, '0')))
    assert.equal(new Set(ids).size, 5)
    assert.deepEqual((await repository.listApprovedMessages(1000, 50)).messages, [])
    assert.equal((await route.GET(new Request('http://localhost/api/guestbook?limit=51'))).status, 400)
    // Force a real database error, not just a mock, then restore the temporary table.
    await sql`alter table guestbook_messages rename to guestbook_messages_test_unavailable`
    try {
      assert.equal((await route.GET(new Request('http://localhost/api/guestbook'))).status, 500)
      assert.equal((await route.POST(post({ content: 'db failure' }))).status, 500)
    } finally { await sql`alter table guestbook_messages_test_unavailable rename to guestbook_messages` }
  } finally {
    await sql`delete from guestbook_messages`
    assert.equal((await sql`select count(*)::int as count from guestbook_messages`)[0].count, 0)
    await sql.end({ timeout: 5 })
    delete globalThis.__guestbookDb
  }
})

test('configured HTTPS public origin works behind an HTTP proxy and rejects spoofed forwarding headers', async () => {
  const previous = process.env.SITE_URL
  process.env.SITE_URL = 'https://blog.example.test'
  try {
    // Empty content proves the request passed Origin validation without touching a database.
    assert.equal((await route.POST(post({content:' '}, {Host:'127.0.0.1:3000',Origin:'https://blog.example.test'}))).status,400)
    assert.equal((await route.POST(post({content:'x'}, {Host:'evil.invalid',Origin:'https://evil.invalid','X-Forwarded-Host':'blog.example.test','X-Forwarded-Proto':'https'}))).status,403)
  } finally {
    if (previous === undefined) delete process.env.SITE_URL
    else process.env.SITE_URL = previous
  }
})
