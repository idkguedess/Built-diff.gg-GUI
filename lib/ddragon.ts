// Data Dragon (Riot CDN) helpers for champion/item images and data.

export const DDRAGON_VERSION = "14.24.1"
const BASE = `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}`

// DDragon expects a "champion key" like "Jinx", "MissFortune", "Kaisa" (no
// punctuation or spaces).
export function championKey(idOrName: string): string {
  return idOrName
    .replace(/['.\s]/g, "")
    .replace(/^./, (c) => c.toUpperCase())
}

// --- Image URLs ----------------------------------------------------------

export function championSquareUrl(idOrName: string): string {
  return `${BASE}/img/champion/${championKey(idOrName)}.png`
}

export function championLoadingUrl(idOrName: string): string {
  return `https://ddragon.leagueoflegends.com/cdn/img/champion/loading/${championKey(idOrName)}_0.jpg`
}

export function championSplashUrl(idOrName: string): string {
  return `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${championKey(idOrName)}_0.jpg`
}

export function itemIconUrl(itemId: string | number): string {
  return `${BASE}/img/item/${itemId}.png`
}

export function passiveIconUrl(filename: string): string {
  return `${BASE}/img/passive/${filename}`
}

export function spellIconUrl(filename: string): string {
  return `${BASE}/img/spell/${filename}`
}

// --- Data shapes ---------------------------------------------------------

export type DDragonChampionStats = {
  hp: number
  hpperlevel: number
  mp: number
  mpperlevel: number
  movespeed: number
  armor: number
  armorperlevel: number
  spellblock: number
  spellblockperlevel: number
  attackrange: number
  hpregen: number
  hpregenperlevel: number
  mpregen: number
  mpregenperlevel: number
  crit: number
  critperlevel: number
  attackdamage: number
  attackdamageperlevel: number
  attackspeedperlevel: number
  attackspeed: number
}

export type DDragonChampionDetail = {
  id: string
  key: string
  name: string
  title: string
  lore: string
  blurb: string
  tags: string[]
  partype: string
  info: { attack: number; defense: number; magic: number; difficulty: number }
  stats: DDragonChampionStats
  spells: Array<{
    id: string
    name: string
    description: string
    image: { full: string }
    cooldownBurn: string
    costBurn: string
    rangeBurn: string
  }>
  passive: { name: string; description: string; image: { full: string } }
}

export type DDragonItem = {
  name: string
  description: string
  plaintext: string
  gold: { base: number; total: number; sell: number; purchasable: boolean }
  tags: string[]
  stats: Record<string, number>
  image: { full: string }
  from?: string[]
  into?: string[]
  depth?: number
}

// --- Fetchers ------------------------------------------------------------

// Fetch full champion detail by key (e.g. "Jinx").
export async function fetchChampionDetail(
  idOrName: string,
): Promise<DDragonChampionDetail | null> {
  const key = championKey(idOrName)
  const url = `${BASE}/data/en_US/champion/${key}.json`
  try {
    const res = await fetch(url)
    if (!res.ok) return null
    const json = (await res.json()) as { data: Record<string, DDragonChampionDetail> }
    return json.data?.[key] ?? null
  } catch {
    return null
  }
}

// Fetch the full item dictionary (cached by SWR upstream).
export async function fetchItemsDictionary(): Promise<Record<string, DDragonItem>> {
  const res = await fetch(`${BASE}/data/en_US/item.json`)
  if (!res.ok) return {}
  const json = (await res.json()) as { data: Record<string, DDragonItem> }
  return json.data ?? {}
}

// Strip DDragon HTML-ish tags into readable text.
export function cleanDescription(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?[^>]+>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}
