import type { TechCategory } from "../types/tech-stack"

export const STACK: TechCategory[] = [
  {
    "key": 1,
    "title": "Language",
    "content": [
      {
        "name": "JavaScript",
        "href": "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
        "icon": "javascript"
      },
      {
        "name": "TypeScript",
        "href": "https://www.typescriptlang.org/",
        "icon": "typescript"
      },
      {
        "name": "Python",
        "href": "https://www.python.org/",
        "icon": "python"
      }
    ]
  },
  {
    "key": 2,
    "title": "Frontend",
    "content": [
      {
        "name": "Vue",
        "href": "https://vuejs.org/",
        "icon": "vue"
      },
      {
        "name": "React",
        "href": "https://react.dev/",
        "icon": "react"
      },
      {
        "name": "Next.js",
        "href": "https://nextjs.org/",
        "icon": "nextjs"
      },
      {
        "name": "Tailwind CSS",
        "href": "https://tailwindcss.com/",
        "icon": "tailwindcss"
      },
      {
        "name": "Motion",
        "href": "https://motion.dev/",
        "icon": "motion"
      }
    ]
  },
  {
    "key": 3,
    "title": "Backend & Database",
    "content": [
      {
        "name": "Node.js",
        "href": "https://nodejs.org/",
        "icon": "nodejs"
      },
      {
        "name": "MySQL",
        "href": "https://www.mysql.com/",
        "icon": "mysql"
      }
    ]
  }
]
