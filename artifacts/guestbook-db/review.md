# Guestbook 数据库交付审查

范围：仅数据库基础设施；目标项目 my-blog。未添加 API、UI、认证或后台，未连接数据库，未执行生产迁移。

## 文件清单

修改：
- .gitignore
- package.json
- package-lock.json
- pnpm-lock.yaml

新增：
- .env.example
- drizzle.config.ts
- lib/db/schema.ts
- lib/db/env.mjs
- lib/db/index.ts
- lib/db/README.md
- scripts/migrate-db.mjs
- tests/db-config.test.mjs
- tests/db-schema.types.ts
- drizzle/0000_guestbook_messages.sql
- drizzle/meta/0000_snapshot.json
- drizzle/meta/_journal.json

## Schema 与连接

    CREATE TYPE "public"."guestbook_message_status" AS ENUM('pending', 'approved', 'rejected');--> statement-breakpoint
    CREATE TABLE "guestbook_messages" (
    	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    	"nickname" varchar(40) DEFAULT '匿名访客' NOT NULL,
    	"content" varchar(500) NOT NULL,
    	"status" "guestbook_message_status" DEFAULT 'pending' NOT NULL,
    	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
    	"reviewed_at" timestamp with time zone
    );
    --> statement-breakpoint
    CREATE INDEX "guestbook_messages_status_created_at_idx" ON "guestbook_messages" USING btree ("status","created_at" DESC NULLS LAST);

状态 enum 在数据库层限制三个值；复合索引服务于状态筛选和创建时间倒序。无访客个人信息字段。迁移 journal/snapshot 纳入版本控制。

server-only 保护连接入口；getDb() 按需创建并复用连接池。DATABASE_URL 缺失/非法时报固定错误消息，迁移入口不打印原始驱动错误。构建与启动不触发迁移。配置示例为空值，不含凭据。

## 依赖

运行时：drizzle-orm 0.45.4、postgres 3.4.9、server-only 0.0.1。
开发：drizzle-kit 0.31.11、@next/env 16.4.2。
两个既有锁文件同步；既有包条目版本及元数据不变，仅新增依赖闭包（npm 新增92条目，pnpm纯新增条目）。

## 验证

配置测试3项通过；迁移元数据检查、Schema类型断言、TypeScript和新增文件ESLint通过。再次生成迁移报告无Schema差异。生产构建最终退出0，15个页面生成成功；日志见 build-final.log。缺少变量的隔离迁移预检退出1且明确提示 DATABASE_URL，不曾连接真实数据库。

Next.js 16.4.2 的已有安全提醒曾使完整页面生成后的构建退出1，原样重试退出0但仍有安全警告；本轮未升级框架。

尚未验证：真实迁移、重复迁移、默认pending等默认值、非法状态被数据库拒绝、状态过滤及时间倒序查询与索引计划。SQL和TypeScript检查不能替代这些数据库集成测试。配置专用测试数据库后按 lib/db/README.md 完成。

## 工作区保护

任务前已有随笔、资源等未提交内容，均保留。任务期间检测到 app/blog/page.tsx、app/essays/page.tsx、app/resources/page.tsx、components/section-page.tsx 等并行变化；本任务没有写入这些业务文件，也没有执行git恢复/清理。scope-check.json列出相对任务开始快照的变化；changes.diff只包含本任务4个既有文件和12个新增文件，与HEAD无关的用户改动不混入其中。未提交git，等待人工审查。
