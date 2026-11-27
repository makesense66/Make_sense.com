# Guestbook API（Task 02）

仅实现匿名创建与公开查询，无管理员入口、前端 UI 或认证。

## 接口

- `POST /api/guestbook`：Content-Type 为 application/json，仅接受 `{ nickname?: string, content: string }`。去除首尾空白，空昵称使用匿名访客，按 Unicode 码点计数（昵称 40、正文 500）。拒绝空正文、NUL、错误类型、所有额外字段，包括 status/id/createdAt。成功 201，返回 `{ message: { id, status, createdAt } }`，状态固定 pending。
- `GET /api/guestbook?page=1&limit=20`：page 1–1000、limit 1–50，仅接受单个正整数参数，拒绝重复和未知参数。返回 `{ messages, page, limit, hasMore }`。只公开 approved 留言的 id/nickname/content/createdAt，按 createdAt DESC、id DESC 排序。
- 400 输入错误；403 跨站提交；408 读取超时；413 请求过大；415 非 JSON；429 频率限制；500 服务不可用。响应均 no-store，500 不含数据库错误、地址或凭据。其他写方法由 Next.js 返回 405。

## 数据库与分页

复用 getDb()；repository 仅写入白名单字段，不接受客户端审核字段。不修改既有 Schema、索引或连接配置。查询多取一条判断 hasMore，不执行总数统计。

使用有上限的 offset 分页。同一数据集内，id 次级排序使时间相同的记录顺序稳定；在翻页期间有新留言被审核公开时，offset 分页仍可能移位，不保证跨请求快照一致性。若后续确需强一致翻页，再单独设计游标，不在本任务修改 Schema。

## 已实现的基础防护与边界

- 服务端白名单校验与参数化 SQL；待审核留言不公开。
- 同时检查 Content-Length 和流式实际字节数，上限 4096 字节；读取超时 5 秒；严格 UTF-8 JSON。
- 校验存在的 Origin 与当前请求 origin，并拒绝 Sec-Fetch-Site: cross-site。不开放 CORS；无 Origin 的非浏览器请求仍可提交，这不是身份认证。
- 进程内固定窗口总量上限：每分钟 POST 20 次、GET 120 次。递增发生在异步处理前；全局对象用于热更新间复用，无 IP/设备信息存储。不依赖可伪造的 X-Forwarded-For。
- 该上限是全实例的资源保护，不是每访客公平配额；攻击者可耗尽额度，重启、多个实例和固定窗口边界也影响效果。上线需反向代理/CDN/WAF 提供可信来源识别、共享/按来源限流、并发限制、请求体限制及连接/慢请求超时。根据流量再确定是否加入验证码。
- 反向代理需保证公网 origin 与应用看到的请求 URL 一致，否则应先明确可信域名配置再调整校验，不能直接信任任意转发头。
- 不在 API 中渲染 HTML；将来 UI 必须安全输出用户文本。人工审核仍须站长操作数据库，未开放访客编辑/删除/审核。

## 测试

无数据库：`node --conditions=react-server --test tests/guestbook.test.mjs`（集成用例明确跳过）。测试使用现有 TypeScript compiler 做测试进程内编译，未增加依赖；生产代码由 Next.js 编译。

真实数据库：验收脚本 `artifacts/guestbook-task02/integration-runner.mjs` 仅用于本机审查，使用 D:/PostgreSQL/bin，创建并核对独立临时实例、执行现有迁移，再运行上述测试与生产 HTTP 冒烟，最后清理。测试数据库必须为显式传入的 localhost/127.0.0.1、guestbook_task02_ 前缀数据库；不得用生产连接执行测试。先运行 pnpm build，再 node artifacts/guestbook-task02/integration-runner.mjs。
