import type { Resource } from "../types/resource"

// 页面功能示例，不代表站长使用经历或真实推荐；正式内容由站长后续替换。
export const RESOURCES: Resource[] = [
  {
    id: "example-vscode",
    name: "Visual Studio Code",
    description: "代码编辑器的官方介绍与下载入口。",
    url: "https://code.visualstudio.com/",
    category: "开发工具",
    icon: "https://code.visualstudio.com/favicon.ico",
    isExample: true,
  },
  {
    id: "example-chatgpt",
    name: "ChatGPT",
    description: "OpenAI 的对话式 AI 工具入口。",
    url: "https://chatgpt.com/",
    category: "AI 工具",
    isExample: true,
  },
  {
    id: "example-mdn",
    name: "MDN Web Docs",
    description: "Web 技术文档、参考资料与示例入口。",
    recommendation: "此处演示后续填写的推荐理由；这是示例占位，不是站长的真实评价。",
    url: "https://developer.mozilla.org/zh-CN/",
    category: "学习资源",
    isExample: true,
  },
]
