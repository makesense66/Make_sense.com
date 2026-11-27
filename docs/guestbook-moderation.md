# 留言板 V1.0：手动审核

本流程供站长在可信 PostgreSQL 客户端操作，不是公开 API 或管理后台。**先核对连接目标、备份与权限，再处理真实留言。不要将数据库密码、连接串、留言正文或查询结果提交 Git/截图公开。**

## 连接和字段

使用现有数据库客户端的安全连接配置；若用 psql，可交互输入密码：

```text
psql -h HOST -p PORT -U REVIEWER -d DATABASE -W
```

上线环境应启用 TLS、限制数据库网络访问；审核身份与网站运行身份分别配置，按实际操作授予必要权限。不要为匿名访客开放数据库连接或审核权限。

在同一连接中先核对：

```sql
SELECT current_database(), current_user, inet_server_addr(), inet_server_port();
SELECT to_regclass('public.guestbook_messages');
```

以下字段来自当前 Schema 与迁移：表 `public.guestbook_messages`；UUID 主键 `id`；`nickname`、`content`；枚举状态 `pending / approved / rejected`；`created_at`、`reviewed_at` 都是带时区时间戳。TS 中的 `createdAt/reviewedAt` 在数据库分别为 `created_at/reviewed_at`。**不要改动 created_at 来表示审核时间。**

以下操作中的 `00000000-0000-0000-0000-000000000000` 都是占位 ID。每次只替换为一条已核对的真实留言 ID，必须保留 WHERE 条件。不要一次运行整篇文档中的多个操作。

## 查看待审核留言

```sql
SELECT id, nickname, content, status, created_at, reviewed_at
FROM public.guestbook_messages
WHERE status = 'pending'
ORDER BY created_at ASC, id ASC
LIMIT 100;
```

按最早提交优先查看。正文可能包含恶意 HTML/脚本或链接，应作为普通文本审核，不要复制到能执行 HTML 的工具中预览。

## 按 ID 核对目标

```sql
SELECT id, nickname, content, status, created_at, reviewed_at
FROM public.guestbook_messages
WHERE id = '00000000-0000-0000-0000-000000000000'::uuid;
```

## 通过留言

仅将 pending 转为 approved，并设置审核时间。下面先开启事务；**核对 RETURNING 恰好返回指定 ID 的一行后，按后面的“提交或取消”操作完成事务**。

```sql
BEGIN;
UPDATE public.guestbook_messages
SET status = 'approved', reviewed_at = now()
WHERE id = '00000000-0000-0000-0000-000000000000'::uuid
  AND status = 'pending'
RETURNING id, status, created_at, reviewed_at;
```

返回 0 行时，可能是 ID 错误、已审核或被其他会话处理；先 ROLLBACK 再重新查询，不要直接删除状态条件。此命令重复执行不会覆盖已完成的审核时间。已拒绝留言不会通过这条命令被意外重新公开。

## 拒绝留言（也可撤回已通过留言）

```sql
BEGIN;
UPDATE public.guestbook_messages
SET status = 'rejected', reviewed_at = now()
WHERE id = '00000000-0000-0000-0000-000000000000'::uuid
  AND status IN ('pending', 'approved')
RETURNING id, status, created_at, reviewed_at;
```

pending 或 approved 均可变为 rejected；已公开留言撤回时会记录本次审核时间。重复拒绝不刷新审核时间。提交后，后续公开 API 查询不返回该留言；已经打开页面的访客不会被实时推送更新，刷新或重新进入并成功加载后可获得最新列表。

## 删除指定留言

删除不可通过本应用恢复；通常优先使用拒绝保留审核记录。确需删除时，先按 ID 查询确认并保存必要的受控备份，再执行：

```sql
BEGIN;
DELETE FROM public.guestbook_messages
WHERE id = '00000000-0000-0000-0000-000000000000'::uuid
RETURNING id, status, created_at, reviewed_at;
```

删除整行后，reviewed_at 随记录一起删除，无需额外 UPDATE。不提供批量删除、TRUNCATE 或清空表命令。

## 提交或取消（必须使用刚才执行 BEGIN 的同一连接）

确认返回目标行无误后执行：

```sql
COMMIT;
```

若未确认、返回 0 行、出现错误或选错 ID，执行：

```sql
ROLLBACK;
```

不要同时执行 COMMIT 与 ROLLBACK；不要在不同窗口/连接中尝试提交。不要长时间停留在未提交事务中，以免持有行锁。默认 READ COMMITTED 隔离级别下，公开 API 需等待提交后才能读到审核变化。审核时间 `now()` 取事务开始时刻；客户端显示时区可能不同，但字段保存的是同一时刻。

提交后重新按 ID 查询，检查 status/reviewed_at。公开 GET `/api/guestbook` 只查询 approved，顺序仍按 created_at DESC、id DESC；不会按审核时间重新排位。上线前对专用测试库验证提交、通过、撤回及清理，不对生产库插入测试夹具。

## V1.0 运行边界与后续待办

当前采用人工审核，进程内限流只是基础资源保护：POST 每分钟20次、GET120次，共用进程窗口，不是按访客配额，多实例不共享且重启重置。上线需核对公网 Host/协议与反向代理的一致性、TLS、请求体/连接超时限制、备份及日志访问权限，并先处理构建报告的框架安全提醒。

后续版本再考虑管理后台、管理员鉴权、Redis/分布式限流、验证码、游标分页、服务端幂等、回复与点赞。本版本不实现这些功能。
