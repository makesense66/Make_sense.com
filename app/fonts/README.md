# Caveat 本地字体

来源：https://github.com/google/fonts/tree/main/ofl/caveat （Caveat[wght].ttf，Version 2.000）。许可证见 OFL.txt。

原字体 SHA-256：0bdb6b660482d31531b3945849fba5916b3ef8695da7024a9e6b9ee3c4157988。
使用已有 FontTools 和 Node Brotli 转为 WOFF2；保留全部753个字符映射、字距及可变字重。页面仍声明400–500，与原配置相同。完整字符集文件173712字节；禁用全站预加载，仅在实际使用时请求，保留font-display:swap。

用于绕过当前 Turbopack 对 Google Fonts 带查询参数字体URL的解析错误；不修改 node_modules、不依赖构建缓存，不改变 --font-caveat 变量。其他 Google 字体仍沿用现有加载方式。
