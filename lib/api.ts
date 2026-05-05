// API client for the LoL build recommender backend.
// Set NEXT_PUBLIC_API_URL to override the default base URL.

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://127.0.0.1:8000"

export type Champion = {
  champion_id: string
  name: string
  archetype: number
  damage_profile: number
}

export type Item = {
  item_id: string
  name: string
  subclass: number
  priority: number
  gold: number
}

export type ChampionsResponse = {
  count: number
  champions: Champion[]
}

export type ItemsResponse = {
  count: number
  items: Item[]
}

export type RecommendRequest = {
  champion: string
  allies: string[]
  enemies: string[]
}

export type CoreItem = {
  name: string
  item_id: string
  subclass: number
  item_type: number
  gold: number
  priority: number
  score: number
  breakdown?: Record<string, number>
  effects?: number[]
}

export type RecommendResponse = {
  champion: {
    name: string
    archetype: number
    damage_profile: number
    stat_weights: Record<string, number>
    mana_need: number
    roles: string[]
  }
  enemy_analysis: {
    dominant: string
    damage_counts: { physical: number; magic: number; hybrid: number }
    threats: string[]
  }
  core_items: CoreItem[]
  situational_items: CoreItem[]
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = ""
    try {
      const data = await res.json()
      detail = typeof data === "string" ? data : data?.detail || JSON.stringify(data)
    } catch {
      detail = await res.text().catch(() => "")
    }
    throw new Error(
      `API ${res.status} ${res.statusText}${detail ? ` — ${detail}` : ""}`,
    )
  }
  return res.json() as Promise<T>
}

export const fetcher = async <T>(path: string): Promise<T> => {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  })
  return handle<T>(res)
}

export async function postRecommend(
  body: RecommendRequest,
): Promise<RecommendResponse> {
  const res = await fetch(`${API_BASE_URL}/recommend`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
  })
  return handle<RecommendResponse>(res)
}

// --- Helpful enums / labels ---------------------------------------------

export const DAMAGE_PROFILE_LABEL: Record<number, string> = {
  0: "AD",
  1: "AP",
  2: "Híbrido",
  3: "Tanque",
}

export const PRIORITY_LABEL: Record<number, string> = {
  1: "Early",
  2: "Mid",
  3: "Late",
}

// Mapa de archetype basado en la taxonomía oficial de clases/subclases de Riot.
// Si en MongoDB tenéis una enum distinta podéis ajustar los valores aquí.
// Nota: los campeones que mostraban "arch 21" lo hacían porque sólo
// teníamos las clases "principales" (10, 20, 30, ...). Ahora se cubren
// también las subclases (Burst, Battle, Artillery, Skirmisher, ...).
export const ARCHETYPE_LABEL: Record<number, string> = {
  // Mages
  10: "Mage",
  11: "Burst Mage",
  12: "Battle Mage",
  13: "Artillery Mage",
  // Assassins
  20: "Assassin",
  21: "Skirmisher",
  // Marksmen
  30: "Marksman",
  // Fighters
  40: "Fighter",
  41: "Juggernaut",
  42: "Diver",
  // Tanks
  50: "Tank",
  51: "Vanguard",
  52: "Warden",
  // Supports / Controllers
  60: "Support",
  61: "Enchanter",
  62: "Catcher",
  // Specialists
  70: "Specialist",
}

// Etiquetas opcionales para la subclase de los items. Si en vuestra
// enum hay más, podéis añadirlas aquí.
export const SUBCLASS_LABEL: Record<number, string> = {
  111: "AD Crit",
  112: "AD Bruiser",
  113: "AD Hybrid",
  121: "AP Burst",
  122: "AP Sustain",
  123: "AP Utility",
  131: "Tank HP",
  132: "Tank Armor",
  133: "Tank MR",
  141: "Support",
  142: "Enchanter",
  151: "Boots",
  161: "Lethality",
  171: "On-Hit",
}
