/** Builds an absolute ws(s):// URL for a Channels route, going through the
 * same origin so Vite's dev proxy (or the production reverse proxy) handles
 * routing to the backend — see vite.config.js's `/ws` proxy entry. */
export function buildSocketUrl(path, accessToken) {
  const base = import.meta.env.VITE_WS_BASE_URL || `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}`
  const url = new URL(path, base)
  if (accessToken) url.searchParams.set('token', accessToken)
  return url.toString()
}
