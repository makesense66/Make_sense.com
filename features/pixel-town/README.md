# Pixel Town 迁移到 my-blog

源项目：C:/Users/ASUS/Desktop/pixel-blog。目标：C:/Users/ASUS/Desktop/my-blog。

## 接入位置与原文件修改

在 app/page.tsx 中原 YodaliMarkIsometric 所在的 figure 内替换为 PixelTownSection，并移除 a little rain / take a break 的手写注释。保留 Fig 1、头像、姓名、个人介绍、导航、日历和其他首页模块。Grid 第二列改为 minmax(0,1fr)，防止 Canvas 撑宽父容器。

本次只改动三个原博客文件：app/page.tsx、package.json、package-lock.json。博客已有大量未提交改动均保留。app/layout.tsx、app/globals.css、next.config.ts、AGENTS.md 和旧大字雨景组件及样式经过哈希比对确认未改动。旧组件文件仍保留，首页不再引用它。

## 技术栈和兼容性

my-blog：Next.js 16.4.2 App Router，React 19.3，TypeScript 5 strict，Tailwind v4，npm，next-themes 0.4.6。pixel-blog：Next.js 16.4.6，相同 React，Phaser 3.90.0。场景没有需要迁移的原路由或环境变量。原项目主题 Provider 和全局 reset 不迁移；原 @/lib 别名改为模块内相对路径。

仅新增 phaser 3.90.0，npm 自动加入 eventemitter3。锁文件相对于本次开始时的快照仅改变根依赖项和这两个包，没有升级其他依赖。

## 文件清单

以下文件在 features/pixel-town 中：

- pixel-town.tsx
- pixel-town-section.tsx
- use-town-theme.ts
- pixel-town.module.css
- town-types.ts
- pixel-town-assets.ts
- interactive-zones.ts
- town-motion.ts
- town-interaction.ts
- town-environment.ts
- migrated-assets.json

pixel-town.tsx 复用原 components/pixel-town/PixelTown.tsx 中的完整 TownScene。town-types.ts 来自原 lib/pixel-town.ts；其余逻辑文件迁自原 lib。桥接、服务端边界和 CSS Module 是集成适配。没有重新绘制或重写小镇。

以下资源在 public 下（21 个，逐字节与源项目一致）：

- /pixel-town/backgrounds/day.png
- /pixel-town/ground/road-scene-strip.png
- /pixel-town/lianxu-street-trimmed.png
- /pixel-town/props/tree.png
- /pixel-town/props/street-lamp.png
- /pixel-town/props/bench.png
- /pixel-town/props/flower-pot.png
- /pixel-town/props/bicycle.png
- /pixel-town/props/mailbox.png
- /pixel-town/props/signpost.png
- /pixel-town/props/cat.png
- /pixel-town/backgrounds/night.png
- /pixel-town/characters/player-walk.png
- /pixel-town/characters/player-idle.png
- /pixel-town/effects/matched/bookstore-door-interior-v1.png
- /pixel-town/effects/moon.png
- /pixel-town/effects/lights/street-lamp.png
- /pixel-town/effects/lights/light-cone.png
- /pixel-town/effects/lights/window-small.png
- /pixel-town/effects/lights/window-wide.png
- /pixel-town/scene.json

原场景实际加载的是由 lianxu-street.png 裁切的 lianxu-street-trimmed.png，保留已验收裁切和坐标。未迁移旧独立建筑、示例、构建缓存、原 node_modules 或素材生成脚本。

## 主题、生命周期与响应式

博客现有 next-themes.resolvedTheme 是唯一主题源，系统主题由博客解析。use-town-theme 同时订阅 prefers-reduced-motion。最新值保存在 ref 中，Scene create 时直接读取；切换时调用现有环境接口，不重新创建 Game。

Phaser 在客户端 effect 内动态导入，异步导入有 disposed 守卫。Canvas boot 完成后才绑定尺寸监听，热区位置按真实 Canvas 对齐。卸载清理 ResizeObserver、可见性和尺寸事件、交互 Tween 与主题接口，再销毁 Game；隐藏状态也完成销毁帧。页面隐藏时暂停渲染循环。减少动画时停止自动街道移动和人物行走、立即切换主题；主动点击的建筑动画保留原节奏。

桌面跟随父容器 FIT；600px 以下使用 216px 高视窗和 720px 内部画面居中裁切。逻辑尺寸仍为 1200×360，人物 0.41 比例、6 帧/9fps、46 逻辑像素/秒、0.2 视差、原热区与 1800ms 建筑动画不变。可见热区范围只在尺寸改变时计算，避免每帧读取布局。CSS 全部局限于模块；触摸设置 pan-y，保留博客纵向滚动。建筑是按钮，不调用页面导航。

## 验证结果

- npx --no-install tsc --noEmit：通过。
- npm run lint：通过（0 错误）；4 条已有警告：头像 img，以及 playground 的三个未使用变量。小镇模块无警告。
- npm run build：通过，保留博客原 Cache Components 和 Partial Prefetching 配置。
- 21 个资源/配置请求均为 HTTP 200，复制文件字节一致。详见 artifacts/pixel-town/assets.json。
- 实际测试生产页面：人物帧变化、街道滚动及超过三个街区循环、三栋建筑动效、点击不跳转、Hover 暂停/恢复、主题渐变、月亮和灯光。
- 切换主题，gameInstance 保持 1；离开首页 Canvas=0，返回首页 Canvas=1，深色主题正确初始化为 mix=1。博客的路由保留机制允许重新挂载时编号递增，数量仍为一个。
- 390×844 移动视口：内部画面 720×216，document.scrollWidth=380 小于视口 390，无页面横向溢出。旧 mark 的 DOM 不存在，390px 下建筑点击触发动效且 URL 保持首页。
- my-blog 没有现成测试脚本，本次使用类型、Lint、生产构建及浏览器验收。

桌面与移动截图、构建与 Lint 日志、尺寸和原页面错误对照记录位于 artifacts/pixel-town。

## 已有问题与验证限制

开发模式会出现 Maximum update depth exceeded 提示。已恢复修改前的原大字雨景首页作对照（无 Canvas），将日历滚入视口后仍复现相同提示；准确时间及错误保存在 artifacts/pixel-town/baseline-errors.json。未扩展修改原日历或其他业务组件。生产模式验收未收到控制台错误。

实体触摸设备、操作系统 reduced-motion 设置以及主动断网/资源故障注入尚未实测。资源失败有模块内状态提示，配置读取异常返回局部占位；不阻断博客其他模块。未进行发布部署。


## 加载优化更新

最新的资源路径、加载策略与测量结果见 [加载性能报告](./PERFORMANCE.md)。原始 PNG 保留作备份，当前运行使用无损 WebP。
