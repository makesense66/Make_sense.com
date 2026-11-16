type PostSearchInputProps = {
  query: string
  onQueryChange: (value: string) => void
}

export function PostSearchInput({ query, onQueryChange }: PostSearchInputProps) {
  return (
    <div className="relative">
      <label htmlFor="post-search" className="sr-only">搜索文章</label>
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5" />
      </svg>
      <input
        id="post-search"
        type="search"
        placeholder="搜索标题或摘要…"
        autoComplete="off"
        spellCheck={false}
        aria-controls="post-results"
        value={query}
        onChange={(e) => {
          onQueryChange(e.target.value)
        }}
        className="w-full rounded-lg border border-input bg-background py-2 pr-3 pl-9 text-sm text-foreground transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
      />
    </div>
  )
}
