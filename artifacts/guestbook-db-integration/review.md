# Guestbook Task 01：真实数据库集成验收

结论：本机独立 PostgreSQL 18.6 实例的全部 7 项检查通过，可进入 Task 02 的设计与实现。本轮不实现 API/UI，也不更改 Schema 或任何现有业务代码。

## 测试隔离

使用 D:/PostgreSQL/bin 的既有二进制，创建全新临时数据目录、随机端口和专用数据库。仅监听 127.0.0.1，使用运行时随机生成的凭据及 SCRAM 认证；没有读取已有 DATABASE_URL 或连接现有/生产数据库。连接后核对 data_directory、端口、监听地址、数据库名与角色，才执行迁移。初始化密码文件随即删除，报告和脚本不包含密码。

## 实际执行结果

| 检查 | 实际结果 |
| --- | --- |
| 现有迁移首次执行 | node scripts/migrate-db.mjs，退出码 0 |
| 默认值 | 仅传 content，生成 UUID，nickname=匿名访客，status=pending，created_at 自动生成，reviewed_at=NULL |
| 非法状态 | 插入 published 被 PostgreSQL 拒绝，SQLSTATE 22P02，未写入该行 |
| 筛选与倒序 | pending 2 条、approved 3 条、rejected 1 条，三个状态均仅返回自身数据且创建时间倒序；approved 顺序为 newest/middle/oldest |
| 索引 | guestbook_messages_status_created_at_idx 已创建，indisvalid=true、indisready=true；btree(status, created_at DESC NULLS LAST) |
| 再次迁移 | 退出码 0；对比前后列定义、enum、索引、全部 6 行数据及迁移历史完全一致；迁移记录仍为 1 条 |
| 清理 | 删除本轮插入的 UUID 对应留言，剩余 0 条；pg_ctl stop 退出 0，临时实例目录已删除 |

数据库执行结果见 results.json，原迁移命令输出见 migration.log，实例初始化/启动/停止见 cluster-commands.log。validate.mjs 是仅供本次审查复现的测试脚本，不接入构建、启动或业务运行时。索引测试确认结构与有效状态，不代表已进行大数据集索引性能或生产吞吐验证。

## 包管理器与部署约定

- node_modules/.modules.yaml 明确记录 packageManager=pnpm@12.14.0，且存在 .pnpm 目录；当前安装采用 pnpm。
- package.json 未声明 packageManager，也没有强制包管理器的安装钩子。历史 Pixel Town 文档记录过 npm。
- 同时存在 pnpm-lock.yaml 和 package-lock.json。README 仍是 create-next-app 模板，列出多种包管理器；没有发现 .github CI、.vercel、vercel.json、Dockerfile 或 Compose 部署约定。
- 因此不能认定某个部署流水线要求双锁文件。技术上不必同时保留；双轨维护容易分歧。建议后续明确统一 pnpm、显式固定版本，确认未来部署安装命令后仅保留 pnpm-lock.yaml。本轮不删除锁文件、不改变包管理配置。

## 代码与工作区

验证前记录 Git 状态及 186 个现有文件的 SHA-256；验证后对比没有任何现有文件变化，见 scope-check.json。仅新增 artifacts/guestbook-db-integration 下的验收证据与脚本。用户已有未提交修改保持原样。未安装依赖，未执行生产迁移，没有提交 Git。

本轮未改动 TypeScript/业务代码，因此未重复执行 TypeScript、Lint 或生产构建；这些不能替代本轮已实际执行的数据库集成测试。最终部署数据库的版本、权限、网络和 TLS 配置仍需部署时单独验收；本次结果仅适用于这里实际测试的 PostgreSQL 18.6。
