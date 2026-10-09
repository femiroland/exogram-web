// Accepts a JSON array (like other VITE_* list variables) or a comma-separated list.
const parseList = (raw?: string): string[] => {
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed.filter((item): item is string => typeof item === 'string' && !!item.trim())
  } catch {
    // Not JSON — fall back to comma-separated values
  }
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

export const parseUrl = (raw: unknown): URL | null => {
  if (typeof raw !== 'string' || !raw.trim()) return null
  try {
    return new URL(raw)
  } catch {
    return null
  }
}

const getWebOrigin = (raw?: string): string | null => {
  const url = parseUrl(raw)
  if (!url || (url.protocol !== 'https:' && url.protocol !== 'http:')) return null
  return url.origin
}

export const getTrustedWebOrigins = (): string[] => {
  const origins = [
    location.origin,
    getWebOrigin(import.meta.env.VITE_TEMP_NUMBER_FRONTEND_BASE_APP_URL),
    getWebOrigin(import.meta.env.VITE_TEMP_NUMBER_FRONTEND_VERIFICATION_REDIRECT_URL),
    ...parseList(import.meta.env.VITE_TRUSTED_REDIRECT_ORIGINS).map(getWebOrigin)
  ]
  return [...new Set(origins.filter((origin): origin is string => !!origin))]
}

/**
 * Returns the parsed URL only when it points to one of our own web origins.
 * Used for every redirect that may carry credentials (oobCode, tokens).
 */
export const getTrustedWebUrl = (raw: unknown): URL | null => {
  const url = parseUrl(raw)
  if (!url) return null
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  if (url.username || url.password) return null
  return getTrustedWebOrigins().includes(url.origin) ? url : null
}

/**
 * Checks the route path of a parsed URL, supporting both history (`/app/auth/new-password`)
 * and hash (`/#/auth/new-password`) routing.
 */
export const isUrlRoutePath = (url: URL, routePath: string): boolean => {
  const hashPath = url.hash.startsWith('#/') ? url.hash.slice(1).split('?')[0] : ''
  return [url.pathname, hashPath].some((path) => path.replace(/\/+$/, '').endsWith(routePath))
}

/**
 * Mobile apps receive a Firebase custom token on the return URL, so only explicitly
 * configured return URLs (custom scheme or universal link prefixes) are allowed.
 */
export const isAllowedMobileReturnUrl = (raw: unknown): raw is string => {
  const url = parseUrl(raw)
  if (!url || url.username || url.password) return false

  return parseList(import.meta.env.VITE_MOBILE_AUTH_RETURN_URLS).some((allowedRaw) => {
    const allowed = parseUrl(allowedRaw)
    if (!allowed) return false
    if (url.protocol !== allowed.protocol || url.host !== allowed.host) return false
    const basePath = allowed.pathname.replace(/\/+$/, '')
    return !basePath || url.pathname === basePath || url.pathname.startsWith(`${basePath}/`)
  })
}
