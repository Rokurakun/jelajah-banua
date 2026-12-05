# Jelajah Banua – WebGIS Wisata \& Penginapan Kalimantan Selatan

WebGIS interaktif untuk menjelajahi **80 destinasi wisata** dan **56 penginapan**
di Provinsi Kalimantan Selatan, lengkap dengan batas kabupaten/kota, foto
destinasi, informasi tiket/jam operasional, dan rute dari penginapan ke
destinasi terdekat.



🌐 **Demo (Vercel):** https://jelajah-banua.vercel.app/

**Mata kuliah:** Geoinformatika · **Kelompok:** 11



|Nama|NIM|Peran|
|-|-|-|
|Dillon Riffa Harits|2510817210009|Research Data, GIS \& WebGIS Developer|
|Muhammad Rizky Ramadhani|2510817210004|Research Data \& Documentation Specialist|

## 

## Fitur

* Peta interaktif berbasis OpenLayers.
* Layer: batas kabupaten/kota, destinasi wisata, penginapan, masking area luar Kalsel.
* Popup informasi + foto setiap destinasi.
* Rute jalan penginapan → destinasi.
* Pencarian lokasi dan layer switcher.

## 

## Struktur Repository

```
jelajah-banua/
├── jelajah-banua-qgis/
│   ├── jelajah-banua.qgz              # Project QGIS
│   └── data/
│       ├── raw/                       # Data mentah
│       │   ├── Data\_Wisata\_dan\_Penginapan\_Kalsel.xlsx
│       │   └── data\_batas\_wilayah/    # Shapefile batas administrasi per kab/kota
│       └── processed/
│           ├── kalsel.gpkg            # GeoPackage (database spasial)
│           └── \*.csv                  # Data wisata \& penginapan (hasil olahan)
└── jelajah-banua-webgis/
    ├── index.html                     # Halaman utama WebGIS
    ├── layers/                        # Data layer (GeoJSON dalam .js)
    ├── styles/                        # Style \& legenda layer
    ├── resources/                     # Library (OpenLayers, dll) \& script.js / style.css
    ├── images/                        # Foto destinasi
    ├── webfonts/
    ├── data/rute.json                 # Hasil perhitungan rute
    └── scripts/buat\_rute.py           # Script pengolahan data (hitung rute)
```

## 

## Database / Skema (kalsel.gpkg, EPSG:4326)

|Layer|Jumlah|Kolom utama|
|-|-|-|
|`wisata`|80|id\_wisata, wilayah, nama\_tempat, kategori, alamat, latitude, longitude, HTM (Rp), jam\_operasional (WITA), penginapan\_1, penginapan\_2|
|`penginapan`|56|id\_penginapan, nama\_penginapan, alamat, kategori, bintang\_hotel, latitude, longitude, rating|
|`batas\_wilayah`|13|NAMOBJ, WADMKK, WADMPR, LUASWH, dst.|
|`masking`|1|geometri penutup area di luar Kalsel|

## 

## Sumber Data

* Data wisata \& penginapan: dikumpulkan manual (`Data\_Wisata\_dan\_Penginapan\_Kalsel.xlsx`).
* Batas administrasi: *(isi sumber, mis. Badan Informasi Geospasial / RBI skala 1:50.000)*.
* Basemap: © OpenStreetMap contributors.
* Rute: OSRM public demo server (`router.project-osrm.org`).

## 

## Cara Menjalankan

### 1\. Unduh repository (Download ZIP atau clone)

```bash
git clone https://github.com/<username>/<nama-repo>.git
cd <nama-repo>
```

### 2\. Jalankan WebGIS

Versi online bisa langsung dibuka lewat link demo di atas. Untuk menjalankan secara lokal:

Browser membatasi pembukaan file lokal, jadi jalankan lewat web server sederhana:

```bash
cd jelajah-banua-webgis
python -m http.server 8000
```

Buka **http://localhost:8000** di browser. (Butuh internet untuk basemap OSM.)

### 3\. (Opsional) Hitung ulang rute

```bash
cd jelajah-banua-webgis
python scripts/buat\_rute.py
```

Script membaca `layers/DestinasiWisata\_3.js` \& `layers/Penginapan\_4.js`, meminta
rute ke OSRM, lalu menyimpan ke `data/rute.json`. Rute yang sudah ada dilewati,
jadi aman diulang bila ada yang gagal.

### 4\. (Opsional) Buka project QGIS

Buka `jelajah-banua-qgis/jelajah-banua.qgz` di QGIS 3.x. Layer terhubung ke
`data/processed/kalsel.gpkg` lewat path relatif.

## 

## Requirements

Lihat [`requirements.txt`](requirements.txt). Singkatnya: Python 3.8+ tanpa paket
tambahan, QGIS 3.x (opsional), dan browser modern.

## 

## API Key / Credential

Project ini **tidak memakai API key atau password**. Seluruh layanan eksternal
(OpenStreetMap, OSRM) bersifat publik. Tidak ada file `.env` yang diperlukan.

## 

## Lisensi \& Atribusi

Data © kontributor OpenStreetMap (ODbL). Library: OpenLayers, qgis2web, Font Awesome,
dll. mengikuti lisensi masing-masing.

