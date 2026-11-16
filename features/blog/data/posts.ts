import type { Post } from "../types/post"

export const POSTS: Post[] = [
  {
    slug: "xss-basics",
    title: "XSS概念和分类",
    // 暂定为整理进博客的日期，可改为实际发布日期。
    date: "2026-10-28",
    summary:
      "理解跨站脚本攻击的基本原理，以及存储型、反射型和 DOM 型 XSS 的常见区别。",
    content: `XSS（Cross-Site Scripting，跨站脚本攻击）是一种代码注入攻击。其核心是不可信的内容被浏览器当作可执行代码处理。

攻击者利用网站对输入或输出处理不当的问题，让恶意脚本在访问者的浏览器中执行，不一定需要修改网站的 HTML、CSS 或 JS 文件。钓鱼是 XSS 可能被利用的场景之一。

## 常见类型

- **存储型**：恶意内容被保存到数据库、评论等位置，其他用户访问相关内容时可能触发。影响范围可能覆盖所有访问这些内容的用户。
- **反射型**：攻击者把恶意内容放入 URL 等请求数据中，服务器未进行适当的安全处理就将它拼入响应页面，导致恶意代码在浏览器中执行。
- **DOM 型**：前端 JavaScript 将不可信数据（如 URL 参数）通过不安全的 DOM 操作插入页面，导致浏览器将其作为可执行代码解析。恶意内容的处理可以完全发生在浏览器端，不需要服务器参与。常见危险入口包括 \`innerHTML\`、\`outerHTML\`、\`document.write()\`，以及 Vue 的 \`v-html\`。

存储型、反射型描述了恶意数据的保存或传递方式，DOM 型侧重浏览器端的处理方式，因此这些分类并不完全互斥。

## 参考资料

- [OWASP：Cross Site Scripting](https://community.owasp.org/attacks/xss/)
- [OWASP：Types of XSS](https://community.owasp.org/Types_of_Cross-Site_Scripting)
- [Vue：v-html](https://vuejs.org/api/built-in-directives#v-html)`,
  },
]

export function getPostBySlug(slug: string) {
  return POSTS.find((post) => post.slug===slug)
}
