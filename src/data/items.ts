import type { Category, Rarity } from '../lib/types'

export const CATEGORIES: Category[] = [
  'Vintage Electronics',
  'Jewelry & Watches',
  'Sneakers & Streetwear',
  'Toys & Comics',
  'Antiques & Furniture',
  'Sports Memorabilia',
]

const BASE_NAMES: Record<Category, string[]> = {
  'Vintage Electronics': ['Boombox', 'Walkman', 'Rotary Phone', 'CRT TV', 'Handheld Game', 'Camcorder', 'Turntable', 'Instant Camera', 'Pager', 'Cassette Deck'],
  'Jewelry & Watches': ['Gold Chain', 'Silver Ring', 'Pocket Watch', 'Stud Earrings', 'Pearl Necklace', 'Cufflinks', 'Charm Bracelet', 'Signet Ring', 'Wristwatch', 'Brooch'],
  'Sneakers & Streetwear': ['Sneakers', 'Varsity Jacket', 'Snapback Cap', 'Graphic Tee', 'Hoodie', 'Bomber Jacket', 'Track Pants', 'Bucket Hat', 'Windbreaker', 'Denim Jacket'],
  'Toys & Comics': ['Action Figure', 'Comic Book', 'Trading Card Box', 'Board Game', 'Die-Cast Car', 'Plush Toy', 'Model Kit', 'Lunchbox', 'Yo-Yo', 'Puzzle'],
  'Antiques & Furniture': ['Oak Chair', 'Rolltop Desk', 'Mantel Clock', 'Oil Painting', 'Porcelain Vase', 'Brass Lamp', 'Steamer Trunk', 'Mirror Frame', 'Rocking Chair', 'Silverware Set'],
  'Sports Memorabilia': ['Signed Baseball', 'Team Jersey', 'Rookie Card', 'Ticket Stub', 'Bobblehead', 'Team Pennant', 'Boxing Gloves', 'Game Helmet', 'Trophy', 'Game Program'],
}

const CATEGORY_ICON: Record<Category, string> = {
  'Vintage Electronics': '📻',
  'Jewelry & Watches': '💍',
  'Sneakers & Streetwear': '👟',
  'Toys & Comics': '🎲',
  'Antiques & Furniture': '🪑',
  'Sports Memorabilia': '🏆',
}

export function categoryIcon(c: Category) {
  return CATEGORY_ICON[c]
}

const RARITY_PREFIX: Partial<Record<Rarity, string[]>> = {
  Junk: ['Busted', 'Cracked', 'Stained', 'Missing-Parts', 'Faded', 'Water-Damaged'],
  Common: ['Used', 'Decent-Condition', 'Everyday', 'Standard'],
  Uncommon: ['Clean', 'Well-Kept', 'Nice', 'Collector-Grade'],
  Rare: ['Mint', 'Rare Pressing', 'Vintage-Correct', 'Numbered'],
  Epic: ['Museum-Quality', 'Sealed', 'Autographed', 'First-Edition'],
}

const RARITY_FLAVOR: Record<Rarity, string[]> = {
  Junk: ["Barely holds together, but hey, it's something.", 'Someone clearly used this until it gave up.', 'Functional-ish. Emphasis on ish.'],
  Common: ['Nothing special, but it moves.', 'Solid enough to flip without embarrassment.', 'Exactly what you paid for.'],
  Uncommon: ["Better shape than you expected out of a blind box.", 'A little care went into keeping this one.', 'Worth a second look on The Flip.'],
  Rare: ["Now we're talking — this is the kind of pull you brag about.", 'Genuinely hard to find in this shape.', 'The kind of item that makes the whole lot worth it.'],
  Epic: ['Stop everything. This is a real one.', "You don't see this out of a blind lot twice.", 'Screenshot-worthy, no question.'],
  Legendary: ['A name collectors trade rumors about.', 'The kind of find that gets a whole thread written about it.'],
  Grail: ['One of one. The chase, realized.', "There is no second one of these. You have it."],
}

const LEGENDARY_ITEMS: { name: string; category: Category; flavor: string }[] = [
  { name: 'The Midnight Broadcast Boombox', category: 'Vintage Electronics', flavor: 'Prototype unit, never mass-produced. Still plays.' },
  { name: "The Prospector's Pocket Watch", category: 'Jewelry & Watches', flavor: 'Engraved with a date no one can place.' },
  { name: 'The Uncut Sample Jacket', category: 'Sneakers & Streetwear', flavor: 'A pre-release sample that was never supposed to leave the factory.' },
  { name: "Issue Zero", category: 'Toys & Comics', flavor: 'The comic before the comic. Barely anyone knows it exists.' },
  { name: "The Cartographer's Writing Desk", category: 'Antiques & Furniture', flavor: 'Secret drawer included. Still holds an old map.' },
  { name: 'The Championship Game Ball', category: 'Sports Memorabilia', flavor: 'Used in a title game that never got its highlight reel back.' },
]

const GRAIL_ITEMS: { name: string; category: Category; flavor: string }[] = [
  { name: 'The First Signal Radio', category: 'Vintage Electronics', flavor: 'The literal first unit off the line. There is no second.' },
  { name: "The Founder's Ring", category: 'Jewelry & Watches', flavor: "Cast for someone whose name history forgot to write down." },
  { name: 'The Zero-Run Sneaker', category: 'Sneakers & Streetwear', flavor: 'A single pair exists. You are now holding it.' },
  { name: 'The Creator’s Original Sketch', category: 'Toys & Comics', flavor: 'Before the character had a name, it had this drawing.' },
  { name: 'The Last Maker’s Chair', category: 'Antiques & Furniture', flavor: 'Hand-built by a craftsman who never signed his work — except this once.' },
  { name: 'The Undefeated Season Trophy', category: 'Sports Memorabilia', flavor: 'Awarded once, for a season no other team has matched since.' },
]

let seq = 0
function nextId() {
  seq += 1
  return `item-${Date.now()}-${seq}`
}

export function generateItem(rarity: Rarity, categoryHint?: Category) {
  const category = categoryHint ?? CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)]

  if (rarity === 'Grail') {
    const pool = GRAIL_ITEMS.filter((g) => g.category === category)
    const pick = (pool.length ? pool : GRAIL_ITEMS)[Math.floor(Math.random() * (pool.length ? pool.length : GRAIL_ITEMS.length))]
    return { id: nextId(), name: pick.name, category: pick.category, rarity, flavor: pick.flavor, isGrail: true }
  }
  if (rarity === 'Legendary') {
    const pool = LEGENDARY_ITEMS.filter((g) => g.category === category)
    const pick = (pool.length ? pool : LEGENDARY_ITEMS)[Math.floor(Math.random() * (pool.length ? pool.length : LEGENDARY_ITEMS.length))]
    return { id: nextId(), name: pick.name, category: pick.category, rarity, flavor: pick.flavor, isGrail: false }
  }

  const base = BASE_NAMES[category][Math.floor(Math.random() * BASE_NAMES[category].length)]
  const prefixes = RARITY_PREFIX[rarity] ?? ['']
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)]
  const flavors = RARITY_FLAVOR[rarity]
  const flavor = flavors[Math.floor(Math.random() * flavors.length)]
  const name = prefix ? `${prefix} ${base}` : base
  return { id: nextId(), name, category, rarity, flavor, isGrail: false }
}
