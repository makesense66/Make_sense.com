import Link from "next/link"
import { MailIcon } from "lucide-react"

import { NAV_ITEMS } from "@/lib/navigation"
import { USER } from "@/features/portfolio/data/user"
import { SOCIAL_LINKS } from "@/features/portfolio/data/social-links"
import { GithubIcon } from "@/features/portfolio/components/social-icons"
import { SiteFooterBrand } from "./site-footer-brand"
import styles from "./site-footer.module.css"

export function SiteFooter() {
  const githubHref = SOCIAL_LINKS.find((item) => item.icon === "github")?.href

  return (
    <footer className={styles.footer} aria-labelledby="site-footer-title">
      <div className={styles.frame}>
        <div className={styles.stripes} aria-hidden />
        <div className={styles.titleRow}>
          <h2 id="site-footer-title" className="font-medium">有道狸</h2>
          <p className="font-sans text-muted-foreground">记录技术，也记录生活。</p>
        </div>
        <dl className="grid grid-cols-2 gap-px bg-line font-mono md:grid-cols-4">
          <div className={styles.field}>
            <dt>作者 / Author</dt>
            <dd>{USER.displayName}</dd>
          </div>
          <div className={styles.field}>
            <dt>方向 / Focus</dt>
            <dd>{USER.direction}</dd>
          </div>
          <div className={styles.field + " col-span-2"}>
            <dt>构建 / Built with</dt>
            <dd>Next.js · React · TypeScript · Tailwind CSS</dd>
          </div>
          <div className={styles.field + " col-span-2"}>
            <dt>探索 / Explore</dt>
            <dd>
              <nav aria-label="页脚导航" className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                {NAV_ITEMS.map((item) => (
                  <Link key={item.href} href={item.href} className={styles.link}>{item.title}</Link>
                ))}
              </nav>
            </dd>
          </div>
          <div className={styles.field + " col-span-2"}>
            <dt>联系 / Contact</dt>
            <dd>
              <a href={"mailto:" + USER.email} className={styles.link + " break-all"}>{USER.email}</a>
            </dd>
          </div>
        </dl>
        <div className={styles.spacer} aria-hidden />
        <div className={styles.bottomRow}>
          <p className="mr-auto font-mono text-xs">© 2026 有道狸</p>
          <div className={styles.socialLinks}>
            {githubHref && (
              <a href={githubHref} target="_blank" rel="noopener noreferrer" className={styles.socialLink} aria-label="访问 GitHub 主页">
                <GithubIcon className="size-4" />
                <span>GitHub</span>
              </a>
            )}
            <a href={"mailto:" + USER.email} className={styles.socialLink} aria-label="通过邮件联系我">
              <MailIcon className="size-4" aria-hidden />
              <span>邮箱</span>
            </a>
          </div>
        </div>
      </div>
      <SiteFooterBrand />
      <div className={styles.safeSpace} aria-hidden />
    </footer>
  )
}
