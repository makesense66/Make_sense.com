import type { ReactNode } from "react"
import Link from "next/link"

type SectionPageProps = {
  title: string
  description: string
  children: ReactNode
  titleClassName?: string
}

export function SectionPage({ title, description, children, titleClassName }: SectionPageProps) {
  return (
    <main className="w-full px-2">
      <div className="mx-auto min-h-screen w-full border-x border-border md:max-w-3xl">
        <nav className="border-b border-line p-4" aria-label="页面导航">
          <Link href="/" className="rounded text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30">
            ← 返回首页
          </Link>
        </nav>
        <header className="space-y-2 border-b border-line p-4 sm:p-6">
          <h1 className={`font-heading text-3xl leading-9 font-medium tracking-tight ${titleClassName ?? ""}`}>{title}</h1>
          <p className="text-base leading-7 text-muted-foreground">{description}</p>
        </header>
        {children}
      </div>
    </main>
  )
}
