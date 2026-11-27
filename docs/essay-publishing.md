# 随笔发布方式

随笔与技术笔记互相独立：文章存放在 `content/essays/*.md`，文件名作为slug，详情为 `/essays/文件名`。目录内的隐藏文件与非.md文件不发布。当前原有三篇均为显式测试数据，已移除；没有真实随笔可迁移，正式列表为空，等待作者补充。未编造生活经历。

## 新增与发布

1. 复制 `docs/templates/essay.md` 到 `content/essays/your-essay.md`。
2. 填写 title、date、summary，正文写真实内容。date是带引号的有效YYYY-MM-DD；建议文件名采用小写英文和短横线，也支持中文、数字、下划线。不要包含空格、点号或目录分隔符，不在Front Matter另设slug。
3. coverImage可省略，也可空字符串。填封面时使用 `/images/essays/your-essay/cover.jpg`。本地文件对应 `public/images/essays/your-essay/cover.jpg`。封面必须使用此目录下的站内路径，不接受协议相对、外站或javascript地址；禁止跳出目录。路径合法但文件损坏/不存在时保留已有纯色封面回退。
4. 正文图片同样放在public/images/essays下，通过 `![说明](/images/essays/your-essay/photo.jpg)` 引用。不使用Windows磁盘路径或URL里的public前缀。正文图片使用普通Markdown渲染，缺图不会破坏文章文字；封面与正文图片的加载行为不同。
5. `pnpm dev` 预览；内容未更新时重启开发服务并刷新。运行类型、相关Lint和 `pnpm build` 后提交文章和图片，重新构建部署。

默认日期倒序，页面仍支持正序切换；相同日期先按slug固定顺序读取，不新增分类/搜索。单篇无封面时仍显示原拍立得与照片墙。空目录显示既有友好提示且排序控件禁用。不存在slug沿用Next原生notFound/noindex及流式HTTP状态规则，不新增路由拦截；__empty__只用于Cache Components空集合校验，不是文章。

Markdown复用既有安全渲染，支持标题、列表、代码、引用、图片、表格及公式；不执行原始HTML/JSX。元数据缺失或类型/日期非法会明确报错，修正后才能构建。合法元数据但正文为空时显示“这篇随笔暂无正文”。

模板位于docs而不是content，不会被发布。旧三篇测试随笔的封面复用像素小镇共享图片，无随笔独占测试封面可删除；照片墙纹理/绳结/相框是正式UI素材，均保留。未明确为测试专用的参考图片也未擅自删除。

生产需要重新构建，不提供在线编辑或内容热发布。若未来启用standalone/自定义部署裁剪，需确认content/essays一同打包。未新增CMS、数据库或依赖，技术笔记读取与渲染的默认行为保持原样。
