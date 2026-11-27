# V1.0 部署前置条件与检查

部署平台已确定为 GitHub + Vercel + Neon 时，请优先按 [Vercel + Neon 专项指南](./vercel-neon-deployment.md) 操作；下文保留通用部署和 Task08 验收背景。Vercel 不需要设置 pnpm start/PORT，也不要在 Build Command 中执行迁移。

本轮不部署、不连接生产数据库。使用 Next.js Node.js 服务，不能静态导出：留言板需要服务端 API 和 PostgreSQL。

## 运行环境与安装

- 本轮验收：Node.js 22.12.0、pnpm 12.14.0。Next.js 要求 Node >=20.9；部署建议采用已验证的 Node 22 LTS 环境。
- 包管理器固定在 package.json 的 packageManager。只使用 pnpm-lock.yaml；已移除过期的 package-lock.json，避免平台误选 npm。
- pnpm 12 的依赖覆盖与构建脚本许可在 pnpm-workspace.yaml。只放行必要的 esbuild，不使用全局忽略安全策略或强制升级。
- 安装：`pnpm install --frozen-lockfile`。本轮已在没有 node_modules 的独立临时目录完成离线缓存安装，验证锁文件可复现。
- 构建：`pnpm build`；启动：`pnpm start`。正式发布需要实际执行部署，当前未执行。
- 现有 Geist 字体仍由 next/font/google 在构建期获取，构建机需允许访问 Google Fonts；浏览器使用构建产物中的字体。Caveat 已本地化。

## 环境变量

复制 .env.example，在部署平台的服务端配置中填写；不要提交 .env.local。

| 变量 | 阶段 | 说明 |
| --- | --- | --- |
| SITE_URL | 构建时和运行时，保持一致 | 最终公开的 HTTPS origin，不带路径、查询、凭据或片段；不使用请求头自动推断域名。仅本机测试允许 HTTP localhost。 |
| DATABASE_URL | 留言板服务运行及手动迁移时 | 服务端 PostgreSQL 连接串。按数据库服务提供商要求启用并验证 TLS，使用独立生产库及受限应用账号。 |
| PORT | 可选运行时 | Node 服务监听端口，按平台注入；默认 3000。 |

SITE_URL 尚未提供时：本地开发/生产预览仍可构建，页面 noindex、不输出 canonical、sitemap 为空、robots 禁止索引，绝不编造生产域名。正式上线前必须设置真实 SITE_URL 并重新构建，不能仅修改 start 环境。

DATABASE_URL 不加 NEXT_PUBLIC_ 前缀。getDb 使用 server-only、懒连接、进程内复用，每实例最多5个连接；多实例需核算数据库连接总量。构建不需要连接数据库。本轮没有更改数据库 Schema、迁移或连接配置。

## 数据库迁移与审核

迁移不会随 build/start 自动运行。迁移执行环境需安装 devDependencies。先备份、核对目标数据库身份及 drizzle 中 SQL，再由站长人工执行：

```sh
pnpm db:check
pnpm db:migrate
```

迁移命令读取服务端 DATABASE_URL，并维护 Drizzle 迁移记录。不要用 drizzle-kit push 代替审核过的版本化迁移，不要向生产数据库运行验收脚本。若应用账号权限受限，迁移阶段使用单独的迁移账号，运行阶段切换为应用账号。

人工审核遵循 [guestbook-moderation.md](./guestbook-moderation.md)。pending/rejected 不公开；通过/拒绝应同时维护 reviewed_at。

## 代理与防滥用前置条件

- 公开 HTTPS，代理限制允许的 Host 并转发到 Node 服务，不能无条件信任任意 X-Forwarded-Host。
- 留言板使用明确配置的 SITE_URL 进行 Origin 校验，因此 TLS 在代理终止、应用内部为 HTTP 时仍可正常提交。
- 现有进程内限流是每实例 GET120/分钟、POST20/分钟的共享上限，不是按访客分配的配额。生产入口需配置请求体、慢请求超时、并发上限及按可信来源的限流，防止一个来源耗尽整个实例额度。
- 本轮未开发 Redis、验证码、管理员后台或幂等系统。多实例与攻击流量的额外保护由部署平台/代理承担。

## 内容及静态资源

- 部署包含 .next、public、content/blog、content/essays；手动迁移环境还需 scripts、lib/db、drizzle。
- 保留完整 public，尤其 Pixel Town 的 scene.json、原始与 optimized 素材、昼夜预览、头像及声音。不要上传 node_modules 的旧拷贝代替依赖安装。
- next.config 已为 Markdown 和小镇 manifest 增加必要的输出文件追踪；如果未来启用 standalone，要另外复制 public 和 .next/static 并验证启动目录。
- 随笔当前没有真实文章，空状态属于预期。新增真实 Markdown 后重建，无在线热发布。
- 学习笔记/随笔未知 slug 沿用原生 notFound()；流式页面可能 HTTP200 +404界面/noindex，本轮没有改变该行为。
- sitemap 只含首页、已启用栏目及真实文章；不含 API、隐藏资源推荐和内部 __empty__ 占位。资源栏目继续关闭。

## 安全更新与已知范围

- Next、@next/env、eslint-config-next：16.4.2 → 16.4.6，保持16.4系列；React/React DOM保持19.3.0。
- 官方11月公告列出的7项 Next 风险在16.4.5修复；使用后续稳定补丁16.4.6。
- 两条 Markdown 传递依赖的 KaTeX 0.16.47 定向统一到已使用的0.19.1，修复低危公告，并通过真实 Markdown/公式安全渲染测试。
- 生产 pnpm audit 为0；这不等于不存在未知漏洞。
- 全依赖 audit 仍有两个仅开发依赖中危问题：Drizzle工具链的旧esbuild开发服务器风险、ESLint/shadcn链的minimatch模式放大DoS。应用不运行esbuild开发服务器，线上API不接受这些工具的glob输入；不阻塞生产服务，但开发工具不得向公网开放。后续在V1.1处理上游兼容升级，未强制跨大版本覆盖。
- 关闭生产浏览器 source map 输出；保持 server-only 边界。真实环境变量文件在 Git 忽略规则内。

官方来源：
- [Next.js 11月安全公告](https://nextjs.org/blog/november-2026-security-release)
- [Next.js 16.4.6](https://github.com/vercel/next.js/releases/tag/v16.4.6)
- [KaTeX公告](https://github.com/KaTeX/KaTeX/security/advisories/GHSA-238p-pmpm-9mq7)
- [esbuild开发服务器公告](https://github.com/evanw/esbuild/security/advisories/GHSA-67mh-4wv8-2f99)
- [minimatch公告](https://github.com/isaacs/minimatch/security/advisories/GHSA-g3hv-75wg-m249)

## 发布前人工确认

1. 填入最终 SITE_URL；配置实际生产数据库、备份、TLS和受限账号。
2. 人工执行迁移并核对表/索引；确认已配置审核流程。
3. 配置代理/CDN限流与超时；确认HTTPS/Host策略。
4. 运行 `pnpm audit --prod`、`pnpm exec tsc --noEmit`、`pnpm lint`、`pnpm build`。
5. 对真实部署地址再次检查 canonical、sitemap、robots、留言提交与审核后展示。当前本地验收不能代替生产网络和数据库连通性确认。

## V1.1 非阻塞待办

- 兼容修复开发工具链的两项 audit 公告。
- 需要时将剩余 Google 构建字体本地化，降低构建网络依赖。
- 按真实流量评估共享/按来源限流及监控；需要多实例时再设计分布式限流。
- 既有首页 img 性能警告和历史验收脚本 unused-vars 警告不在本轮改动范围。

