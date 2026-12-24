# Jelajah Banua — Style Guide (`STYLE.md`)

Status: **Locked** (Persona 3 Reload × Metaphor: ReFantazio — crisp, angular, editorial RPG HUD paired with bespoke 2.5D isometric Kalsel landmarks).

---

## 1. Typography

| Role | Font Family | Weights | Usage |
| --- | --- | --- | --- |
| Display Serif | `'Cinzel', serif` | `700, 800, 900` | Main title, card titles, hero headline, section headers, big stats |
| HUD / Labels | `'Chakra Petch', sans-serif` | `600, 700` (incl. italic) | Tags, filters, angles, legend groups, buttons, badges, map pin labels |
| Body Copy | `'Plus Jakarta Sans', sans-serif` | `400, 500, 600, 700` | Descriptions, metadata values, search input, list rows |

---

## 2. Locked CSS & Map Tokens

### Dark Mode (`:root`)

| Token | Value | Role |
| --- | --- | --- |
| `--banua-dark` | `#090d16` | Base canvas, map background, HUD headers |
| `--banua-panel` | `rgba(11, 16, 28, 0.92)` | Floating panels, cards, legend |
| `--banua-cyan` | `#00e5ff` | Primary accent, tourism landmarks, active states, hover highlight |
| `--banua-cyan-dim` | `rgba(0, 229, 255, 0.28)` | Subtle borders & inner hairlines |
| `--banua-accent` | `#ff2a5f` | Secondary accent, *penginapan*, route trails, close/reset emphasis |
| `--banua-gold` | `#f5c542` | Metaphor regal trim, headers, ratings, finials, lit windows |
| `--banua-gold-dim` | `rgba(245, 197, 66, 0.35)` | Dashed dividers & hairline rules |
| `--banua-light` | `#f8fafc` | Primary ink on dark |

### Light Mode (`:root[data-theme="light"]`)

| Token | Value | Role |
| --- | --- | --- |
| `--banua-dark` | `#ffffff` | Surface background, HUD headers |
| Map canvas (`#map`) | `#e2e8f0` | Light mode map ocean/void |
| `--banua-panel` | `rgba(255, 255, 255, 0.95)` | Floating panels, cards, legend |
| `--banua-cyan` | `#0e7490` | Primary accent (high-contrast teal-cyan) |
| `--banua-cyan-dim` | `rgba(14, 116, 144, 0.28)` | Subtle borders |
| `--banua-accent` | `#e11d48` | Secondary accent (*penginapan*, routes) |
| `--banua-gold` | `#b45309` | Amber-gold regal trim & headers |
| `--banua-light` / `--banua-ink` | `#0f172a` | Primary ink on light |
| `--banua-ink-soft` | `#334155` | Secondary metadata & hint copy |

### JS ↔ CSS Synchronization

All dynamic OpenLayers styles read from `th()` in `resources/script.js` and `getPalette(isLight)` in `resources/landmarks.js`. Neither may hardcode mismatched brand hues.

---

## 3. 2.5D Isometric Projection & Shading Rules

### Coordinate System (Screen-Aligned Isometric)
- Local ground axes relative to feature coordinate `[cx, cy]`:
  - `+u` points up-right: `(+0.866, +0.5)` (`cos 30°`, `sin 30°`)
  - `+v` points up-left: `(-0.866, +0.5)`
  - `+z` points straight up: `(0, +1)` scaled by `uf = tiltUnflatten()`
- Every geometry passes through `spinAbout(geom, [cx, cy])` (or `spinPt` for centers/anchors) so landmarks stay upright on screen across all camera rotations (`0°..360°`).
- Painter's order inside each landmark builder:
  1. Ground directional drop shadow (cast toward bottom-right)
  2. Water basin / river / sandbar / stone plaza base & contact shadow line
  3. Back-to-front solid volumes (larger `u + v` drawn first, smaller `u + v` drawn last)
  4. Lower elements before upper elements (increasing `z`)
  5. Crisp facade trims, recessed windows, lit cyan/gold panels, roof ribs, finials

### Single Top-Left Light Source
- **Top face (`T`)**: brightest value in material ramp
- **Front-left face (`L`)**: lit mid-tone (faces top-left key light)
- **Front-right face (`R`)**: shaded dark-tone (away from key light)
- **Drop shadow**: translucent directional polygon extending toward bottom-right (`+x, -y` in local Y-up space)
- **Contact shadow**: subtle darker skirt/outline where walls meet plinths or water

### 2.5D Material Palette (Dark vs Light)

| Material | Dark (`T / L / R`) | Light (`T / L / R`) | Use |
| --- | --- | --- | --- |
| Architectural wall (neutral) | `#334155 / #1e293b / #0f172a` | `#f8fafc / #e2e8f0 / #cbd5e1` | Concrete, plaster, tower shafts |
| Warm cream / sandstone | `#fde68a / #b49a74 / #786245` | `#fef3c7 / #e7d3b4 / #c4aa82` | Heritage plaster, statue plinths |
| Dark ulin / shingle roof | `#574133 / #3e2b21 / #271a13` | `#6b4f3d / #523a2c / #3a271d` | *Bubungan Tinggi*, *tumpang* mosque roofs, Candi roof |
| Terracotta / red roof | `#fb7185 / #be3444 / #7f1d2d` | `#f87171 / #dc2626 / #991b1b` | Stilt houses, Lambung Mangkurat, castle caps |
| Banjar emerald green | `#2dd4bf / #0f766e / #0a4946` | `#14b8a6 / #0f766e / #115e59` | Sultan Suriansyah walls, historic timber trim |
| Bright orange accent | `#fb923c / #ea580c / #9a3412` | `#fb923c / #f97316 / #c2410c` | Menara Pandang fins/wings, Bekantan fur, *jukung* hulls |
| Water (river / reservoir / reef) | `#0e7490 / #083344` + `#22d3ee` highlight | `#38bdf8 / #0284c7` + `#e0f2fe` foam | Martapura river, Riam Kanan, plunge pools |
| Tropical foliage | `#34d399 / #10b981 / #065f46` | `#4ade80 / #16a34a / #166534` | Palms, rainforest canopy, hills |
| Autumn / highland gold | `#fcd34d / #d97706 / #92400e` | `#fbbf24 / #d97706 / #92400e` | Accent trees, cleared hillside patches, brass rails |
| Stone / cliff rock | `#64748b / #475569 / #334155` | `#94a3b8 / #64748b / #475569` | Waterfall cliffs, castle masonry, stepped stone plinths |
| Brand cyan / glass | `#00e5ff / #155e75` | `#0e7490 / #67e8f9` | Lit glass, HUD accent, tourism pin sync |
| Brand gold / lit window | `#f5c542` | `#d97706` (fill) / `#b45309` (ink) | Finials, warm lit windows, brass railings |
| Brand crimson (*penginapan*) | `#ff2a5f / #881337` | `#e11d48 / #fda4af` | Subordinate hotel/inn roofs & route markers |

### Outlines & Strokes
- Default crisp edge stroke: `0.7px–1.1px`, `lineJoin: 'round'`, `lineCap: 'round'`
  - Dark mode edge: `#0b1220` / `#334155` (subtle cyan `#00e5ff` or gold `#f5c542` accents only on heroic edges/spires)
  - Light mode edge: `#334155` / `#475569` (dark slate ink for razor-sharp readability over pale land)
- Avoid thick muddy black outlines (`> 1.5px`) on small interior details.

### Height & Pin Lift Synchronization
- Every landmark registers a canonical `height` value (in local unscaled `z` units above the feature's `[cx, cy]` ground anchor, accounting for roof finials and back-edge height).
- `getBuildingHeight(feature, kind)` is the **single source of truth** shared by:
  - `buildingLayer` (for vertical bounds & visual clearance)
  - `liftedStyle` on `wisataLayer` and `penginapanLayer`
  - `linkLayer` (selection ring, label, and icon override)
  - `hoverLayer` (list-hover ring and tooltip)
- Formula: `lift = (getBuildingHeight(feat, kind) * bScale(res) + ICON_FLOAT * res / k) * tiltUnflatten()` where `ICON_FLOAT = 14` px so pins clear even slender finials cleanly across tilt `0°..42°`.

---

## 4. Camera & Layer Stack Contract

| Layer | `zIndex` | Notes |
| --- | --- | --- |
| `landShadowLayer` | `5` | Tilted landmass shadow |
| `boundaryLayer` | `10` | 13 Kab/Kota polygons (`interactive: false` for QGIS2Web) |
| `roadLayer` | `15` | Road network extracted from `data/rute.json` |
| `buildingLayer` | `16` | Bespoke 2.5D landmarks & subordinate *penginapan* (`B_MIN_ZOOM = 14`) |
| `highlightSource` | `25` | Hovered Kab/Kota cyan outline |
| `dimSource` / `extrudeLayer` | `50` / `60` | Selected Kab/Kota focus veil & extrusion |
| `wisataLayer` / `penginapanLayer` | `100` | Clustered (`<14`) & unclustered lifted pins (`≥14`) |
| `hoverLayer` | `150` | List-hover reticle (lifted) |
| `linkLayer` | `200` | Active selection reticles, OSRM routes, pulsing beacons |

---

## 5. Do / Don't

**DO**
- Keep hard-angled chamfers, skewed buttons (`skewX(-14deg)`), bold `Cinzel` + `Chakra Petch` hierarchy, and stepped paint-swipe accents.
- Match each landmark's *real `images/` photo* silhouette, roof profile, and color story (e.g., Sultan Suriansyah uses shingled pyramidal *tumpang* roofs, NOT domes).
- Keep Dark Mode moody and electric (`#090d16` + `#00e5ff` + `#ff2a5f` + `#f5c542`) and Light Mode crisp, editorial, and high-contrast (`#ffffff` / `#e2e8f0` + `#0e7490` + `#e11d48` + `#b45309`).
- Keep `penginapan` visually subordinate in footprint and contrast so `wisata` landmarks stay the hero read.
- Use `spinPt` / `spinAbout` + `renderOrder` for every single geometry piece.

**DON'T**
- Don't replace the P3R × Metaphor visual grammar with rounded SaaS cards, soft pastel gradients, or generic glassmorphism.
- Don't rename layer title substrings, GeoJSON fields, or `routeKey` format in `script.js` / `data/rute.json`.
- Don't break `perspective: 1200px`, `transformOrigin: '50% 68%'`, `tiltParams(z)`, `screenToLocal()`, `fitTilted()`, `map.getEventPixel`, `unflatStyles()`, or `tiltUnflatten()`.
- Don't touch `jelajah-banua-qgis/` or add a build step / API keys.
- Don't add heavy per-frame allocations or hundreds of polygons per tiny icon that hurt 60fps panning/tilting.
