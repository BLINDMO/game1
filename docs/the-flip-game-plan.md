# The Flip — Game Design & Build Plan

**One-liner:** You start with $20 and a garage. Buy blind lots you can't see inside, rip them open item by item, flip what you don't want, and climb from broke hustler to the biggest name in the flip game.

**Platform:** Installable PWA (mobile-first), built with Claude Code, hosted on GitHub Pages.

---

## 1. Design Pillars

These are the non-negotiables — refer back to them whenever a build decision is unclear.

1. **Every open is a real gamble.** No fake randomness. Odds are visible in spirit (you learn the tiers) but never guaranteed on any single pull.
2. **The reveal is the whole game.** Everything else (economy, progression, UI) exists to make you want to tap "open" one more time. This moment gets the most design and engineering attention, full stop.
3. **The climb is always visible.** Net worth, reputation, and unlocked lot tiers are the through-line — rags to riches, made concrete and numeric.
4. **No combat, no fail states that erase progress.** Losses are financial (a bad lot), never punitive resets.
5. **Respect the player's real time.** Idle/offline progress matters since this is a phone-in-your-pocket game, not a sit-down session game.

---

## 2. Core Gameplay Loop

**Moment to moment:**
1. Browse available blind lots (priced, tiered, description only — no contents shown).
2. Choose a lot, confirm the buy (spend from bankroll).
3. **Rip it open** — item-by-item reveal, this is the hook.
4. For each item: flip it immediately (instant cash, small marketplace delay) or keep it (goes to your personal collection shelf).
5. Net worth updates. Reputation ticks up slightly on every open, more on rare+ pulls.
6. Repeat — or back out and let idle scouts work while you're away.

**Session shape:** designed for both a 60-second "one more rip" pocket check and a 15-minute deliberate session deciding what to flip vs. hoard.

---

## 3. Progression Systems

### 3.1 Bankroll & Net Worth
Two numbers, always visible: **Cash on hand** (what you can spend) and **Net Worth** (cash + estimated value of everything you're holding). Net worth is the "rags to riches" number — it should feel good to watch it climb even when cash is low because you're hoarding grails.

### 3.2 Lot Tiers (unlock ladder)

| Tier | Name | Price Range | Unlock Requirement | Flavor |
|---|---|---|---|---|
| 1 | Thrift Grab Bag | $5–$15 | Start | Mystery bags off the shelf at the thrift store |
| 2 | Garage Sale Box | $20–$60 | $500 net worth | A box someone didn't want to price item by item |
| 3 | Estate Sale Lot | $75–$250 | $3,000 net worth + Rep II | Whole-house sell-offs, wider variety |
| 4 | Storage Unit Auction | $200–$800 | $15,000 net worth + Rep III | Blind-bid against NPC bidders, unit contents unknown |
| 5 | Private Collector Sell-off | $500–$3,000 | Rep IV | Invite-only, curated but still sealed |
| 6 | Warehouse Liquidation | $2,000–$20,000+ | Rep V (endgame) | Grail-chase tier, pallet-sized lots |

Higher tiers shift the entire rarity table toward better outcomes — the climb is mechanical, not just cosmetic.

### 3.3 Rarity Tiers (the pull itself)

| Rarity | Base Odds | Value Multiplier (vs. lot price share) | Notes |
|---|---|---|---|
| Junk | 45% | 0.2x–0.5x | Still visually reveals — junk should feel funny, not punishing |
| Common | 30% | 0.5x–1x | |
| Uncommon | 15% | 1x–2.5x | |
| Rare | 7% | 2.5x–6x | Screen dims slightly, stamp glows |
| Epic | 2.5% | 6x–15x | Full choreography kicks in |
| Legendary | 0.4% | 15x–50x | Rare enough to screenshot and brag about |
| Grail | 0.1% | 50x–500x+ | One-of-a-kind named items, tied to seasonal lore |

**Bad-luck protection (pity system) — borrow this directly from Diablo/Destiny, it's essential:**
- Guarantee at least one Rare+ within 40 opens if the streak runs dry.
- Guarantee at least one Epic+ within roughly every 150 opens at Tier 3+.
- Never announce the pity counter in the UI — it should feel like luck turning, not a meter filling.

*(All numbers above are starting points for playtesting, not final balance — expect to tune after real sessions.)*

### 3.4 Reputation
Earned from opens (small amount) and rare+ pulls (larger amount). Reputation tiers (I–V) gate lot access and specializations — this is the "how far can you climb" spine of the game.

### 3.5 Specializations
Unlocked at Reputation II, pick one (respec allowed later at a cash cost):
- Vintage Electronics
- Jewelry & Watches
- Sneakers & Streetwear
- Toys & Comics
- Antiques & Furniture
- Sports Memorabilia

Specializing shifts your personal rarity table toward that category's items and unlocks category-exclusive grails — this is the "control your own path" element.

### 3.6 Idle Scouts (the passive layer)
Unlocked around Reputation III. Scouts text you deal offers while you're away ("Found a sealed unit, buy blind for $80?"). You approve or pass; results are waiting when you return. This is what makes the game live in your pocket without demanding constant attention — see §7.4 for how this is implemented technically without relying on unreliable background execution.

---

## 4. Screens

| Screen | Purpose |
|---|---|
| **The Counter** (home/dashboard) | Cash, net worth, reputation, active scout notifications — the ledger view |
| **The Board** | Browse/buy available lots by tier |
| **The Rip** | Full-screen reveal sequence — see §6 |
| **The Shelf** | Your kept collection, organized by category/rarity |
| **The Flip** (marketplace) | Sell items you didn't keep, see live-ish pricing |
| **Reputation & Specialization** | Progress tracker, specialization picker |
| **Scouts** | Manage idle scouts, review offers made while away |

---

## 5. Visual Design Direction

Grounded in the actual subject: this is a thrift-store/pawn-shop/estate-sale world, not a generic fintech dashboard. The design should feel like a ledger book and a stack of price-tagged cardboard boxes, not a SaaS product.

### Token system

**Palette**
| Name | Hex | Use |
|---|---|---|
| Kraft Cardboard | `#C9A876` | Primary background, box/crate surfaces |
| Bone Paper | `#F1EAD9` | Card and paper surfaces, index cards |
| Ledger Ink | `#1F2421` | Primary text, dark chrome |
| Till Green | `#1E5631` | Primary actions — "Buy," positive cash states |
| Brass Foil | `#C6A15B` | Rare+ accents, foil shimmer base, stamps |
| Stamp Red | `#B23A2E` | Alerts, "SOLD," negative states |

**Type**
- Display (headers, price tags, stamps): **Bebas Neue** — tall, condensed, reads like hand-painted sale signage. Use with restraint, all-caps only for real emphasis.
- Body (everything readable): **IBM Plex Sans** — clean, humanist, holds up at small mobile sizes.
- Utility (numbers, receipts, ledger figures): **IBM Plex Mono** — gives cash/price figures a typewriter-ledger feel. All free on Google Fonts.

**Layout concept**
- The Counter is styled like a countertop ledger, not a dashboard: numbers sit in ruled rows, not stat cards with rounded corners and drop shadows.
- Bottom navigation reads as folder tabs, not a default tab bar.
- The Board's lot listings look like index cards pinned to corkboard — slight random rotation per card (±2°), paper-stack shadow instead of `shadow-md rounded-xl`.

```
THE COUNTER (wireframe)
┌───────────────────────────────┐
│  CASH ON HAND      $142.00    │
│  NET WORTH       $1,830.00    │  ← ruled ledger rows,
│  REPUTATION          II ▓▓░░  │    monospace figures
├───────────────────────────────┤
│  ✉ Scout: "Sealed unit, $80?" │  ← sticky-note style card,
│     [ APPROVE ]  [ PASS ]     │    slightly rotated
├───────────────────────────────┤
│  [ folder tab ] [ tab ] [ tab]│  ← bottom nav as folder tabs
└───────────────────────────────┘
```

**Signature element — "The Rip"**
This is the one thing the whole app should be remembered by: a torn-kraft-envelope reveal with an ink-stamp rarity mark. Full choreography below. Spend the visual "budget" here; keep every other screen quiet and disciplined by comparison.

---

## 6. The Rip — Motion Choreography

This sequence is the product. Build and polish it before anything else.

1. **Buy confirm** (150ms) — the chosen lot card lifts off The Board with a slight rotation and paper-stack shadow, then shrinks toward center.
2. **Envelope settle** (400ms, spring ease) — a kraft envelope/box appears center-screen, tied shut with twine or tape.
3. **The tear** (250–400ms) — player taps/swipes to tear along a perforated top edge. Torn-edge reveal via an SVG mask sliding away, not a generic fade.
4. **Item surfaces** (300ms, spring) — the item appears on a Polaroid-style card, sliding up and settling with a slight rotational rest.
5. **The stamp** — an ink stamp slams down marking rarity:
   - *Junk/Common:* quick plain stamp, tiny screen-shake (~80ms), done.
   - *Rare:* screen dims slightly, stamp glows brass, brief pause before impact.
   - *Epic+:* full spotlight — background dims near-black, item scales up center stage, foil-shimmer CSS gradient sweeps across the card.
   - *Legendary/Grail:* the above, plus a `canvas-confetti` burst themed in brass/gold, a haptic buzz (Vibration API), and the net-worth counter visibly ticking up.
6. **File or flip** — tap to continue; the card either "files" into The Shelf (kept) or slides into The Flip with an instant cash tick-up.

Respect `prefers-reduced-motion`: fall back to an instant stamp with no shake/shimmer, same information conveyed statically.

---

## 7. Technical Architecture

### 7.1 Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | React 18 + Vite | Fast iteration, huge ecosystem, scaffolds cleanly with Claude Code |
| Styling | Tailwind CSS, fully custom config | Utility-class speed without the default-blue-button look — every color comes from the token table in §5, never Tailwind's stock palette |
| UI animation | **Motion** (formerly Framer Motion) | React-first, declarative, currently the most widely adopted React animation library and well suited to the card-lift/tear/spring moments in §6 |
| Reveal shimmer | Hand-written CSS keyframes | Cheapest way to do a repeating foil-shimmer sweep; no need for a heavier library for this one effect |
| Celebration burst | `canvas-confetti` (~6KB) | Lightweight, canvas-based, themeable to brass/gold for legendary+ pulls |
| Local persistence | **Dexie.js over IndexedDB** | `localStorage` is synchronous, blocking, and capped around 5–10MB — not enough for inventory + transaction history + idle timestamps. IndexedDB via Dexie is async and scales fine, and is required for this to work fully offline |
| PWA tooling | `vite-plugin-pwa` (Workbox under the hood) | Auto-generates the manifest and service worker with proper cache versioning — hand-rolled service workers are where most PWA bugs live |
| Icons | Maskable icon set, 192px + 512px minimum | Required for the Android install prompt; verify with Chrome DevTools' Lighthouse PWA audit before calling it done |
| Hosting | GitHub Pages | Free HTTPS static hosting, satisfies the PWA HTTPS requirement, matches your GitHub hosting plan |

### 7.2 Data model (entities)
- `Player` — cash, netWorth, reputationTier, reputationXP, specialization, lastSeenAt
- `LotTemplate` — tier, priceRange, rarityTable reference, flavorText
- `Item` — category, rarity, baseValue, name, flavorText, isGrail
- `InventoryItem` — item reference, acquiredAt, kept/flipped state
- `Transaction` — type (buy/flip/scout), amount, timestamp
- `Scout` — hired-at tier, trait (e.g. slightly better odds), pending offer
- `Specialization` — category, unlock requirement, bonus modifiers

### 7.3 Project structure
```
the-flip/
├── public/
│   ├── manifest.json
│   └── icons/ (maskable 192, 512, etc.)
├── src/
│   ├── components/
│   │   ├── rip/           # The Rip sequence — highest priority, most polish
│   │   ├── counter/        # dashboard
│   │   ├── board/           # lot browsing
│   │   ├── shelf/            # collection
│   │   └── flip/               # marketplace/sell
│   ├── data/
│   │   ├── rarityTables.ts
│   │   ├── lotTiers.ts
│   │   └── items.ts
│   ├── lib/
│   │   ├── db.ts            # Dexie schema
│   │   ├── economy.ts    # pull rolls, pity logic, pricing
│   │   └── scouts.ts      # idle-time simulation, see 7.4
│   ├── styles/
│   │   └── tokens.css     # palette + type from §5, single source of truth
│   └── App.tsx
├── vite.config.ts          # vite-plugin-pwa config here
└── docs/
    └── the-flip-game-plan.md   # this document — keep it in the repo
```

### 7.4 How idle scouts actually work (without unreliable background execution)
Background Sync and Periodic Sync are Chromium-only and not something to depend on, especially on iOS. Instead:
- Store `lastSeenAt` in IndexedDB every time the app closes/backgrounds.
- On app resume, compute elapsed real-world time and **simulate scout results deterministically** for that window (seeded random, so it's reproducible and can't be gamed by clock manipulation beyond what you're comfortable with).
- Layer real Web Push notifications on top later as an engagement nudge — full support on Android/Chromium, iOS only works once the PWA is actually installed to the home screen (16.4+).

---

## 8. Build Roadmap

**Phase 1 — MVP (build and polish this first, it's the whole game's first impression):**
- [ ] The Rip sequence, fully choreographed, all 7 rarity tiers
- [ ] Lot Tiers 1–3, rarity tables, pity system
- [ ] The Counter, The Board, The Shelf, The Flip
- [ ] Dexie/IndexedDB persistence
- [ ] PWA install + offline shell working, Lighthouse PWA audit passing

**Phase 2:**
- [ ] Reputation system + tier unlocks
- [ ] Specializations
- [ ] Idle scouts (§7.4)
- [ ] Lot Tiers 4–5

**Phase 3:**
- [ ] Warehouse Liquidation / Grail chase tier + seasonal lore hooks
- [ ] Web Push re-engagement
- [ ] Sound design pass, haptics polish
- [ ] Collection showcase / stats screen

---

## 9. Anti-"vibecoded" checklist

Concrete things to check for — the usual AI-generated-app tells to actively avoid:
- No default `rounded-xl shadow-md` card grid — use the paper-stack/rotation treatment from §5.
- No default Tailwind blue-500/indigo-600 buttons — actions use Till Green, rare+ moments use Brass Foil.
- No single generic sans font used everywhere — enforce the 3-role type pairing.
- No generic centered-hero-with-gradient dashboard — The Counter is a ledger, not a SaaS landing page.
- Screenshot each screen at mobile viewport width (375–430px) before calling it done, not just a resized desktop browser.
- Respect `prefers-reduced-motion` on the reveal sequence.
- Re-check every screen against §5's token table — if a color or font isn't in that table, it shouldn't be in the app.

---

## 10. Kickoff prompt for Claude Code

Paste this in once the repo is initialized and this file is committed at `docs/the-flip-game-plan.md`:

> Read `docs/the-flip-game-plan.md` in full before writing any code. Build "The Flip," a mobile-first installable PWA, exactly to this spec. Use the stack in §7.1, the file structure in §7.3, and the design tokens in §5 — do not substitute default Tailwind colors or fonts for anything in the palette/type tables. Start with Phase 1 from §8, and within Phase 1, build and polish "The Rip" sequence (§6) first since it's the core of the game — get that feeling right before building out the surrounding screens. Take a screenshot at mobile viewport width after each screen is built and check it against §9's anti-vibecoded checklist before moving on. Ask me before starting Phase 2.
