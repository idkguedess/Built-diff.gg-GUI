// Data Dragon (Riot CDN) helpers for champion/item images.
// We pin a recent patch as default; the DDragon CDN is permissive and
// these assets are publicly hosted by Riot.

export const DDRAGON_VERSION = "14.24.1"
const BASE = `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}`

// DDragon expects a "champion key" like "Jinx", "MissFortune", "Kaisa" (no
// punctuation or spaces). The API returns champion_id with this same shape
// in the documented examples, so we sanitize defensively.
export function championKey(idOrName: string): string {
  return idOrName
    .replace(/['.\s]/g, "")
    .replace(/^./, (c) => c.toUpperCase())
}

export function championSquareUrl(idOrName: string): string {
  return `${BASE}/img/champion/${championKey(idOrName)}.png`
}

export function championLoadingUrl(idOrName: string): string {
  // Older path that still works for loading splashes (centered art).
  return `https://ddragon.leagueoflegends.com/cdn/img/champion/loading/${championKey(idOrName)}_0.jpg`
}

export function championSplashUrl(idOrName: string): string {
  return `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${championKey(idOrName)}_0.jpg`
}

export function itemIconUrl(itemId: string | number): string {
  return `${BASE}/img/item/${itemId}.png`
}
