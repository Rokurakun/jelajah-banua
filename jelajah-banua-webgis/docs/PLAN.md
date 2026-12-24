# Jelajah Banua — 2.5D Landmarks Upgrade Plan (`PLAN.md`)

> **Status: SELESAI (v1.0.0-all-80)** — Seluruh **80/80 `wisata`** (termasuk 52 `Wisata Alam`), **3 tier `penginapan` subordinate + `inap_pad`**, revisi `#28 Bukit Matang Kaladan` & `#35 Bukit Manggindang`, offset visual `#1 ↔ #5` + leader line, aturan ikon hover/selected (`zoom >= 14`), `dev-landmarks.html` lengkap, dan polish P3R × Metaphor (rute animasi, Light/Dark sync, mobile `390×844`) telah selesai dan terverifikasi (`0` JS error, `0` HTTP 404).

## Dataset Audit Summary

- **Total `wisata`**: 80 destinations across 13 Kabupaten/Kota (`images/` has exact 1:1 coverage: 60 `.jpg`, 17 `.webp`, 3 `.png`, **0 missing, 0 unused**).
  - `Wisata Alam`: **52** (currently return `null` — no 2.5D geometry yet!)
  - `Wisata Hiburan`: **16**
  - `Wisata Edukasi`: **7**
  - `Wisata Bersejarah`: **4**
  - `Wisata Religi`: **1**
- **Total `penginapan`**: 56 properties (`Hotel`: 39, `Guesthouse`: 9, `Homestay`: 4, `Villa`: 2, `Hostel`: 1, `Resort`: 1; stars: `4★`: 9, `3★`: 12, `2★`: 15, `1★`: 3, `-`: 17).
- **OSRM routes**: 160 routes in `data/rute.json`.
- **Close coordinate pairs (< 350 m)** — check pin separation & `renderOrder` carefully:
  - **12.0 m**: `#1 Pasar Terapung Siring Sungai Martapura` ↔ `#5 Menara Pandang Banjarmasin` (visually compose harmoniously in Phase 2 so roofs & boats don't bury each other!)
  - **210.0 m**: `#19 Taman Van Der Pijl` ↔ `#20 Alun Alun Lapangan Murjani`
  - **223.3 m**: `#5 Menara Pandang Banjarmasin` ↔ `#7 Siring Nol Kilometer Banjarmasin`
  - **225.3 m**: `#1 Pasar Terapung Siring Sungai Martapura` ↔ `#7 Siring Nol Kilometer Banjarmasin`

---

## Phase 1 — Vertical Slice (8 Diverse Iconic Destinations)

Built in `resources/landmarks.js` and verified side-by-side against `images/` photos in Dark & Light modes and at 0° & ~45° camera rotations.

| ID | Nama Tempat | Wilayah | Kategori | Photo Reference (`images/`) | Planned 2.5D Architectural Form (from inspected photo) | Height (`z` units) |
| ---: | --- | --- | --- | --- | --- | ---: |
| 10 | **Masjid Bersejarah Sultan Suriansyah** | Kota Banjarmasin | Wisata Religi | `Masjid Bersejarah Sultan Suriansyah.jpg` | Riverfront quay + emerald-green fence & concrete wall; central emerald wooden prayer hall with tiered dark-shingled Banjar *tumpang* pyramidal roof + silver finial spire; flanking twin smaller pyramidal-roofed pavilions with finials; palms & small *klotok* boat passing in front. | `44` |
| 27 | **Pasar Terapung Lok Baintan** | Kabupaten Banjar | Wisata Bersejarah | `Pasar Terapung Lok Baintan.jpg` | Wide brown Martapura river base with water ripples; two wooden stilt houses (*rumah panggung*) on the back bank (one red corrugated gable roof, one dark-shingled gable roof); bustling diagonal fleet of 5 colorful *jukung* canoes (red/blue/wood hulls, produce piles in green/gold/orange, conical *tanggui* hats). | `26` |
| 9 | **Museum Wasaka** | Kota Banjarmasin | Wisata Edukasi | `Museum Wasaka.jpg` | Iconic Banjar *Bubungan Tinggi* house on dark timber stilts with emerald trim, soaring steep dark-shingled high-ridge gable roof flaring down into wide *sindang langit* front eaves, subtle glowing sign band on upper ridge; boardwalk along riverfront; projecting square stilt river gazebo with stepped dark hip roof in front. | `42` |
| 48 | **Candi Agung** | Kab. Hulu Sungai Utara | Wisata Edukasi | `Candi Agung.jpg` | Broad paved stone plaza with low green hedge edge; wide multi-stepped dark stone terrace plinth supporting the broad low-slung dark-shingled pyramidal *balai* pavilion with open dark colonnade & small spire finial; flanking smaller open square gazebo pavilion on the front-left; green lamp post accent. | `32` |
| 5 | **Menara Pandang Banjarmasin** | Kota Banjarmasin | Wisata Hiburan | `Menara Pandang Banjarmasin.jpg` | Riverfront siring quay with red rail + moored colorful *klotok* boats; 4-story white horizontal riverfront hall with dark window bands & terrace rails; **twin symmetrical tall square towers** striped with black louver bands & bright orange corner fins, each crowned by a faceted cyan glass lantern with flared upward orange *sayap/naga* wings, dark tiered roof cap, and silver lattice spire. | `54` |
| 6 | **Patung Bekantan Siring** | Kota Banjarmasin | Wisata Hiburan | `Patung Bekantan Siring.jpg` | Circular stepped white-stone fountain/plaza disc enclosed by a gold/brass diamond-lattice railing; sculpted seated giant orange-red & slate-grey **Bekantan** monkey (white chest ruff, rounded grey knees, dark arm raised to head, forearm resting over knee holding bright orange *limau kuit* fruit cluster, bulbous nose & open mouth); flanking mini palms. | `40` |
| 40 | **Air Terjun Haratai Loksado** | Kab. Hulu Sungai Selatan | Wisata Alam | `Air Terjun Haratai Loksado.webp` | Note: dataset image shows a sheer tall mossy cliff waterfall with arched white footbridge (resembling Multnomah Falls). 2.5D diorama faithfully mirrors the photo: layered brown-slate sheer rock cliffs, shimmering turquoise plunge pool, tall luminous cyan-white vertical waterfall ribbon with spray foam, white arched footbridge with balustrade spanning mid-base, framed by warm autumn-gold & emerald trees. | `46` |
| 28 | **Bukit Matang Kaladan** | Kabupaten Banjar | Wisata Alam | `Bukit Matang Kaladan.jpg` | Panoramic Riam Kanan "Raja Ampat" reservoir diorama: curved turquoise-blue water basin dotted with 3 lush emerald forested islets; rolling layered green hillside ridges left & back; iconic golden-brown cleared ridge patch on right slope; subtle timber lookout rail & tree tufts. | `32` |

---

## Phase 2 — Remaining Flagship Landmarks (Photos Inspected — Ready Next)

| ID | Nama Tempat | Wilayah | Kategori | Photo Reference | Planned 2.5D Form (inspected) | Est. Height |
| ---: | --- | --- | --- | --- | --- | ---: |
| 21 | Museum Lambung Mangkurat | Kota Banjarbaru | Wisata Edukasi | `Museum Lambung Mangkurat.jpg` | Brutalist white-cream curved soaring *Bubungan Tinggi* silhouette with bold crimson-maroon ribbed wall planes, stilted portico, garden planter border & tall cypresses. | `44` |
| 1 | Pasar Terapung Siring Sungai Martapura | Kota Banjarmasin | Wisata Bersejarah | `Pasar Terapung Siring Sungai Martapura.jpg` | Orange-and-green pillared Banjar gable pavilion over river + steel gangway to floating pontoon deck, colorful umbrellas & *jukung*. Carefully offset/scaled to harmonize with #5 Menara Pandang (12 m away). | `28` |
| 7 | Siring Nol Kilometer Banjarmasin | Kota Banjarmasin | Wisata Hiburan | `Siring Nol Kilometer Banjarmasin.jpg` | Riverfront promenade base with iconic interlocking orange, green & blue vertical ring arches over white geometric `0 KM` monument letters. | `30` |
| 11 | Kawasan Cagar Budaya Rumah Lanting | Kota Banjarmasin | Wisata Edukasi | `Kawasan Cagar Budaya Rumah Lanting.webp` | Floating pontoon raft with gangway & perimeter railing carrying a steep modern-traditional A-frame dark-shingled wooden floating house. | `28` |
| 18 | Kastel D Legenda | Kota Banjarbaru | Wisata Hiburan | `Kastel D Legenda.webp` | Stone-grey crenellated castle gatehouse with central arch, twin brown pyramid-roofed turrets, gold banner bar & colorful inner turret spire peeks. | `36` |
| 60 | Pantai Takisung | Kabupaten Tanah Laut | Wisata Alam | `Pantai Takisung.webp` | Golden sand shoreline meeting blue sea strip, bold teal-and-orange landmark letter blocks, colorful beach umbrellas & coastal palms. | `22` |
| 77 | Pulau Samber Gelap | Kabupaten Kotabaru | Wisata Alam | `Pulau Samber Gelap.jpg` | Curved white sandbar inside deep-blue + turquoise reef lagoon, wooden jetty, white lattice lighthouse tower with domed lantern, coconut palms. | `44` |
| 20 | Alun Alun Lapangan Murjani | Kota Banjarbaru | Wisata Hiburan | `Alun Alun Lapangan Murjani.jpg` | Night-lit plaza scene (photo shows glowing *odong-odong* neon carts + umbrellas) → lively paved plaza, glowing cyan/magenta/gold festival arch & umbrella stalls. | `24` |

---

## Phase 3 — Remaining 64 Destinations (Inspect Photos Before Building)

Group by `wilayah` and inspect each destination's photo in `images/` before authoring its keyed builder or seeded terrain diorama:

- **Kota Banjarmasin** (6 remaining): #2 Wisata Susur Sungai Martapura, #3 Pasar Terapung Kuin, #4 Hutan Kota RTH Kamboja, #8 Trans Studio Mini Duta Mall, #12 Kampung Arab dan Rumah Adat Banjar Sungai Kuin *(plus #1, #7, #11 above)*
- **Kota Banjarbaru** (8 remaining): #13 Danau Seran, #14 Hutan Pinus Mentaos, #15 Kebun Raya Banua, #16 Amanah Borneo Park, #17 Alaska Park Banjarbaru, #19 Taman Van Der Pijl, #22 Bukit Kiram Park, #23 Kampung Purun
- **Kabupaten Banjar** (5 remaining): #24 Air Terjun Janda Beranak Tiga Desa Kiram, #25 Taman Hutan Raya Sultan Adam Mandiangin, #26 Taman Wisata Waterboom Pesona Modern, #29 Pulau Sirang Riam Kanan *(plus #27, #28 done)*
- **Kabupaten Barito Kuala** (5): #30 Pulau Sewangi Pulau Bakut, #31 Pulau Kaget, #32 Pulau Kembang, #33 Jejangkit Ecopark, #34 Marabahan Taman Kota
- **Kabupaten Tapin** (5): #35 Bukit Manggindang, #36 Air Terjun Lanjung Bapayung, #37 Giping Waterfall, #38 Wisata goa bramban piani tapin, #39 Bukit Piani
- **Kabupaten Hulu Sungai Selatan** (4 remaining): #41 Benteng Madang, #42 Wisata Air Panas Tanuhi, #43 Riam Hanai Waterfall, #44 Bukit Batu Langara
- **Kabupaten Hulu Sungai Tengah** (3): #45 Goa Limbuhang Haliau, #46 Riam Bajandik, #47 Manggasang
- **Kabupaten Hulu Sungai Utara** (2 remaining): #49 Danau Biru Tabur Kelua, #50 Jasmine Waterboom Amuntai
- **Kabupaten Balangan** (4): #51 Taman Hijau Balangan, #52 Wisata Sungai Maranting, #53 Air Terjun Tayak, #54 Puncak Hauk
- **Kabupaten Tabalong** (5): #55 Riam Kinarum, #56 Kawasan Wisata Liang Tapah, #57 Taman Bunga Poska, #58 Danau Tanjung Puri Indah, #59 Wisata Puncak Karamo
- **Kabupaten Tanah Laut** (8 remaining): #61 Pantai Batakan Baru, #62 Bukit Rimpi, #63 Pantai Swarangan, #64 Pantai Turki, #65 Bukit Birah, #66 Air Terjun Bajuin, #67 Taman Labirin Pelaihari, #68 RTH Kijang Mas Pelaihari
- **Kabupaten Tanah Bumbu** (7): #69 Pantai Angsana, #70 Gua Liang Bangkai, #71 Pantai Pagatan, #72 Pantai Rindu Alam, #73 Taman Edukasi Batulicin, #74 Batulicin Water Park, #75 Situs Makam Raja Pagatan
- **Kabupaten Kotabaru** (4 remaining): #76 Pantai Teluk Tamiang, #78 Pantai Gedambaan Sarang Tiung, #79 Ekowisata Hutan Meranti, #80 Goa Lowo

### Fallback Category Archetypes (for Phase 3 non-flagships)
Deterministically seeded by `nama_tempat` / `id_wisata` (variation in azimuth, foliage density, rock tiers, roof hues, boat count, water tint) so neighboring sites never look identical:
- `waterfall` / `riam` → layered cliff + vertical cyan-white cascade + plunge pool + boulders/trees
- `bukit` / `puncak` → rolling multi-ridge hills + lookout deck/gazebo + tree tufts
- `pantai` / `pulau` → sandbar + turquoise shoreline + palms + beach umbrella/pier/boat
- `danau` / `sungai` → water basin + pier/gazebo + ripples + shoreline foliage
- `gua` / `goa` → dark cave arch inside craggy karst hill + glowing entrance accent
- `hutan` / `taman` / `kebun` / `rth` → landscaped green terrace + pathway + gazebo/arch + layered trees
- `waterboom` / `water park` → pool deck + curved bright slide tower + umbrella
- `bersejarah` / `edukasi` → Banjar stilt pavilion / museum hall with heritage trim
- `hiburan` → bright faceted civic pavilion with cyan/gold trim

---

## Phase 4 — Subordinate `penginapan` Upgrades
Differentiate the 56 accommodations by `bintang_hotel` & `kategori` while staying visually subordinate to tourism landmarks:
- **High-rise Hotel (`4★` / `3★` Hotel)**: slim twin-stepped tower with subtle red-crimson parapet & vertical gold window grid.
- **Mid/Budget Hotel & Resort (`1★–2★` Hotel, Resort)**: compact stepped block with awning strip & muted crimson roof.
- **Homestay / Guesthouse / Villa / Hostel**: low cozy pitched-roof dwelling with veranda trim and warm window glow.

---

## Phase 5 & 6 — UI, Route Trail, `dev-landmarks.html`, Mobile & 60fps Audit
- Create `jelajah-banua-webgis/dev-landmarks.html` comparing all 80 landmarks (1× & 2× scale, Dark & Light, 0° & 45°) next to their `images/` photos.
- Sharpen P3R × Metaphor details in `resources/style.css` (kinetic selection/hover reticle, animated OSRM route dash/glow flow synced to Dark/Light theme, mobile `390×844` layout, keyboard focus, `prefers-reduced-motion`).
- Verify zero console errors, zero broken `images/` or `data/rute.json` paths, tilt/click accuracy, and smooth 60fps panning/tilting/rotation.
