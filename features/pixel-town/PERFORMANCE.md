# Pixel Town 加载优化

## 范围与测量方法

目标为桌面 my-blog；仅修改小镇模块和资源，不改首页布局、根布局、Next/Tailwind 配置、依赖或已验收动效。

生产数据来自 npm run build / npm run start，本地 Chromium 内嵌浏览器，不进行网络节流，也没有强制清空浏览器缓存。保留所有正常样本及一次控制通道超时期间的异常慢样本。优化后的第一组纹理 URL 是新路径，首次记录含完整图片传输；二次访问记录以缓存校验为主。因此这些是本机诊断数据，不是严格控制冷缓存的远程基准，不能外推为所有设备的保证。

组件布局 effect 记录 mounted，动态 import 前后记录 importStarted/importReady；preloadStarted 至 assetsReady 包含首批请求、解码及纹理注册；createStarted/createReady 是 Scene create 的同步工作；firstFrame 由 Scene 创建之后的 Phaser POST_RENDER 事件记录。导航时间来自 performance.now 的导航起点。挂载与导航两个口径同时提供，避免将整个页面的 React 调度时间归给小镇。

## 生产耗时

单位：毫秒。

| 样本 | 导航到 Canvas 首帧 | 挂载到首帧 | 挂载到开始导入 | Phaser 动态导入 | Game 创建到 preload | 首批素材阶段 | Scene create |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 优化前 1 | 3442.5 | 904.1 | 1.7 | 260.0 | 426.8 | 171.2 | 39.2 |
| 优化前 2 | 3284.5 | 2818.0 | 2276.4 | 42.8 | 316.9 | 147.7 | 32.2 |
| 优化前 3 | 3060.0 | 2794.5 | 2264.5 | 30.8 | 293.8 | 171.9 | 32.2 |
| 优化后 1 | 2968.6 | 387.7 | 0.1 | 26.0 | 233.8 | 99.3 | 26.5 |
| 优化后 2 | 2976.2 | 412.8 | 0.0 | 18.9 | 272.9 | 91.3 | 28.8 |
| 优化后 3 | 2955.8 | 522.2 | 0.0 | 18.4 | 228.8 | 155.0 | 27.5 |
| 优化后异常慢样本 | 13272.9 | 11382.9 | 0.1 | 9358.6 | 1447.4 | 432.3 | 135.2 |

三个正常对比样本：挂载至首帧从 904–2818 ms 降为 388–522 ms；导航至首帧从 3060–3443 ms 降为 2956–2976 ms。优化后样本 3 包含初始化期间立即切换到夜景，首帧保持覆盖至所需夜景纹理可用，最终首帧为夜景，Canvas 数量为 1。

异常样本没有删除：挂载至首帧约 11.38 s，其中 import Promise 等待 9.36 s；当时浏览器操作同时出现超时，已缓存的 Phaser chunk 仍然经历明显执行/调度延迟。原因未进一步定位，不能保证该延迟已消除。该样本静态预览资源约在导航 911 ms 时到达，仍先于实际 Canvas 显示。

正常样本的静态预览资源在导航约 260 ms 时下载完成。资源完成时间不等于经过精确测量的屏幕首次绘制时间。预览由服务端 HTML/CSS 即可显示，不等待 React、主题辅助 hook 或 Phaser；实际 Canvas 首帧渲染后才开始 180ms 淡出，减少动画偏好下立即切换。

原始数据：summary.json、town-before-production*.json、town-after-production*.json。资源记录包含真实 transfer/encoded 大小，可核对缓存复用。首帧资源和后台资源分别记录到 DOM 的 data-load-resources/data-background-resources；各阶段到 data-load-timings。

## 开发环境

开发服务为用户现有的 localhost:3001。优化前采样受原页面 Maximum update depth exceeded 循环及浏览器读取超时干扰，未获得可靠开发基线。优化后一次开发样本挂载至首帧约 385 ms、导航至首帧约 24.4 s，其中含编译/HMR 与页面调度等待，不用于生产性能结论；原始值见 town-after-development.json。既有更新循环仍存在，未扩大范围修复其他业务模块。

## 瓶颈与改动

- 原顺序为主题辅助状态就绪后导入 Phaser，再启动所有图片加载；部分生产样本在挂载后 2.26 s 才开始导入。
- Phaser 现在由布局阶段启动单一缓存 Promise，与主题解析并行；真正的 Game 仍等待主题就绪，异步返回仍有 disposed 守卫。
- 原 CSS 背景和 Phaser 对同一大背景各产生一个资源记录。CSS 已改为独立轻量预览，不再额外请求原大背景。
- 原加载的四张 effects/lights PNG 没有任何 GameObject 使用；实际灯光为既有 Graphics 绘制。停止这些位图预载，不改灯光绘制。
- 当前主题优先，另一主题背景与白天不可见的月亮在首帧后 requestIdleCallback 加载。夜晚首屏保留月亮。
- 另一主题未就绪时保留当前 Canvas，复用一次加载 Promise，以请求序号保护最新主题。两张背景就绪后沿用原 1000ms 渐变、月亮及灯光逻辑，不重新创建 Game，也不重置视差坐标。
- 书店门与人物待机语义上属于交互资源，压缩后共约 41 KB。为保障首次 Hover/点击稳定，仍放在首批；咖啡与代码动画由现有绘制代码执行，无额外位图。

## 首帧资源分类

严格首帧必需：当前背景、街区、道路、人物走路 Sprite Sheet、八个装饰（白天 12 张）；夜晚再加月亮（13 张）。实际首批额外保留待机图和门 Sprite Sheet，因此白天 14 张、夜晚 15 张。静态预览另计 1 张，常规首帧前图片请求分别为 15/16 张。若初始化期间改主题，会提前加载所需的另一主题资源以保证首帧颜色正确。

非首帧必需：另一主题背景；白天的月亮；门与待机图属于低成本交互保护首批；四张未使用灯光图不加载。实际资源清单在 runtime-assets.json，完整引用位置在 image-audit.json。

## 图片优化

原 20 张 PNG 合计 5407543 字节（5.41 MB）；实际运行的 16 张 WebP 共 2945604 字节（2.95 MB，减少 45.5%）。两张预览共 440752 字节；把两张预览都计入优化后图片集合，共 3386356 字节（3.39 MB，减少 37.4%）。一次白天首屏的纹理与预览合计约 2.42 MB。

每张图都测试了明确关闭 palette 的无损 PNG，以及 lossless:true 的 WebP，正式采用体积更小且像素验证通过的 WebP。曾测试的调色板 PNG 被像素校验拒绝，没有进入正式资源。运行纹理没有缩小尺寸，没有改变 Sprite Sheet 帧大小或透明度。对每个 alpha 值及 alpha>0 的 RGB 值逐像素比较，差异为零；完全透明像素的隐藏 RGB 可能由 WebP 编码器规范化，不影响显示。结果见 lossless-verification.json。

全部原始 PNG 仍保留在 public/pixel-town 原路径，原配置另存 scene-before.json；优化图片放在 optimized 子目录。备份占磁盘，不由当前小镇请求。

| 原路径（相对 pixel-town） | 尺寸 | 原字节 | 运行时字节 | 处理 |
| --- | --- | ---: | ---: | --- |
| lianxu-street-trimmed.png | 2153×417 | 1943229 | 917990 | 无损 WebP |
| backgrounds/night.png | 2048×682 | 1018979 | 743586 | 无损 WebP |
| backgrounds/day.png | 2048×682 | 975627 | 715098 | 无损 WebP |
| props/tree.png | 339×431 | 209718 | 95890 | 无损 WebP |
| characters/player-walk.png | 768×224 | 155632 | 114740 | 无损 WebP |
| props/bicycle.png | 349×242 | 154040 | 72772 | 无损 WebP |
| effects/lights/street-lamp.png | 315×321 | 126765 | 0 | 未使用，停止预载 |
| effects/lights/window-wide.png | 383×252 | 95235 | 0 | 未使用，停止预载 |
| effects/lights/light-cone.png | 294×322 | 89630 | 0 | 未使用，停止预载 |
| effects/lights/window-small.png | 348×252 | 88839 | 0 | 未使用，停止预载 |
| props/cat.png | 241×151 | 82811 | 39726 | 无损 WebP |
| props/bench.png | 294×183 | 82563 | 36826 | 无损 WebP |
| ground/road-scene-strip.png | 2048×42 | 75206 | 54368 | 无损 WebP |
| props/flower-pot.png | 185×196 | 74100 | 36460 | 无损 WebP |
| props/signpost.png | 178×341 | 59583 | 26078 | 无损 WebP |
| props/street-lamp.png | 102×430 | 56570 | 25118 | 无损 WebP |
| effects/matched/bookstore-door-interior-v1.png | 160×104 | 47508 | 23752 | 无损 WebP |
| props/mailbox.png | 126×211 | 39884 | 17838 | 无损 WebP |
| characters/player-idle.png | 128×224 | 22755 | 17568 | 无损 WebP |
| effects/moon.png | 92×108 | 8869 | 7794 | 无损 WebP |

预览来源是原 Phaser renderer 导出的真实 1200×360 首帧（保留 preview-day-source.png / preview-night-source.png），采用最近邻缩至 800×240，再做无损 WebP，适配博客最大约 768 CSS px 的展示宽度。只有临时预览缩放，正式运行纹理仍是原尺寸。未使用 AI 绘图。

## 功能与异常验收

- TypeScript、全站 Lint、生产构建通过。小镇模块零 Lint 警告；全站四条原有警告保留。
- 19 个正式资源/预览/配置请求全部 200，见 http-check.json。
- 五个 motion/interaction/environment/zones/types 模块字节不变；三栋建筑动画实现与优化前去除空白后完全一致。角色大小、6 帧/9fps、46px/s、热区、0.2 视差及动画节奏均保留。
- 实际复测书店开门、咖啡杯、工作室代码窗口；快速重复点击不产生缺失纹理或额外 Canvas，建筑不导航。
- 初始化期间切换主题、随后连续切换三次均以最终主题为准；同一次挂载 Game 编号不变。月亮、灯光和昼夜偏移正常。
- 移动 390px 视口：document.scrollWidth=380，预览与 Canvas 的实际矩形完全一致（720×216，居中裁切），无横向溢出。
- 实际路由离开 Canvas=0，返回后为 1；保留 disposed 守卫，清理 idle callback、观察器、监听器和 Game。未使用多个游戏实例来预热。
- 通过独立本地代理让门纹理返回 404，不修改真实文件：静态预览仍显示，错误只在小镇内提示，博客标题和导航正常；成功进入技术笔记页，Canvas=0。见 town-failure-state.json 和 town-failure-preview.jpg。

## 文件修改

修改：features/pixel-town/pixel-town.tsx、pixel-town-assets.ts、pixel-town-section.tsx、pixel-town.module.css、use-town-theme.ts，以及 public/pixel-town/scene.json。

新增：features/pixel-town/load-town-resources.ts；public/pixel-town/optimized 下 16 张无损 WebP；preview-day.webp / preview-night.webp；本报告、原文件备份与测量证据。没有新增第三方依赖。

## 剩余限制

页面整体 React hydration/主线程调度仍占据导航时间的大部分，Phaser 自身还有脚本解析与 GPU 初始化成本。异常慢样本说明本机忙碌时仍可能等待较久，静态预览负责保持首屏画面；未扩展改动博客其他模块。开发模式既有更新循环会影响测量稳定性。公共图片使用缓存校验，未更改全站缓存配置。未进行远程网络节流、实体手机或 OS reduced-motion 实机测试；不能把本地数字当作线上 SLA。
