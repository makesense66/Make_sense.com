# Guestbook 数据库基础设施

仅提供 PostgreSQL Schema、服务端连接与版本化迁移；没有 API、表单、留言墙、认证或后台。

## 配置

复制根目录 `.env.example` 到 `.env.local`，填入 `DATABASE_URL`。仅支持 postgres:// / postgresql:// URL。
真实凭据不要提交，不要加 NEXT_PUBLIC_ 前缀。命令行迁移通过 @next/env 沿用 Next 的 .env.local/.env 读取方式；部署时可以直接注入环境变量。

服务端使用 `getDb()`（lib/db/index.ts）。server-only 阻止客户端导入连接模块；按需校验变量并创建连接池，导入模块或执行构建不会发起数据库连接。
连接池在进程内及开发热更新间复用；修改连接配置后应重启进程。此 TCP 驱动用于 Node.js 服务端。

## 迁移工作流

- `pnpm db:generate --name=说明`：根据 schema 和已有 snapshot 生成 SQL，不连接数据库。
- `pnpm db:check`：校验迁移元数据，不连接数据库。
- `pnpm db:test:config`：运行环境配置的脱敏/缺失处理测试，不连接数据库。
- `pnpm db:migrate`：**人工确认目标数据库后再执行**，需要 DATABASE_URL。不会由 build、start 或模块导入自动运行。

迁移工具属于开发工具，执行迁移的本地/CI环境需安装 devDependencies。先审查 drizzle 下 SQL，再迁移。Drizzle 会维护自己的迁移记录 schema/table；这不是业务用户表。
本次 SQL 仅创建状态 enum、guestbook_messages 和复合索引，不修改其他业务表，也不包含 DROP/TRUNCATE。
不要使用 drizzle-kit push 代替审核过的版本化迁移。

## 设计

状态由数据库 enum 约束为 pending/approved/rejected，默认 pending。
主键默认 gen_random_uuid()；昵称默认匿名访客。content 非 NULL、最长500字符；昵称最长40字符。
created_at 为非空 timestamptz，默认 now()；reviewed_at 是可空 timestamptz，不自动推断审核时间。
索引按 status ASC、created_at DESC，服务于 WHERE status = ... ORDER BY created_at DESC。
不存储 IP、邮箱、设备标识等访客信息。NOT NULL 不限制空字符串；空白昵称、空白正文、审核流转等输入与业务校验留给后续 API 任务。

## 验证边界

本轮未发现可用 DATABASE_URL，所以没有执行真实数据库迁移或插入/查询。
已执行的静态检查见交付记录。待专用测试数据库就绪后仍须验证：

1. 对新建测试数据库执行迁移，再执行一次确认无重复应用。
2. 仅插入 content，检查 UUID、匿名昵称、pending、created_at 默认值以及 reviewed_at 为 NULL。
3. 直接通过 SQL 插入非法 status，确认数据库拒绝。
4. 插入不同状态与时间的测试行，验证状态过滤与时间倒序，必要时用 EXPLAIN 检查索引。

这些集成检查没有被本地类型或 SQL 生成检查替代；不要对生产数据库自动执行测试数据插入。
