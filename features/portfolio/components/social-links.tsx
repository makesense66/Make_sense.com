import { SOCIAL_LINKS } from "@/features/portfolio/data/social-links"
import { GithubIcon,BilibiliIcon } from "./social-icons"

const icons = {
    "github":GithubIcon,
    "bilibili":BilibiliIcon,
}
export function SocialLinks() {
  return (
    <ul className="flex flex-wrap gap-2">
      {SOCIAL_LINKS.map((item)=>{
        const Icon = icons[item.icon];
        return (
        <li key={item.href}>
            <a className="group relative inline-flex size-8 items-center justify-center rounded-lg border border-border text-foreground/80 transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground" aria-label={item.text} href={item.href} target="_blank" rel="noopener noreferrer">
                <span aria-hidden="true" className="pointer-events-none invisible absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 rounded-md bg-foreground px-2 py-1 text-xs leading-none whitespace-nowrap text-background opacity-0 shadow-sm transition-opacity group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100 motion-reduce:transition-none">{item.text}</span>
                <Icon className="size-4.5" />
                </a>        
        </li>
    )})}
    </ul>
  )
}
