# 技术笔记发布方式

文章在 `content/blog/*.md`，每篇一个文件，文件名（不含.md）就是slug。建议使用唯一的小写英文与短横线，如 `react-state.md`，网址为 `/blog/react-state`；也支持中文、数字、下划线。不要使用点号、空格或路径分隔符；隐藏文件与非.md文件不发布。模板保存在 `docs/templates/blog-note.md`，不属于文章目录，不会出现在列表。

## 发布步骤

1. 复制模板到 `content/blog/你的文件名.md`。
2. 填写真实内容和Front Matter：title/summary是非空字符串，date必须是有效的YYYY-MM-DD（建议加引号），tags为字符串数组（可省略，默认为[]）。不要填写slug，始终以文件名为准。日期是实际发表日期，本轮保留XSS文章原日期，未替作者猜测改写。
3. 正文使用Markdown。支持多级标题、列表、引用、表格、图片、行内代码、代码块和数学公式；正文建议从##开始，避免与页面文章标题重复。行内公式用 `$...$`，独立公式用两行 `$$` 包围。代码块可以标注语言；当前仅基础代码排版，没有额外引入语法高亮器。
4. 本地 `pnpm dev` 预览。文件读取在服务端完成；新增或修改Markdown后如果开发缓存未更新，重启dev服务再刷新。首页摘要和导航兼容导出也会在重启或构建后刷新。
5. 执行 `pnpm exec tsc --noEmit`、`pnpm exec eslint features/blog app/blog tests/blog-markdown.test.mjs`、`pnpm build`。提交Markdown与本地图片到Git，重新构建部署；生产环境不提供在线写入。

所有文章默认按date倒序；同日按slug排序保证稳定。列表、详情、文章Metadata和generateStaticParams读取同一内容目录。生产发布必须重新构建，新增文件不会自动修改已部署的静态产物。部署构建与运行产物需包含content/blog（标准Next项目部署；若以后改standalone导出，应单独确认文件追踪打包）。

## 本地图片

将图片放在 `public/images/blog/你的slug/`，例如 `public/images/blog/react-state/state-flow.png`。正文写：

```markdown
![状态流转图](/images/blog/react-state/state-flow.png)
```

URL从 `/images` 开始，不写public，不使用Windows磁盘路径。支持https外部图片，但发布前自行确认可访问性与引用许可。图片响应式缩放；表格、代码块、较宽公式在内容区内滚动。

## 异常与安全

- 缺失目录或没有文章：列表保持既有空状态。
- 有合法元数据但正文为空：详情显示“这篇笔记暂无正文”。
- 不存在的slug：使用Next的notFound并加noindex；当前Cache Components下流式响应可能是HTTP200，这是已确认保留的框架行为，不新增全局拦截；空目录时__empty__只供Cache Components构建验证，也会进入404，不生成占位文章。
- 元数据缺失、非法日期/类型、非法文件名：明确抛出包含文件名的错误，修正后才能发布，不悄悄丢弃真实文章。
- 原始HTML被忽略，不执行脚本或MDX/JSX。链接沿用react-markdown安全URL处理，KaTeX关闭trust，不允许公式执行受信任HTML/危险链接。Front Matter使用YAML解析而不是eval。

目前仅有保留的XSS真实笔记；没有添加虚构学习经历或示例文章。模板与验收临时夹具不作为正式文章发布。
