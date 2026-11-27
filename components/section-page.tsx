import type { ReactNode } from "react"
import Link from "next/link"

type SectionPageProps = {
  title: string
  description: string
  children: ReactNode
  titleClassName?: string
  headline?: string
}

export function SectionPage({ title, description, children, titleClassName, headline }: SectionPageProps) {
  return (
    <main className={headline ? "w-full overflow-x-clip px-2" : "w-full px-2"}>
      <div className="mx-auto min-h-screen w-full border-x border-border md:max-w-3xl">
        {!headline && <nav className="border-b border-line p-4" aria-label="页面导航">
          <Link href="/" className="rounded text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30">
            ← 返回首页
          </Link>
        </nav>}
        <header className={`space-y-2 p-4 sm:p-6 ${headline ? "screen-line-bottom isolate after:z-1" : "border-b border-line"}`}>
          {headline && <p className="font-mono text-sm text-muted-foreground">{title}</p>}
          <h1 className={headline
            ? "font-heading text-3xl leading-tight font-medium tracking-tight text-balance sm:text-4xl"
            : `font-heading text-3xl leading-9 font-medium tracking-tight ${titleClassName ?? ""}`}
          >{headline ?? title}</h1>
          {!headline && <p className="text-base leading-7 text-muted-foreground">{description}</p>}
        </header>
        {children}
      </div>
    </main>
  )
}
