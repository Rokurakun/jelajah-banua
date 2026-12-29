# Jelajah Banua WebGIS — Audit & Antrean Batch 3D (`3D_BACKLOG.md`)

Audit status seluruh **80 destinasi** di `layers/DestinasiWisata_3.js` terhadap `resources/viewer3d/registry.js` dan folder foto `images/`.

## Ringkasan Audit
- **Total destinasi (`DestinasiWisata_3.js`)**: **80**
- **Sudah Selesai (`bespoke` berbasis foto)**: **9**
- **Prioritas Tinggi (Bangunan / Monumen / Taman / Wahana Ikonik)**: **25** (tersisa **Batch B–G**, 4–5 destinasi per batch)
- **Prioritas Rendah (Alam / sudah layak pakai *archetype*)**: **46**
- **Audit foto `images/`**: **80/80 cocok 1:1** (**0 foto 404 / hilang**)
- **Audit file `resources/viewer3d/models/`**: **9 file aktif**, **0 duplikat / file tak terpakai** (`sabilal-muhtadin.js` & `pasar-terapung.js` lama sudah dihapus)

---

## 1. Sudah Selesai (`bespoke` — 9 Destinasi)

| FID | Destinasi | Wilayah | Kategori | Builder (`models/`) | Watermark | Foto Referensi (`images/`) |
| ---: | --- | --- | --- | --- | --- | --- |
| 6 | Patung Bekantan Siring | Kota Banjarmasin | Wisata Hiburan | `bekantan.js` | `BEKANTAN` | `Patung Bekantan Siring.jpg` |
| 10 | Masjid Bersejarah Sultan Suriansyah | Kota Banjarmasin | Wisata Religi | `masjid-sultan-suriansyah.js` | `SURIANSYAH` | `Masjid Bersejarah Sultan Suriansyah.jpg` |
| 27 | Pasar Terapung Lok Baintan | Kabupaten Banjar | Wisata Bersejarah | `pasar-terapung-lok-baintan.js` | `BAINTAN` | `Pasar Terapung Lok Baintan.jpg` |
| 3 | Pasar Terapung Kuin | Kota Banjarmasin | Wisata Bersejarah | `pasar-terapung-kuin.js` | `KUIN` | `Pasar Terapung Kuin.jpg` |
| 1 | Pasar Terapung Siring Sungai Martapura | Kota Banjarmasin | Wisata Bersejarah | `pasar-terapung-siring.js` | `TERAPUNG` | `Pasar Terapung Siring Sungai Martapura.jpg` |
| 5 | Menara Pandang Banjarmasin | Kota Banjarmasin | Wisata Hiburan | `menara-pandang-banjarmasin.js` | `MENARA` | `Menara Pandang Banjarmasin.jpg` |
| 7 | Siring Nol Kilometer Banjarmasin | Kota Banjarmasin | Wisata Hiburan | `siring-nol-kilometer.js` | `SIRING` | `Siring Nol Kilometer Banjarmasin.jpg` |
| 9 | Museum Wasaka | Kota Banjarmasin | Wisata Edukasi | `museum-wasaka.js` | `WASAKA` | `Museum Wasaka.jpg` |
| 11 | Kawasan Cagar Budaya Rumah Lanting | Kota Banjarmasin | Wisata Edukasi | `rumah-lanting.js` | `LANTING` | `Kawasan Cagar Budaya Rumah Lanting.webp` |

---

## 2. Prioritas Tinggi — Antrean Batch B–G (25 Destinasi Tersisa)

Destinasi arsitektur, monumen, cagar budaya, taman ikonik, wahana, serta landmark khusus yang siluet aslinya di `images/` berbeda jauh dari *archetype* generik.

### Batch B — Cagar Budaya, Museum, Candi & Situs Sejarah (4) *(Rekomendasi Berikutnya)*
| FID | Destinasi | Wilayah | Kategori | Saat Ini | Foto Referensi (`images/`) |
| ---: | --- | --- | --- | --- | --- |
| 21 | Museum Lambung Mangkurat | Kota Banjarbaru | Wisata Edukasi | `heritage:banjar` | `Museum Lambung Mangkurat.jpg` |
| 12 | Kampung Arab dan Rumah Adat Banjar Sungai Kuin | Kota Banjarmasin | Wisata Edukasi | `heritage:banjar` | `Kampung Arab dan Rumah Adat Banjar Sungai Kuin.png` |
| 48 | Candi Agung | Kab. Hulu Sungai Utara | Wisata Edukasi | `heritage:candi` | `Candi Agung.jpg` |
| 75 | Situs Makam Raja Pagatan | Kabupaten Tanah Bumbu | Wisata Bersejarah | `heritage:memorial` | `Situs Makam Raja Pagatan.jpg` |

### Batch C — Kastel, Benteng & Taman Kota Ikonik (4)
| FID | Destinasi | Wilayah | Kategori | Saat Ini | Foto Referensi (`images/`) |
| ---: | --- | --- | --- | --- | --- |
| 18 | Kastel D Legenda | Kota Banjarbaru | Wisata Hiburan | `heritage:castle` | `Kastel D Legenda.webp` |
| 41 | Benteng Madang | Kab. Hulu Sungai Selatan | Wisata Edukasi | `heritage:fort` | `Benteng Madang.jpg` |
| 20 | Alun Alun Lapangan Murjani | Kota Banjarbaru | Wisata Hiburan | `park:plaza` | `Alun Alun Lapangan Murjani.jpg` |
| 19 | Taman Van Der Pijl | Kota Banjarbaru | Wisata Hiburan | `park:garden` | `Taman Van Der Pijl.jpg` |

### Batch D — Edukasi, Hiburan & Taman Tematik (5)
| FID | Destinasi | Wilayah | Kategori | Saat Ini | Foto Referensi (`images/`) |
| ---: | --- | --- | --- | --- | --- |
| 23 | Kampung Purun | Kota Banjarbaru | Wisata Edukasi | `heritage:banjar` | `Kampung Purun.jpg` |
| 8 | Trans Studio Mini Duta Mall | Kota Banjarmasin | Wisata Hiburan | `park:pavilion` | `Trans Studio Mini Duta Mall.webp` |
| 17 | Alaska Park Banjarbaru | Kota Banjarbaru | Wisata Hiburan | `park:pavilion` | `Alaska Park Banjarbaru.jpg` |
| 16 | Amanah Borneo Park | Kota Banjarbaru | Wisata Hiburan | `park:garden` | `Amanah Borneo Park.jpg` |
| 15 | Kebun Raya Banua | Kota Banjarbaru | Wisata Alam | `park:garden` | `Kebun Raya Banua.jpg` |

### Batch E — Waterpark & Taman Labirin (4)
| FID | Destinasi | Wilayah | Kategori | Saat Ini | Foto Referensi (`images/`) |
| ---: | --- | --- | --- | --- | --- |
| 26 | Taman Wisata Waterboom Pesona Modern | Kabupaten Banjar | Wisata Hiburan | `park:waterpark` | `Taman Wisata Waterboom Pesona Modern.jpg` |
| 50 | Jasmine Waterboom Amuntai | Kab. Hulu Sungai Utara | Wisata Hiburan | `park:waterpark` | `Jasmine Waterboom Amuntai.jpg` |
| 74 | Batulicin Water Park | Kabupaten Tanah Bumbu | Wisata Hiburan | `park:waterpark` | `Batulicin Water Park.jpg` |
| 67 | Taman Labirin Pelaihari | Kabupaten Tanah Laut | Wisata Alam | `park:maze` | `Taman Labirin Pelaihari.webp` |

### Batch F — RTH, Ecopark & Taman Publik Daerah (4)
| FID | Destinasi | Wilayah | Kategori | Saat Ini | Foto Referensi (`images/`) |
| ---: | --- | --- | --- | --- | --- |
| 4 | Hutan Kota RTH Kamboja | Kota Banjarmasin | Wisata Alam | `park:garden` | `Hutan Kota RTH Kamboja.jpg` |
| 33 | Jejangkit Ecopark | Kabupaten Barito Kuala | Wisata Hiburan | `park:garden` | `Jejangkit Ecopark.jpg` |
| 34 | Marabahan Taman Kota | Kabupaten Barito Kuala | Wisata Hiburan | `park:plaza` | `Marabahan Taman Kota.jpg` |
| 73 | Taman Edukasi Batulicin | Kabupaten Tanah Bumbu | Wisata Hiburan | `park:plaza` | `Taman Edukasi Batulicin.jpg` |

### Batch G — Taman Publik Tambahan & Mercusuar Pulau (4)
| FID | Destinasi | Wilayah | Kategori | Saat Ini | Foto Referensi (`images/`) |
| ---: | --- | --- | --- | --- | --- |
| 51 | Taman Hijau Balangan | Kabupaten Balangan | Wisata Alam | `park:garden` | `Taman Hijau Balangan.jpg` |
| 57 | Taman Bunga Poska | Kabupaten Tabalong | Wisata Alam | `park:garden` | `Taman Bunga Poska.webp` |
| 68 | RTH Kijang Mas Pelaihari | Kabupaten Tanah Laut | Wisata Alam | `park:garden` | `RTH Kijang Mas Pelaihari.jpg` |
| 77 | Pulau Samber Gelap | Kabupaten Kotabaru | Wisata Alam | `coastal:island` | `Pulau Samber Gelap.jpg` *(memiliki mercusuar)* |

---

## 3. Prioritas Rendah — Alam / Layak *Archetype* (46 Destinasi)

Sementara sudah memadai menggunakan *archetype* masing-masing. Beberapa destinasi ikonik (seperti `#40 Air Terjun Haratai Loksado`, `#28 Bukit Matang Kaladan`, dan `#60 Pantai Takisung`) dapat di-upgrade belakangan sebagai *bonus polish* setelah Batch A–G selesai.

| FID | Destinasi | Wilayah | Archetype Saat Ini | Foto Referensi (`images/`) |
| ---: | --- | --- | --- | --- |
| 2 | Wisata Susur Sungai Martapura | Kota Banjarmasin | `waterfront:river` | `Wisata Susur Sungai Martapura.jpg` |
| 13 | Danau Seran | Kota Banjarbaru | `waterfront:lake` | `Danau Seran.webp` |
| 14 | Hutan Pinus Mentaos | Kota Banjarbaru | `mountain:pine` | `Hutan Pinus Mentaos.jpg` |
| 22 | Bukit Kiram Park | Kota Banjarbaru | `mountain:hill` | `Bukit Kiram Park.jpg` |
| 24 | Air Terjun Janda Beranak Tiga Desa Kiram | Kabupaten Banjar | `waterfall:triple` | `Air Terjun Janda Beranak Tiga Desa Kiram.jpg` |
| 25 | Taman Hutan Raya Sultan Adam Mandiangin | Kabupaten Banjar | `mountain:peak` | `Taman Hutan Raya Sultan Adam Mandiangin.jpg` |
| 28 | Bukit Matang Kaladan | Kabupaten Banjar | `mountain:peak` | `Bukit Matang Kaladan.jpg` |
| 29 | Pulau Sirang Riam Kanan | Kabupaten Banjar | `coastal:island` | `Pulau Sirang Riam Kanan.jpg` |
| 30 | Pulau Sewangi Pulau Bakut | Kabupaten Barito Kuala | `coastal:island` | `Pulau Sewangi Pulau Bakut.jpg` |
| 31 | Pulau Kaget | Kabupaten Barito Kuala | `coastal:island` | `Pulau Kaget.jpg` |
| 32 | Pulau Kembang | Kabupaten Barito Kuala | `coastal:island` | `Pulau Kembang.jpg` |
| 35 | Bukit Manggindang | Kabupaten Tapin | `mountain:hill` | `Bukit Manggindang.webp` |
| 36 | Air Terjun Lanjung Bapayung | Kabupaten Tapin | `waterfall:tall` | `Air Terjun Lanjung Bapayung.jpg` |
| 37 | Giping Waterfall | Kabupaten Tapin | `waterfall:cascade` | `Giping Waterfall.jpg` |
| 38 | Wisata goa bramban piani tapin | Kabupaten Tapin | `mountain:cave` | `Wisata goa bramban piani tapin.jpg` |
| 39 | Bukit Piani | Kabupaten Tapin | `mountain:hill` | `Bukit Piani.png` |
| 40 | Air Terjun Haratai Loksado | Kab. Hulu Sungai Selatan | `waterfall:tiered` | `Air Terjun Haratai Loksado.webp` *(ada jembatan putih di foto)* |
| 42 | Wisata Air Panas Tanuhi | Kab. Hulu Sungai Selatan | `waterfront:hotspring` | `Wisata Air Panas Tanuhi.jpg` |
| 43 | Riam Hanai Waterfall | Kab. Hulu Sungai Selatan | `waterfall:tiered` | `Riam Hanai Waterfall.webp` |
| 44 | Bukit Batu Langara | Kab. Hulu Sungai Selatan | `mountain:peak` | `Bukit Batu Langara.jpg` |
| 45 | Goa Limbuhang Haliau | Kab. Hulu Sungai Tengah | `mountain:cave` | `Goa Limbuhang Haliau.png` |
| 46 | Riam Bajandik | Kab. Hulu Sungai Tengah | `waterfall:cascade` | `Riam Bajandik.jpg` |
| 47 | Manggasang | Kab. Hulu Sungai Tengah | `waterfront:river` | `Manggasang.jpg` |
| 49 | Danau Biru Tabur Kelua | Kab. Hulu Sungai Utara | `waterfront:lake-blue` | `Danau Biru Tabur Kelua.jpg` |
| 52 | Wisata Sungai Maranting | Kabupaten Balangan | `waterfront:river` | `Wisata Sungai Maranting.webp` |
| 53 | Air Terjun Tayak | Kabupaten Balangan | `waterfall:tall` | `Air Terjun Tayak.jpg` |
| 54 | Puncak Hauk | Kabupaten Balangan | `mountain:peak` | `Puncak Hauk.webp` |
| 55 | Riam Kinarum | Kabupaten Tabalong | `waterfall:cascade` | `Riam Kinarum.jpg` |
| 56 | Kawasan Wisata Liang Tapah | Kabupaten Tabalong | `mountain:cave` | `Kawasan Wisata Liang Tapah.webp` |
| 58 | Danau Tanjung Puri Indah | Kabupaten Tabalong | `waterfront:lake` | `Danau Tanjung Puri Indah.webp` |
| 59 | Wisata Puncak Karamo | Kabupaten Tabalong | `mountain:peak` | `Wisata Puncak Karamo.jpg` |
| 60 | Pantai Takisung | Kabupaten Tanah Laut | `coastal:beach` | `Pantai Takisung.webp` |
| 61 | Pantai Batakan Baru | Kabupaten Tanah Laut | `coastal:beach` | `Pantai Batakan Baru.jpg` |
| 62 | Bukit Rimpi | Kabupaten Tanah Laut | `mountain:savanna` | `Bukit Rimpi.jpg` |
| 63 | Pantai Swarangan | Kabupaten Tanah Laut | `coastal:beach` | `Pantai Swarangan.jpg` |
| 64 | Pantai Turki | Kabupaten Tanah Laut | `coastal:beach` | `Pantai Turki.jpg` |
| 65 | Bukit Birah | Kabupaten Tanah Laut | `mountain:hill` | `Bukit Birah.webp` |
| 66 | Air Terjun Bajuin | Kabupaten Tanah Laut | `waterfall:tiered` | `Air Terjun Bajuin.jpg` |
| 69 | Pantai Angsana | Kabupaten Tanah Bumbu | `coastal:beach` | `Pantai Angsana.jpg` |
| 70 | Gua Liang Bangkai | Kabupaten Tanah Bumbu | `mountain:cave` | `Gua Liang Bangkai.webp` |
| 71 | Pantai Pagatan | Kabupaten Tanah Bumbu | `coastal:beach` | `Pantai Pagatan.jpg` |
| 72 | Pantai Rindu Alam | Kabupaten Tanah Bumbu | `coastal:beach` | `Pantai Rindu Alam.jpg` |
| 76 | Pantai Teluk Tamiang | Kabupaten Kotabaru | `coastal:beach` | `Pantai Teluk Tamiang.jpg` |
| 78 | Pantai Gedambaan Sarang Tiung | Kabupaten Kotabaru | `coastal:beach` | `Pantai Gedambaan Sarang Tiung.webp` |
| 79 | Ekowisata Hutan Meranti | Kabupaten Kotabaru | `mountain:forest` | `Ekowisata Hutan Meranti.jpg` |
| 80 | Goa Lowo | Kabupaten Kotabaru | `mountain:cave` | `Goa Lowo.jpg` |

---

## Catatan Temuan Audit
- **Foto hilang / 404**: **Tidak ada** (`80/80` file di `images/` cocok persis dengan `nama_tempat` di `DestinasiWisata_3.js`).
- **File model 3D tidak terpakai / duplikat**: **Tidak ada** (`sabilal-muhtadin.js` dan `pasar-terapung.js` lama sudah bersih dihapus).
- **Catatan `registry.js`**: entri fallback `sabilal-muhtadin` sudah tidak ada; seluruh 9 file di `models/` aktif terpakai.
