# GitHub + Vercel + Neon 部署指南（当前 my-blog）

核对日期：2026-11-24。本轮只检查并编写操作说明，没有创建云资源、登录云控制台、执行部署或连接生产数据库。以下云端步骤由站长后续人工执行。

## 1. 当前项目是否兼容

结论：现有 Next.js App Router 项目适合使用 Vercel 的 Next.js preset；Neon 可继续使用现有 Drizzle + Postgres.js，不需要为部署更换 ORM、增加 Neon HTTP 驱动或重写 API。这个结论来自源码、官方文档和本地验证，不等同于已经完成 Vercel/Neon 云端验收。

| 检查项 | 当前实现与结论 |
| --- | --- |
| 框架 | Next 16.4.6、React/React DOM 19.3.0，保留 Cache Components / Partial Prefetching；使用 Node.js Functions，不能设置静态导出或改成 Edge runtime。 |
| 驱动 | drizzle-orm/postgres-js + postgres 3.4.9，标准 PostgreSQL TCP/TLS；Neon 不是必须使用专用 HTTP 驱动才能连接。 |
| 连接 | getDb() 懒连接并在同一进程复用池；max=5、idle_timeout=20秒、connect_timeout=10秒。不是整个 Vercel 项目共享一个池。 |
| 内容 | content/blog、content/essays 使用服务端 fs 读取。next.config.ts 已显式追踪 Markdown 和 public/pixel-town/scene.json；构建产物中已有真实 XSS 文章与 manifest。 |
| 静态资源 | public 下图片、声音和小镇素材由 Vercel 处理；不要排除 public 或 content，也不要上传 Windows 生成的 .next 代替云端构建。 |
| 数据库凭据 | getDb() 为 server-only；DATABASE_URL 不使用 NEXT_PUBLIC_ 前缀，构建过程不主动连接数据库。 |
| 迁移 | pnpm db:migrate 独立执行，build/start/请求处理均不自动迁移。 |
| 资源推荐 | 继续隐藏，/resources 原生 notFound()；sitemap 不包含它。 |

本轮没有修改业务代码、连接池、Schema、迁移、依赖或锁文件。配置准备与后续云端验收按下文执行。[Vercel 的 Next.js 部署说明](https://vercel.com/docs/frameworks/full-stack/nextjs)

## 2. 准备 GitHub 仓库

在包含 package.json 的 my-blog 根目录操作，不要误选桌面的 personal-blog 或 pixel-blog。

必须提交：app、components、features、lib、registry（如被组件引用）、content、完整 public、drizzle SQL与meta、scripts、tests、必要配置、package.json、pnpm-lock.yaml、pnpm-workspace.yaml、.env.example 和 docs。此前任务仍有未提交的新文件，不能只提交本轮文档就期待仓库能构建。

不提交：真实 .env 文件、node_modules、.next、.vercel、本地 pnpm store、验收截图/日志/性能trace/旧源码快照。

本轮检查发现 **161 个 artifacts 文件已被 Git 跟踪（约31.2MB）**。.gitignore 新增规则只拦截后续未跟踪文件，不能让这些历史文件退出索引。本轮未修改 Git 索引，也没有删除这些本地文件。首次上传前，先审查，再由你执行：

```sh
git status --short
git ls-files -- artifacts
git rm -r --cached -- artifacts
git add .gitignore .vercelignore
git diff --cached --stat
git diff --cached --name-only
git ls-files -- .env*
```

git rm --cached 仅停止跟踪，不删除工作目录里的 artifacts；若 Git 提示与暂存内容冲突，先检查已有暂存修改，不要直接加 -f。随后逐项暂存需要发布的源码与配置，审查后提交。不要不看内容就 git add .。确认 .env* 的跟踪结果只有空值模板 .env.example。

当前跟踪文本中未发现现有本地 DATABASE_URL/密码的精确匹配，但这不是完整的密钥扫描或 Git 历史审计。若密钥曾提交，先轮换并单独处理历史；仅删除当前文件不能撤回历史内容。

在 GitHub 建议先建私有仓库；Vercel GitHub App 只授权所需仓库。先用 git remote 查看已配置的远程名称，已有 origin 时不要盲目重复添加。审查、commit 后再向正确仓库 push；本轮未创建仓库或执行 push。[Vercel Git 部署](https://vercel.com/docs/git)

本轮新增 .vercelignore 排除验收产物、本地 store和真实环境文件，作为部署输入防护。它不替代 Git 索引/历史清理；在 GitHub 导入前仍应完成上述仓库整理。[Vercel 文件排除说明](https://vercel.com/docs/deployments/vercel-ignore)

## 3. 创建 Neon 数据库并选连接串

后续由你在 Neon Console 创建项目，选择生产 branch、database、role和地区。数据库地区应与 Vercel Functions 地区相同或尽量接近。Preview 使用独立测试库/分支，不复用 Production 凭据；分支通常继承父分支数据，不要误以为新分支必然是空库。

在 Connect 面板确认四个目标都正确，再复制：

| 用途 | 连接类型 | 本项目如何传入 |
| --- | --- | --- |
| Vercel 留言板运行 | Pooled，主机名含 -pooler | Vercel Production 的 DATABASE_URL |
| 人工初始化、迁移、备份 | Direct，主机名不含 -pooler | 只在执行迁移的受控终端中临时作为 DATABASE_URL |
| Preview 留言测试 | 独立测试目标的 Pooled | 仅 Vercel Preview 的 DATABASE_URL |

本项目**不会读取 DIRECT_URL 或 DATABASE_URL_UNPOOLED**；只添加这些变量不会改变迁移目标。迁移时要显式把现有 DATABASE_URL 临时指向 Direct 连接，不需要新增代码或在 Vercel保存迁移凭据。[Neon pooled/direct 说明](https://neon.com/docs/connect/connection-pooling)

### 当前 Postgres.js 的 TLS 参数

使用 `sslmode=verify-full` 验证服务器证书及主机名。当前 postgres@3.4.9 源码中，sslmode=require 只要求加密，并关闭证书验证；不要把它当成完整证书校验。

若 Console 通用 URI 中带有 channel_binding=require，为当前 Postgres.js 准备专用 URI 时移除该参数，并把 sslmode 改为 verify-full。当前驱动只实现普通 SCRAM-SHA-256，未知 channel_binding 会进入启动参数，并不意味着实现了 SCRAM-SHA-256-PLUS。不要只删除 channel_binding 却仍保留不验证证书的模式。

保留真实 host、数据库名、角色及 URL编码后的密码，不要使用文档占位串连接。不要设置 ssl:false、rejectUnauthorized:false 或 NODE_TLS_REJECT_UNAUTHORIZED=0 来绕过连接错误。此处是配置要求，本轮没有设置真实 URI 或建立 TLS 连接。[Neon 安全连接说明](https://neon.com/docs/connect/connect-securely)

### 连接池与 Serverless 边界

保留当前池即可进行首次小流量部署验证。池按实例复用，max=5 不代表全站最多5条连接；请求也不一定立即开满5条。Neon pooled端点负责复用后端连接，但不能提供无限连接/查询容量。

现代 Neon PgBouncer 支持协议级 prepared statements，当前普通查询没有发现必须加 prepare:false 的证据，不照搬其他供应商的旧配置。应用也没有使用会话级 SET、LISTEN 或临时表等依赖固定会话的功能。

需要明确：当前未接入 Vercel attachDatabasePool；idle_timeout 定时器在实例挂起时可能暂停，所以不能宣称20秒后一定释放，或保证任意规模无连接累积。Neon 建议高弹性场景采用更小池及生命周期处理。Vercel文档的 attachDatabasePool 示例主要是 pg.Pool，不能直接假定适用于本项目的 Postgres.js Sql 对象。本轮没有云端故障证据，不更换驱动或贸然新增适配层。

首次部署后必须做“空闲后再次请求”和小并发测试，并在 Neon Monitoring 观察 pooler client/server connections。有累积、连接耗尽或首次查询失败，再针对实际问题调整池大小/生命周期；不要自动重试 POST，避免写入成功但响应丢失时产生重复留言。[Neon Serverless 连接管理](https://neon.com/docs/guides/serverless-connection-pooling)、[Vercel 池管理 API](https://vercel.com/docs/functions/functions-api-reference/vercel-functions-package#attachdatabasepool)

## 4. 人工初始化与迁移

先安装锁定依赖并审查 drizzle 下现有 SQL：

```sh
pnpm install --frozen-lockfile
pnpm db:check
```

之后由你核对 Neon 项目、branch、database、role，备份/设置恢复点，再运行迁移。以下 PowerShell 示例从受保护输入临时设置 Direct URL，避免把真实连接串写进命令历史：

```powershell
$previousDatabaseUrl = $env:DATABASE_URL
$directUrl = Read-Host "确认目标后粘贴 Neon Direct URL（不显示）" -AsSecureString
try {
  $env:DATABASE_URL = [System.Net.NetworkCredential]::new("", $directUrl).Password
  pnpm db:migrate
  if ($LASTEXITCODE -ne 0) { throw "迁移失败，请检查脱敏错误及目标配置" }
} finally {
  $env:DATABASE_URL = $previousDatabaseUrl
  Remove-Variable directUrl -ErrorAction SilentlyContinue
}
```

现有迁移创建 public.guestbook_message_status、public.guestbook_messages 和状态/创建时间索引；Drizzle维护自己的迁移记录。完成后在Neon SQL Editor核对数据库身份、表与索引，不要把测试用集群脚本用于生产库。

建议迁移使用所有者/迁移角色，应用使用只满足 SELECT/INSERT 的独立角色；RETURNING 也需要对应 SELECT 权限，enum及schema需USAGE。站长审核使用单独权限更高的连接，遵循 [审核说明](./guestbook-moderation.md)。

**Vercel Install Command、Build Command、postinstall 和每次API请求中都不能加入 db:migrate。** 后续有新迁移时，先审查和人工执行兼容迁移，再发布相应代码；同一环境避免同时运行多个迁移进程。

## 5. 导入 Vercel 与构建设置

在 Vercel Add New → Project 导入准备好的 GitHub 仓库，仅授权该仓库。设置：

| 项目项 | 当前项目设置 |
| --- | --- |
| Framework Preset | Next.js |
| Root Directory | 包含 app、package.json、pnpm-lock.yaml 的目录；若仓库根就是 my-blog，则保持根目录 |
| Node.js | 22.x，与已验证的本地大版本一致；Vercel会更新其patch版本，不能固定为22.12.0 |
| Install Command | `corepack pnpm --version && corepack pnpm install --frozen-lockfile` |
| Build Command | `pnpm build` |
| Output Directory | 保持Next.js预设自动值，不改成out/public |
| Start Command / PORT | Vercel无需设置，不运行一台常驻的pnpm start服务器 |
| Functions | 保留Node.js runtime，确认Fluid Compute启用，并选择接近Neon的地区 |

在 Production 和 Preview 构建环境都添加 **ENABLE_EXPERIMENTAL_COREPACK=1**，使 package.json 中的 pnpm@12.14.0 生效。安装日志应明确显示12.14.0；不能只看到命令成功就认为版本正确。本项目锁文件含pnpm12的多文档信息，不能依赖Vercel旧的锁格式推断，也不能用旧pnpm重生成锁来绕过问题。

[Vercel Corepack配置](https://vercel.com/docs/builds/configure-a-build)、[包管理器选择](https://vercel.com/docs/package-managers)、[Node版本](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

构建机需要能获取现有 next/font/google 字体；Caveat已本地化。发生字体网络错误先查构建日志，不修改站点UI或数据库代码。

## 6. Vercel 环境变量

在 Project Settings → Environment Variables 按环境分别设置，不使用 NEXT_PUBLIC_ 前缀，不把值存进GitHub源码。

| 变量 | Production | Preview |
| --- | --- | --- |
| ENABLE_EXPERIMENTAL_COREPACK | 1 | 1 |
| SITE_URL | 实际唯一公开的HTTPS origin，不带路径/查询；构建和运行一致 | 默认留空。需要完整留言测试时，填明确的稳定Preview域名，使用独立测试库 |
| DATABASE_URL | 生产应用角色的Neon Pooled URL，按前述TLS要求配置 | 不复制生产值；不测试留言时可不设，测试时使用独立目标Pooled URL |

不用额外配置 PORT、PGHOST/PGPASSWORD、Neon HTTP驱动变量或虚构的 DIRECT_URL。本项目不会自动把 VERCEL_URL、VERCEL_PROJECT_PRODUCTION_URL 作为 SITE_URL，也不会在Dashboard值中自动展开你写入的变量占位文本。

SITE_URL参与静态Metadata、canonical、sitemap和robots；变量修改后要重新构建部署，不能只改运行期设置。SITE_URL未配置时页面noindex、无canonical、sitemap为空，这是防止预览误收录的既定行为。

Preview缺少DATABASE_URL时，文章/小镇仍可展示，留言接口会安全返回500，这不代表Neon驱动不兼容。Preview需要留言测试时先迁移专用测试目标。开启Preview的Vercel Authentication等Deployment Protection；不要把公开可访问的Preview连接到生产库。Vercel默认还给Preview添加X-Robots-Tag:noindex，但这不是访问权限控制。[环境划分](https://vercel.com/docs/deployments/environments)、[Preview响应头](https://vercel.com/docs/headers/response-headers)、[Deployment Protection](https://vercel.com/docs/deployment-protection)

## 7. “代理防护”在 Vercel 上具体是什么

无需为了沿用旧部署报告去搭建Nginx。Vercel负责HTTPS入口、平台DDoS防护和Functions资源边界；本项目仍负责输入、Origin与状态隔离。默认DDoS防护不等于已经为留言板配置了按来源配额。[Vercel DDoS防护](https://vercel.com/docs/vercel-firewall/ddos-mitigation)

上线前由你在项目Firewall配置并发布：

- **最低写入防护**：Request Path equals /api/guestbook，Request Method equals POST；Rate Limit、Fixed Window、IP计数，建议起始值5次/60秒；超额动作选Too Many Requests（429）。
- 若套餐配额允许，再单独给GET配置较宽松阈值，例如60次/60秒/IP。上述阈值是当前小博客的起始建议，观察误伤和实际流量后调整，不是平台默认配置。
- 不要只保存在Log模式：需要 Review Changes → Publish；用你自己的少量请求验证429，然后检查Firewall命中记录。API不建议直接使用返回挑战HTML的Challenge动作，现有表单没有接入挑战SDK。
- 核对日期时Hobby只有1条Rate Limiting规则（计入3条custom rules），优先保护POST，不能假定免费套餐同时容纳两条独立读写限流规则。Pro/Enterprise配额、价格以实际控制台为准；规则创建时先看费用提示。计数按地区，不能称为全球严格总配额。

现有内存限制仍是**每实例**POST20/分钟、GET120/分钟的共享上限；新实例/重启会重置，正常访客也共享额度，WAF按来源限流不会让它变成全站严格限额。本轮不开发Redis或验证码。[WAF规则操作与配额](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)

其他边界：

| 项目 | 如何满足/验收 |
| --- | --- |
| 小请求体 | 现有API限制4096字节，Vercel平台默认请求体上限远大于它；不启用大请求体Beta。 |
| 慢请求 | API的5秒读取计时从handler开始，不是整个公网上传连接的硬时限；网络入口由Vercel管理，不能声称代码实现了Nginx式上传超时。 |
| 函数时长 | 在Settings → Functions → Advanced Settings中可收紧Default Max Duration。对当前API可先评估15秒预算，必须做Neon冷启动测试再决定；这是建议，未在云端设置。不要默认300秒就误以为已有短请求预算。 |
| 并发与连接 | 平台会自动扩容，max=5是每实例；配合WAF、Neon连接监控和用量/费用告警，按实际套餐核对可配置的上限，不声称存在已设置的全局并发锁。 |
| Origin/Host | Production必须设SITE_URL为访客实际入口。API比对完整scheme+host+port，拒绝跨站Origin，不信任X-Forwarded-Host；无需在业务代码解析Vercel IP头来做本机限流。 |
| 非浏览器请求 | 不带Origin的脚本仍能提交，Origin检查不是身份认证。用WAF及人工审核覆盖此边界。 |

[Vercel请求体/资源限制](https://vercel.com/docs/functions/limitations)、[时长设置](https://vercel.com/docs/functions/configuring-functions/duration)

## 8. 默认域名与独立域名

先在Vercel项目的Domains看到**实际分配的稳定Production域名**，复制完整HTTPS origin到Production SITE_URL。不要填每次提交都会变化的hash部署URL，也不要猜测项目名称一定等于可用域名。

如果导入时还无法确定域名，可先做一次引导部署，SITE_URL及DATABASE_URL留空，只用来确认平台分配的地址；此时禁止索引、留言不可用，不能当成正式上线验收通过。取得实际域名后，设置Production变量、配置Firewall，再Redeploy做完整验收。

有独立域名后：

1. 在Project Settings → Domains添加实际购买/持有的域名。
2. 按该项目控制台给出的DNS记录配置；不照抄固定IP/CNAME示例。
3. 等待域名及证书有效，选定一个主域名；www/裸域及旧默认入口尽量用平台域名跳转设置统一到主域。
4. 把Production SITE_URL改为这个主域的HTTPS origin，**重新构建部署**，复查canonical、sitemap、robots。
5. 若某别名/旧部署URL仍能直接打开页面，其Origin与SITE_URL不同，POST可能403，这是现有安全策略的预期结果。不要为让所有临时域名都可留言而信任任意Host/转发头。

[Vercel域名操作](https://vercel.com/docs/domains/working-with-domains/add-a-domain)

## 9. 首次上线与后续更新

首次顺序：整理Git索引/提交必要源码 → 创建Neon目标并复制两类连接串 → 人工Direct迁移 → 导入Vercel并核对Corepack/Node → 配置Production变量和Firewall → 部署 → 在最终域名验收。

首次验收清单：

- 首页小镇能运行、主题联动、建筑点击不跳页面；关于我与项目展示正常。
- /blog及真实文章、/essays空状态、隐藏/resources与未知文章404符合既定行为。
- /sitemap.xml只列启用栏目和真实文章，/robots.txt正确，canonical不是localhost或旧部署域名。
- /api/guestbook正常GET；由站长提交一条明确标注的验收留言，确认pending不公开，再按审核文档通过/拒绝并验证；验收后清理自己创建的记录。
- 实际移动端无横向溢出，资源无404、控制台无明显错误。
- Neon从休眠恢复后的查询与小并发正常，连接数没有持续累积；Firewall确实返回429，而非只记日志。

后续：普通分支/PR走Preview，合并Production分支（在Vercel核对具体分支）触发生产构建。新增Markdown及图片必须提交并重建，不会运行时热发布。没有Schema改动就不执行迁移；有迁移时走单独人工批准步骤。回滚Vercel代码不会回滚数据库，不能假定旧代码一定兼容新Schema。[Git集成行为](https://vercel.com/docs/git)

## 10. 失败排查

| 现象 | 优先检查 |
| --- | --- |
| 导入找不到Next.js/找不到package.json | Root Directory是否就是my-blog项目根，而非外层桌面或其他项目 |
| lockfile/不支持多文档/缺依赖 | Corepack变量是否配置在该部署环境，日志是否pnpm12.14.0；是否提交了pnpm-workspace.yaml及正确锁；不要用npm或旧pnpm重建锁 |
| 本地通过、云构建找不到文件 | Linux文件名大小写、Git是否跟踪content/public/新模块、是否误排除目录；云端从Git重新构建，不上传本地.next |
| 字体下载失败 | 构建机到Google Fonts网络、构建日志；不通过关闭TLS校验来修 |
| 留言500 | DATABASE_URL是否在正确Environment、是否Pooled/TLS参数匹配当前驱动、迁移是否在同一branch/database、应用角色权限、Neon是否唤醒；只看脱敏错误，不公开URI |
| channel_binding/未知启动参数 | 按当前Postgres.js专用URI方案改为verify-full并移除不支持的channel_binding，而非关闭TLS |
| POST403 | 浏览器地址Origin与Production SITE_URL是否完全一致；是否使用别名/Preview旧部署；先排除Firewall403，不放开任意Origin |
| POST429 | 区分Vercel Firewall规则命中与应用实例共享限流；检查Retry-After和Firewall日志，不通过重启绕过 |
| UI提示提交结果不确定 | 先在待审核数据里确认再重发，超时不代表事务一定未提交；本版本没有服务端幂等保证 |
| noindex/空sitemap/错误canonical | SITE_URL是否设置在构建环境；是否重新构建；是否打开Preview或过期Production部署（平台也可能加noindex头） |
| 连接过多/空闲后首次请求失败 | 先确认-pooler、地区、Neon Monitoring、实例扩容与池生命周期；这是云端后续诊断点，不能用本地测试证明不存在 |

## 11. 本轮改动与验证边界

本轮仅新增本指南、给通用部署文档增加入口，以及补充.gitignore/.vercelignore的产物/环境文件排除。保留本地历史验收记录，未执行git rm --cached、commit或push。

复用Task08的安全升级、真实本地PostgreSQL和生产浏览器结果。本轮核对源码/官方文档、Git跟踪与忽略规则、导入路径大小写、驱动TLS参数解析及本地构建；没有Vercel项目关联，未进行真正的Vercel build/deploy、Neon连接或云端负载测试。云端环境、套餐权限、DNS、真实证书、休眠恢复及WAF发布状态仍需由你按上述清单验收。


本轮实测：pnpm build、TypeScript和pnpm lint均exit 0（0错误、5个既有警告）；124个源文件中的207条本地导入无大小写/缺失问题；驱动选项检查记录0次网络连接，Markdown与小镇manifest追踪通过。没有把这些结果标记为云端部署或Neon集成测试通过。
