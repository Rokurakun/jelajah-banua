# Jelajah Banua — UI/UX & Motion Polish Plan (`UI_POLISH_PLAN.md`)

> **Status: SELESAI (Part A + Part B / Langkah 3)** — Seluruh 4 revisi visual (open box-free Landing Page, Dark cyan→gold/magenta buttons, Light teal-cyan/crimson buttons, Mobile `390×844` top crest + top Detail Card) dan Full Rollout (`< L / R >` tabs, `NO.01` rows, Atlus layer toggle switches, in-panel `Tentang`, polished `LEGENDA` + hover badge, unified controls cluster, `PHOTO_EXT` 20 non-JPG agar `0` 404, Tablet `768×1024`) telah selesai dan terverifikasi (`ERRORS: NONE`, `FAILED NET: NONE`).

**Direction:** Persona 3 Reload Pause Menu × Metaphor: ReFantazio Pause Menu — Atlus editorial artistry in frames, headers, active highlights, and transitions, while keeping maps, controls, body copy, and pricing calm, upright (`0°` skew), high-contrast (`≥ 4.5:1`), and effortless for everyday tourists.

**Scope lock:** Pure static CSS/HTML/JS UI polish inside `jelajah-banua-webgis/`. **Zero edits** to `resources/landmarks.js`, `dev-landmarks.html`, `layers/`, `data/rute.json`, `scripts/buat_rute.py`, `jelajah-banua-qgis/`, or the 2.5D tilt/hit-testing/route-key engines in `resources/script.js`.

---

## 1. Existing CSS Audit (`resources/style.css` — 12 Sections)

| Section | Current State | Polish Opportunity |
| --- | --- | --- |
| **1. Left Title + Detail Card** | Solid chamfered box, `155px` photo box, plain `<dl>` rows for alamat/wilayah/HTM/jam, basic nearby buttons. | Add P3R cropped giant feature index (`#05`, `#28`) behind angled header, Metaphor astrolabe corner micro-SVG, `16:9` photo frame with graceful styled fallback, high-contrast upright HTM/Jam stat strips (tabular numerals), Social-Link-style **Penginapan Terdekat** cards with star/diamond rank pips (`bintang_hotel` / `rating`) and explicit **Lihat Rute** button. |
| **2. Right Panel + Legend** | Brush-stroke list items and tab rail exist; no `< L / R >` rhythm or `NO.01` index numbering. | *(Phase 2)* Add `< L / R >` category tab chrome, `NO.01` Memorandum row indices, subtle cropped `JELAJAH`/`LAYER`/`LEGENDA` watermarks, tighter scannable rhythm, styled empty-search card, and slimmer Legend strip. |
| **3. Hover Badge Wilayah** | Sharp dark tag with red left edge and cyan shadow. | *(Phase 2)* Add smooth scale/fade follow, micro crosshair corner tick, sharper Light Mode ink contrast. |
| **4. Bottom Dock** | Skewed buttons with cyan→gold active fill. | **Vertical Slice:** Upgrade active button to authentic **P3R crisp inverted white/cobalt plate + magenta/cyan leading wedge + gold/cyan underline**, add subtle Metaphor brush-stroke backing, ensure upright/readable labels, and add compact **guide pill** (`Klik Titik · Seret Peta · Scroll Zoom`) on desktop. |
| **5. OpenLayers Controls** | Stacked square controls with thin cyan border. | *(Phase 2)* Unify `+`, `-`, geolocation, measure, rotate, reset north, and theme toggle into tight Atlus cluster with Indonesian `title`/`aria-label` and crisp `:focus-visible`. |
| **6–7. Animations & Wipe** | 3-bar diagonal sweep wipe (`760ms`). | **Vertical Slice:** Refine into snappier kinetic **P3R × Metaphor curtain wipe** (`~640ms`) with crisp cobalt/cyan/magenta slash planes and gold-ruled display title; add gentle rising particle drift on Landing Page. |
| **8. Landing Page** | Simple full-scroll hero with single spinning ring. | **Vertical Slice:** Transform into dramatic P3R × Metaphor entry screen: layered cobalt/cyan diagonal slash planes, subtle rising particle field, **drafting compass/astrolabe micro-SVG**, giant cropped **`BANUA`** serif watermark, crisp focal crest + concise subtitle (*Peta Wisata & Penginapan Kalimantan Selatan*) + *Mulai Jelajah* CTA with diagonal swipe, while keeping existing project info sections readable below. |
| **9. Light Theme** | Clean override tokens (`#e2e8f0`, `#0e7490`, `#e11d48`, `#b45309`). | Sync every new motif (inverted dark-ink active plate, faint blueprint astrolabe, subtle slate watermarks, parchment-clean surfaces) with `≥ 4.5:1` contrast and smooth theme transition. |
| **10–11. Responsive & A11y** | Basic `640px` / `1060px` / `520px` media queries. | Tighten `390×844` mobile bottom-sheet detail card (`≥ 44×44px` close/action targets, zero overlap with dock/rail/controls) and `768×1024` tablet spacing; disable all new particle/motion animations under `prefers-reduced-motion`. |
| **12–13. Rotate & Paint Swipe** | Existing paint-swipe keyframes & rotate button. | Preserve and harmonize with the new crisp P3R wedge active plates so every interactive state speaks one unified language. |

---

## 2. Reference Motif → Concrete CSS / UI Mapping

| Reference Motif | Source | Concrete Implementation |
| --- | --- | --- |
| Layered cobalt/cyan diagonal slash planes | **P3R** | Pure CSS `linear-gradient` / `clip-path` angled planes inside `#banua-landing::before` / `.bl-slash-bg` (GPU `transform` only). |
| Subtle rising particle drift | **P3R** | Lightweight pure CSS multi-radial ambient particles (`.bl-particles`) disabled under `prefers-reduced-motion`. |
| Oversized cropped serif watermarks (`BANUA`, `#05`) | **Metaphor + P3R** | Non-interactive `aria-hidden` `Cinzel` display watermarks behind Landing hero, Detail Card header, and panel headers (`opacity: 0.05–0.09`). |
| Drafting compass / astrolabe micro-SVG | **Metaphor** | Inline lightweight `<svg>` concentric rings, cardinal ticks, and fine crosshair tucked behind Landing crest and Detail Card corner. |
| Crisp inverted active plate + leading wedge | **P3R** | Dark mode active dock button: bright `#f8fafc` plate with `#090d16` ink + `#ff2a5f` magenta leading wedge & `#00e5ff` accent bar; Light mode: deep `#0f172a` plate with `#f8fafc` ink + `#e11d48` leading wedge & `#b45309` trim. |
| Painterly brush-stroke backing | **Metaphor** | Subtle angled SVG/CSS torn-edge accent bar behind active elements while keeping all text strictly horizontal (`skew(0)`). |
| Giant cropped index number (`#05`, `#28`) | **P3R** | `data-num` / `.banua-card-idx` rendered in `Chakra Petch` `900` inside Detail Card header (zero overflow, clipped cleanly). |
| Social Link / Follower sub-cards + star pips | **P3R + Metaphor** | **Penginapan Terdekat** cards display `NO.01` / `NO.02` rank badge, diamond/star pips from real `bintang_hotel` & `rating`, route distance/ETA from `data/rute.json`, and unmistakable **Lihat Rute** button. |
| Compact control guide pill | **P3R / Tourist UX** | Subtle bottom-right/left desktop pill (`Klik Titik · Seret Peta · Scroll Zoom`) in plain Indonesian, hidden on narrow mobile viewports. |
| `16:9` photo frame + graceful fallback | **Tourist UX** | Styled editorial placeholder card if an image fails to load (never broken icon or blank gap). |

---

## 3. Execution Phases

1. **Vertical Slice (Current Step — STOP for review after screenshots):**
   - Landing Page (diagonal slash planes, rising particles, drafting astrolabe SVG, giant `BANUA` watermark, refined crest & *Mulai Jelajah* CTA).
   - Kinetic curtain wipe transition.
   - Left Title Crest + redesigned Editorial Detail Dossier Card (`#ID` index, corner astrolabe SVG, `16:9` photo + fallback, upright HTM/Jam stat strips, *Social Link*-style Penginapan Terdekat cards with star pips & *Lihat Rute* button).
   - Bottom Dock (P3R inverted active plate + leading wedge + tactile feedback) & compact Indonesian guide pill.
   - Both Dark & Light modes, Desktop (`1440×900`) & Mobile (`390×844`) before/after screenshots.
2. **Full Rollout (After approval):**
   - Right Panel (`< L / R >` tab rhythm, `NO.01` Memorandum list rows, refined Layer toggles & Tentang styling).
   - Legend slim reference drawer + Hover Badge Wilayah polish.
   - Unified OpenLayers control cluster (`aria-label`, Indonesian tooltips, `:focus-visible`).
   - Dark ↔ Light theme transition polish.
   - Tablet (`768×1024`) & Mobile (`390×844`) bottom-sheet + touch-target (`≥ 44×44px`) audit.
   - Complete verification suite (`0` JS errors, `0` 404s, tilt/click/route regression check).
