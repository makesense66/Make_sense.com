/** Never infer a production domain from request headers. */
export function getSiteUrl(env = process.env) {
  const value = env.SITE_URL?.trim()
  if (!value) return undefined
  try {
    const url = new URL(value)
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
    if ((url.protocol !== "https:" && !(url.protocol === "http:" && local)) ||
        url.username || url.password || url.pathname !== "/" || url.search || url.hash) throw new Error()
    return url
  } catch {
    throw new Error("SITE_URL must be an HTTPS origin without credentials, path, query or fragment (HTTP is allowed only for localhost).")
  }
}
