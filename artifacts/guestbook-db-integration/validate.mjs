import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import net from 'node:net'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import postgres from 'postgres'

const root = process.cwd()
const artifacts = path.join(root, 'artifacts/guestbook-db-integration')
const runId = crypto.randomUUID()
const clusterRoot = path.join(os.tmpdir(), 'guestbook-task01-' + runId)
const dataDir = path.join(clusterRoot, 'data')
const bin = 'D:/PostgreSQL/bin'
const database = 'guestbook_task01_' + runId.replaceAll('-', '')
const role = 'guestbook_test_owner'
const password = crypto.randomBytes(32).toString('hex')
const environment = { ...process.env }
for (const key of Object.keys(environment)) if (key === 'DATABASE_URL' || /^PG/.test(key)) delete environment[key]
const results = { runId, postgresVersion: '', independentTemporaryCluster: true, host: '127.0.0.1', database, checks: [], cleanup: {} }
const trackedIds = []
let started = false
let sql
let admin
function native(name, args) {
  const result = spawnSync(path.join(bin, name + '.exe'), args, { env: environment, encoding: 'utf8', windowsHide: true, timeout: 45000 })
  fs.appendFileSync(path.join(artifacts, 'cluster-commands.log'), name + ' exit=' + result.status + '\n' + (result.stdout || '') + (result.stderr || '') + '\n')
  assert.equal(result.status, 0, name + ' failed; see cluster-commands.log')
  return result
}
async function check(name, body) {
  const details = await body()
  results.checks.push({ name, passed: true, ...details })
  fs.writeFileSync(path.join(artifacts, 'results.json'), JSON.stringify(results, null, 2) + '\n')
  console.log('PASS ' + name)
}
function migrate() {
  const result = spawnSync(process.execPath, [path.join(root, 'scripts/migrate-db.mjs')], {
    cwd: root, env: { ...environment, DATABASE_URL: connectionUrl(database) }, encoding: 'utf8', windowsHide: true, timeout: 30000,
  })
  fs.appendFileSync(path.join(artifacts, 'migration.log'), 'node scripts/migrate-db.mjs exit=' + result.status + '\n' + (result.stdout || '') + (result.stderr || '') + '\n')
  assert.equal(result.status, 0, 'Existing migration command failed')
  return { exitCode: result.status }
}
function connectionUrl(db) { return 'postgresql://' + role + ':' + password + '@127.0.0.1:' + results.port + '/' + db }
function client(db) { return postgres(connectionUrl(db), { max: 1, connect_timeout: 5, onnotice: () => {} }) }
async function snapshot() {
  return {
    columns: await sql`select column_name, data_type, udt_name, is_nullable, column_default, character_maximum_length from information_schema.columns where table_schema='public' and table_name='guestbook_messages' order by ordinal_position`,
    enums: await sql`select e.enumlabel from pg_enum e join pg_type t on e.enumtypid=t.oid where t.typname='guestbook_message_status' order by e.enumsortorder`,
    indexes: await sql`select indexname, indexdef from pg_indexes where schemaname='public' and tablename='guestbook_messages' order by indexname`,
    rows: await sql`select * from guestbook_messages order by id`,
    migrations: await sql`select * from drizzle.__drizzle_migrations order by id`,
  }
}
try {
  results.postgresVersion = native('postgres', ['--version']).stdout.trim()
  fs.mkdirSync(clusterRoot, { recursive: false })
  const passwordFile = path.join(clusterRoot, 'init-password')
  fs.writeFileSync(passwordFile, password + '\n', { mode: 0o600 })
  try {
    native('initdb', ['-D', dataDir, '--username=' + role, '--pwfile=' + passwordFile, '--auth-local=scram-sha-256', '--auth-host=scram-sha-256', '--encoding=UTF8', '--locale=C'])
  } finally { fs.rmSync(passwordFile, { force: true }) }
  const probe = net.createServer()
  await new Promise((resolve, reject) => { probe.once('error', reject); probe.listen(0, '127.0.0.1', resolve) })
  results.port = probe.address().port
  await new Promise(resolve => probe.close(resolve))
  native('pg_ctl', ['-D', dataDir, '-l', path.join(clusterRoot, 'server.log'), '-w', '-t', '20', '-o', '-h 127.0.0.1 -p ' + results.port, 'start'])
  started = true
  admin = client('postgres')
  const identity = await admin`select current_setting('data_directory') as directory, current_setting('port') as port, current_setting('listen_addresses') as addresses`
  assert.equal(path.resolve(identity[0].directory).toLowerCase(), path.resolve(dataDir).toLowerCase())
  assert.equal(identity[0].port, String(results.port))
  assert.equal(identity[0].addresses, '127.0.0.1')
  // Database name consists solely of a fixed prefix and random hexadecimal characters.
  assert.match(database, /^guestbook_task01_[a-f0-9]+$/)
  await admin.unsafe('CREATE DATABASE "' + database + '"')
  sql = client(database)
  await check('isolated target identity', async () => {
    const [row] = await sql`select current_database() as database, current_user as role`
    assert.equal(row.database, database); assert.equal(row.role, role)
    return { host: '127.0.0.1', port: results.port, database: row.database, ownsNewCluster: true }
  })
  await check('existing migration first execution', async () => migrate())
  await check('database defaults', async () => {
    const [row] = await sql`insert into guestbook_messages(content) values ('Task01 integration default') returning *`
    trackedIds.push(row.id)
    assert.match(row.id, /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/)
    assert.equal(row.nickname, '匿名访客'); assert.equal(row.status, 'pending'); assert.equal(row.reviewed_at, null)
    assert.ok(row.created_at instanceof Date); assert.ok(Math.abs(Date.now() - row.created_at.getTime()) < 10000)
    return { uuidGenerated: true, nickname: row.nickname, status: row.status, createdAtGenerated: true, reviewedAt: row.reviewed_at }
  })
  await check('database rejects illegal status', async () => {
    let code
    try { await sql`insert into guestbook_messages(content,status) values ('Task01 invalid status','published')` } catch (error) { code = error.code }
    assert.equal(code, '22P02')
    const [row] = await sql`select count(*)::int as count from guestbook_messages`
    assert.equal(row.count, 1)
    return { sqlstate: code, invalidRowInserted: false }
  })
  await check('status filter and descending creation time', async () => {
    const fixtures = [
      { content: 'approved oldest', status: 'approved', date: '2024-01-01T00:00:00Z' },
      { content: 'approved newest', status: 'approved', date: '2024-03-01T00:00:00Z' },
      { content: 'approved middle', status: 'approved', date: '2024-02-01T00:00:00Z' },
      { content: 'pending fixed', status: 'pending', date: '2024-04-01T00:00:00Z' },
      { content: 'rejected fixed', status: 'rejected', date: '2024-05-01T00:00:00Z' },
    ]
    for (const f of fixtures) {
      const [row] = await sql`insert into guestbook_messages(content,status,created_at) values (${f.content},${f.status},${f.date}) returning id`
      trackedIds.push(row.id)
    }
    const counts = {}
    for (const status of ['pending', 'approved', 'rejected']) {
      const rows = await sql`select id,content,status,created_at from guestbook_messages where status=${status} order by created_at desc`
      const expectedIds = [...fixtures.filter(f => f.status === status)].sort((a,b) => Date.parse(b.date)-Date.parse(a.date)).map(f => trackedIds[fixtures.indexOf(f)+1])
      if (status === 'pending') expectedIds.unshift(trackedIds[0])
      assert.deepEqual(rows.map(row => row.id), expectedIds)
      assert.ok(rows.every(row => row.status === status))
      counts[status] = rows.length
    }
    return { counts, approvedOrder: ['approved newest','approved middle','approved oldest'] }
  })
  await check('composite index created and valid', async () => {
    const [row] = await sql`select c.relname as name, i.indisvalid as valid, i.indisready as ready, pg_get_indexdef(i.indexrelid) as definition from pg_index i join pg_class c on c.oid=i.indexrelid where c.relname='guestbook_messages_status_created_at_idx'`
    assert.ok(row?.valid && row.ready)
    assert.match(row.definition, /USING btree \(status, created_at DESC NULLS LAST\)/)
    return row
  })
  await check('repeated migration preserves schema, rows and migration history', async () => {
    const before = await snapshot()
    assert.equal(before.rows.length, 6); assert.equal(before.migrations.length, 1)
    const execution = migrate()
    const after = await snapshot()
    assert.deepEqual(after, before)
    return { ...execution, preservedRows: after.rows.length, migrationRecords: after.migrations.length, schemaUnchanged: true }
  })
} catch (error) {
  results.failure = { name: error.name, code: error.code || null, assertion: error instanceof assert.AssertionError ? error.message : 'Execution failed; inspect sanitized command logs' }
  process.exitCode = 1
  console.log('FAIL ' + results.failure.name + (results.failure.code ? ' SQLSTATE=' + results.failure.code : ''))
} finally {
  if (sql) {
    try {
      await sql`delete from guestbook_messages where id = any(${trackedIds}::uuid[])`
      const [row] = await sql`select count(*)::int as count from guestbook_messages`
      results.cleanup.remainingMessages = row.count
      assert.equal(row.count, 0)
      results.cleanup.testRowsRemoved = true
    } catch { results.cleanup.testRowsRemoved = false; process.exitCode = 1 }
    await sql.end({ timeout: 5 })
  }
  if (admin) await admin.end({ timeout: 5 })
  if (started) {
    try { native('pg_ctl', ['-D', dataDir, '-w', '-t', '20', '-m', 'fast', 'stop']); results.cleanup.serverStopped = true }
    catch { results.cleanup.serverStopped = false; process.exitCode = 1 }
  }
  // Delete only this exact newly-created temporary directory, after a confirmed stop.
  if (!started || results.cleanup.serverStopped) {
    const absolute = path.resolve(clusterRoot)
    assert.equal(path.dirname(absolute).toLowerCase(), path.resolve(os.tmpdir()).toLowerCase())
    assert.equal(path.basename(absolute), 'guestbook-task01-' + runId)
    fs.rmSync(absolute, { recursive: true, force: true })
    results.cleanup.temporaryClusterRemoved = !fs.existsSync(absolute)
  }
  results.passed = !results.failure && results.checks.length === 7 && results.cleanup.testRowsRemoved && results.cleanup.serverStopped && results.cleanup.temporaryClusterRemoved
  if (!results.passed) process.exitCode = 1
  fs.writeFileSync(path.join(artifacts, 'results.json'), JSON.stringify(results, null, 2) + '\n')
  console.log(JSON.stringify({ passed: results.passed, checks: results.checks.length, cleanup: results.cleanup }, null, 2))
}
