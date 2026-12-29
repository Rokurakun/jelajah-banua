/**
 * Jelajah Banua — 3D Viewer Registry (Zero-Three.js ES Module)
 * Single source of truth used by both `resources/script.js` (button gating & metadata)
 * and `resources/viewer3d.js` (lazy dynamic loading of bespoke & archetype builders).
 *
 * IMPORTANT: Never import 'three' at top level in this file so the initial map page
 * keeps 0 static Three.js imports until the user clicks "LIHAT 3D".
 */

const normalizeName = raw => String(raw || '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

const slugify = raw => normalizeName(raw)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const WATERMARK_STOPWORDS = new Set([
    'wisata', 'objek', 'kawasan', 'taman', 'pantai', 'pulau', 'bukit', 'gunung',
    'puncak', 'air', 'terjun', 'waterfall', 'riam', 'goa', 'gua', 'danau', 'sungai',
    'hutan', 'kota', 'kabupaten', 'banjarmasin', 'banjarbaru', 'pelaihari', 'desa',
    'kec', 'kecamatan', 'masjid', 'raya', 'bersejarah', 'cagar', 'budaya', 'situs',
    'makam', 'museum', 'pasar', 'terapung', 'siring', 'alun', 'lapangan', 'rth',
    'ekowisata', 'kampung', 'rumah', 'adat', 'banjar', 'indah', 'baru', 'park',
    'water', 'waterboom', 'park', 'studio', 'mini', 'duta', 'mall', 'edukasi',
    'dan', 'di', 'ke', 'dari', 'panas', 'bunga', 'hijau', 'susur', 'teluk', 'patung',
    'menara', 'pandang', 'nol', 'kilometer', 'tabur', 'baintan', 'sultan'
]);

/**
 * Extract a short monumental 1-word uppercase watermark (4-11 chars preferred).
 */
export function extractWatermark(name, explicit) {
    if (explicit) return String(explicit).toUpperCase().trim();
    const cleaned = String(name || '')
        .replace(/[^a-zA-Z0-9\s]/g, ' ')
        .trim();
    const tokens = cleaned.split(/\s+/).filter(Boolean);
    if (!tokens.length) return 'BANUA';

    // Prefer the most iconic non-stopword token (length 4..11)
    const meaningful = tokens.filter(t => !WATERMARK_STOPWORDS.has(t.toLowerCase()));
    if (meaningful.length) {
        const best = meaningful.find(t => t.length >= 4 && t.length <= 10)
            || meaningful.sort((a, b) => b.length - a.length)[0];
        return best.toUpperCase().slice(0, 11);
    }
    return tokens[tokens.length - 1].toUpperCase().slice(0, 11);
}

/**
 * Exact bespoke hero entries (keyed by normalized destination name).
 */
const BESPOKE_ENTRIES = {
    'patung bekantan siring': {
        id: 'patung-bekantan',
        type: 'bespoke',
        builderKey: 'bekantan',
        watermark: 'BEKANTAN',
        subtitleOverride: 'Siring Sungai Martapura, Banjarmasin',
        titleOverride: 'Patung Bekantan',
        camera: {
            target: [0, 0.65, -0.35],
            distanceScale: 1.0
        }
    },
    'patung bekantan': {
        id: 'patung-bekantan',
        type: 'bespoke',
        builderKey: 'bekantan',
        watermark: 'BEKANTAN',
        subtitleOverride: 'Siring Sungai Martapura, Banjarmasin',
        titleOverride: 'Patung Bekantan',
        camera: {
            target: [0, 0.65, -0.35],
            distanceScale: 1.0
        }
    },
    'pasar terapung siring sungai martapura': {
        id: 'pasar-terapung-siring',
        type: 'bespoke',
        builderKey: 'pasar-terapung-siring',
        watermark: 'TERAPUNG',
        subtitleOverride: 'Siring Sungai Martapura, Banjarmasin',
        camera: {
            target: [0, 0.85, -0.15],
            distanceScale: 1.12
        }
    },
    'pasar terapung kuin': {
        id: 'pasar-terapung-kuin',
        type: 'bespoke',
        builderKey: 'pasar-terapung-kuin',
        watermark: 'KUIN',
        subtitleOverride: 'Muara Sungai Kuin, Kota Banjarmasin',
        camera: {
            target: [0, 0.42, -0.05],
            distanceScale: 1.04
        }
    },
    'pasar terapung lok baintan': {
        id: 'pasar-terapung-lok-baintan',
        type: 'bespoke',
        builderKey: 'pasar-terapung-lok-baintan',
        watermark: 'BAINTAN',
        subtitleOverride: 'Sungai Martapura, Kabupaten Banjar',
        camera: {
            target: [0, 0.55, -0.25],
            distanceScale: 1.06
        }
    },
    'masjid bersejarah sultan suriansyah': {
        id: 'masjid-sultan-suriansyah',
        type: 'bespoke',
        builderKey: 'masjid-sultan-suriansyah',
        watermark: 'SURIANSYAH',
        subtitleOverride: 'Kuin Utara, Kota Banjarmasin · Wisata Religi',
        camera: {
            target: [0, 1.15, -0.15],
            distanceScale: 1.10
        }
    },
    'menara pandang banjarmasin': {
        id: 'menara-pandang-banjarmasin',
        type: 'bespoke',
        builderKey: 'menara-pandang-banjarmasin',
        watermark: 'MENARA',
        subtitleOverride: 'Siring Sungai Martapura, Kota Banjarmasin',
        camera: {
            target: [0, 1.45, -0.15],
            distanceScale: 1.18
        }
    },
    'siring nol kilometer banjarmasin': {
        id: 'siring-nol-kilometer',
        type: 'bespoke',
        builderKey: 'siring-nol-kilometer',
        watermark: 'SIRING',
        subtitleOverride: 'Taman Siring 0 KM, Kota Banjarmasin',
        camera: {
            target: [0, 1.08, -0.25],
            distanceScale: 1.08
        }
    },
    'museum wasaka': {
        id: 'museum-wasaka',
        type: 'bespoke',
        builderKey: 'museum-wasaka',
        watermark: 'WASAKA',
        subtitleOverride: 'Sungai Jingah, Kota Banjarmasin · Wisata Edukasi',
        camera: {
            target: [0, 1.05, -0.15],
            distanceScale: 1.12
        }
    },
    'kawasan cagar budaya rumah lanting': {
        id: 'rumah-lanting',
        type: 'bespoke',
        builderKey: 'rumah-lanting',
        watermark: 'LANTING',
        subtitleOverride: 'Sungai Martapura, Kota Banjarmasin · Cagar Budaya',
        camera: {
            target: [0, 0.95, -0.10],
            distanceScale: 1.08
        }
    }
};

/**
 * Curated watermark & variant overrides for the 80 dataset destinations
 * so every monumental backdrop word stays crisp, iconic, and short.
 */
const DESTINATION_OVERRIDES = {
    'wisata susur sungai martapura': { watermark: 'MARTAPURA', archetype: 'waterfront', variant: 'river' },
    'hutan kota rth kamboja': { watermark: 'KAMBOJA', archetype: 'park', variant: 'garden' },
    'trans studio mini duta mall': { watermark: 'STUDIO', archetype: 'park', variant: 'pavilion' },
    'kampung arab dan rumah adat banjar sungai kuin': { watermark: 'BANJAR', archetype: 'heritage', variant: 'banjar' },
    'danau seran': { watermark: 'SERAN', archetype: 'waterfront', variant: 'lake' },
    'hutan pinus mentaos': { watermark: 'MENTAOS', archetype: 'mountain', variant: 'pine' },
    'kebun raya banua': { watermark: 'BANUA', archetype: 'park', variant: 'garden' },
    'amanah borneo park': { watermark: 'BORNEO', archetype: 'park', variant: 'garden' },
    'alaska park banjarbaru': { watermark: 'ALASKA', archetype: 'park', variant: 'pavilion' },
    'kastel d legenda': { watermark: 'LEGENDA', archetype: 'heritage', variant: 'castle' },
    'taman van der pijl': { watermark: 'PIJL', archetype: 'park', variant: 'garden' },
    'alun alun lapangan murjani': { watermark: 'MURJANI', archetype: 'park', variant: 'plaza' },
    'museum lambung mangkurat': { watermark: 'MANGKURAT', archetype: 'heritage', variant: 'banjar' },
    'bukit kiram park': { watermark: 'KIRAM', archetype: 'mountain', variant: 'hill' },
    'kampung purun': { watermark: 'PURUN', archetype: 'heritage', variant: 'banjar' },
    'air terjun janda beranak tiga desa kiram': { watermark: 'KIRAM', archetype: 'waterfall', variant: 'triple' },
    'taman hutan raya sultan adam mandiangin': { watermark: 'MANDIANGIN', archetype: 'mountain', variant: 'peak' },
    'taman wisata waterboom pesona modern': { watermark: 'PESONA', archetype: 'park', variant: 'waterpark' },
    'bukit matang kaladan': { watermark: 'KALADAN', archetype: 'mountain', variant: 'peak' },
    'pulau sirang riam kanan': { watermark: 'SIRANG', archetype: 'coastal', variant: 'island' },
    'pulau sewangi pulau bakut': { watermark: 'BAKUT', archetype: 'coastal', variant: 'island' },
    'pulau kaget': { watermark: 'KAGET', archetype: 'coastal', variant: 'island' },
    'pulau kembang': { watermark: 'KEMBANG', archetype: 'coastal', variant: 'island' },
    'jejangkit ecopark': { watermark: 'JEJANGKIT', archetype: 'park', variant: 'garden' },
    'marabahan taman kota': { watermark: 'MARABAHAN', archetype: 'park', variant: 'plaza' },
    'bukit manggindang': { watermark: 'MANGGINDANG', archetype: 'mountain', variant: 'hill' },
    'air terjun lanjung bapayung': { watermark: 'BAPAYUNG', archetype: 'waterfall', variant: 'tall' },
    'giping waterfall': { watermark: 'GIPING', archetype: 'waterfall', variant: 'cascade' },
    'wisata goa bramban piani tapin': { watermark: 'BRAMBAN', archetype: 'mountain', variant: 'cave' },
    'bukit piani': { watermark: 'PIANI', archetype: 'mountain', variant: 'hill' },
    'air terjun haratai loksado': { watermark: 'LOKSADO', archetype: 'waterfall', variant: 'tiered' },
    'benteng madang': { watermark: 'MADANG', archetype: 'heritage', variant: 'fort' },
    'wisata air panas tanuhi': { watermark: 'TANUHI', archetype: 'waterfront', variant: 'hotspring' },
    'riam hanai waterfall': { watermark: 'HANAI', archetype: 'waterfall', variant: 'tiered' },
    'bukit batu langara': { watermark: 'LANGARA', archetype: 'mountain', variant: 'peak' },
    'goa limbuhang haliau': { watermark: 'HALIAU', archetype: 'mountain', variant: 'cave' },
    'riam bajandik': { watermark: 'BAJANDIK', archetype: 'waterfall', variant: 'cascade' },
    'manggasang': { watermark: 'MANGGASANG', archetype: 'waterfront', variant: 'river' },
    'candi agung': { watermark: 'CANDI', archetype: 'heritage', variant: 'candi' },
    'danau biru tabur kelua': { watermark: 'KELUA', archetype: 'waterfront', variant: 'lake-blue' },
    'jasmine waterboom amuntai': { watermark: 'JASMINE', archetype: 'park', variant: 'waterpark' },
    'taman hijau balangan': { watermark: 'BALANGAN', archetype: 'park', variant: 'garden' },
    'wisata sungai maranting': { watermark: 'MARANTING', archetype: 'waterfront', variant: 'river' },
    'air terjun tayak': { watermark: 'TAYAK', archetype: 'waterfall', variant: 'tall' },
    'puncak hauk': { watermark: 'HAUK', archetype: 'mountain', variant: 'peak' },
    'riam kinarum': { watermark: 'KINARUM', archetype: 'waterfall', variant: 'cascade' },
    'kawasan wisata liang tapah': { watermark: 'TAPAH', archetype: 'mountain', variant: 'cave' },
    'taman bunga poska': { watermark: 'POSKA', archetype: 'park', variant: 'garden' },
    'danau tanjung puri indah': { watermark: 'TABALONG', archetype: 'waterfront', variant: 'lake' },
    'wisata puncak karamo': { watermark: 'KARAMO', archetype: 'mountain', variant: 'peak' },
    'pantai takisung': { watermark: 'TAKISUNG', archetype: 'coastal', variant: 'beach' },
    'pantai batakan baru': { watermark: 'BATAKAN', archetype: 'coastal', variant: 'beach' },
    'bukit rimpi': { watermark: 'RIMPI', archetype: 'mountain', variant: 'savanna' },
    'pantai swarangan': { watermark: 'SWARANGAN', archetype: 'coastal', variant: 'beach' },
    'pantai turki': { watermark: 'TURKI', archetype: 'coastal', variant: 'beach' },
    'bukit birah': { watermark: 'BIRAH', archetype: 'mountain', variant: 'hill' },
    'air terjun bajuin': { watermark: 'BAJUIN', archetype: 'waterfall', variant: 'tiered' },
    'taman labirin pelaihari': { watermark: 'LABIRIN', archetype: 'park', variant: 'maze' },
    'rth kijang mas pelaihari': { watermark: 'KIJANG', archetype: 'park', variant: 'garden' },
    'pantai angsana': { watermark: 'ANGSANA', archetype: 'coastal', variant: 'beach' },
    'gua liang bangkai': { watermark: 'BANGKAI', archetype: 'mountain', variant: 'cave' },
    'pantai pagatan': { watermark: 'PAGATAN', archetype: 'coastal', variant: 'beach' },
    'pantai rindu alam': { watermark: 'RINDU', archetype: 'coastal', variant: 'beach' },
    'taman edukasi batulicin': { watermark: 'BATULICIN', archetype: 'park', variant: 'plaza' },
    'batulicin water park': { watermark: 'WATERPARK', archetype: 'park', variant: 'waterpark' },
    'situs makam raja pagatan': { watermark: 'PAGATAN', archetype: 'heritage', variant: 'memorial' },
    'pantai teluk tamiang': { watermark: 'TAMIANG', archetype: 'coastal', variant: 'beach' },
    'pulau samber gelap': { watermark: 'SAMBER', archetype: 'coastal', variant: 'island' },
    'pantai gedambaan sarang tiung': { watermark: 'GEDAMBAAN', archetype: 'coastal', variant: 'beach' },
    'ekowisata hutan meranti': { watermark: 'MERANTI', archetype: 'mountain', variant: 'forest' },
    'goa lowo': { watermark: 'LOWO', archetype: 'mountain', variant: 'cave' }
};

/**
 * Fallback keyword classifier for any future/unlisted destination in the GeoJSON.
 */
function classifyByKeywords(normName, normCat) {
    if (/air terjun|waterfall|\briam\b/.test(normName)) {
        return { archetype: 'waterfall', variant: 'tiered' };
    }
    if (/pantai|pulau|teluk|mercusuar/.test(normName)) {
        return { archetype: 'coastal', variant: /pulau/.test(normName) ? 'island' : 'beach' };
    }
    if (/danau|sungai|susur|siring|dermaga|lanting|air panas/.test(normName)) {
        if (/danau/.test(normName)) return { archetype: 'waterfront', variant: 'lake' };
        if (/lanting/.test(normName)) return { archetype: 'waterfront', variant: 'lanting' };
        if (/air panas/.test(normName)) return { archetype: 'waterfront', variant: 'hotspring' };
        return { archetype: 'waterfront', variant: 'river' };
    }
    if (/gunung|bukit|puncak|\bgua\b|\bgoa\b|liang|tahura|hutan meranti|hutan pinus/.test(normName)) {
        if (/\bgua\b|\bgoa\b|liang/.test(normName)) return { archetype: 'mountain', variant: 'cave' };
        if (/pinus/.test(normName)) return { archetype: 'mountain', variant: 'pine' };
        if (/hutan/.test(normName)) return { archetype: 'mountain', variant: 'forest' };
        return { archetype: 'mountain', variant: /puncak/.test(normName) ? 'peak' : 'hill' };
    }
    if (/masjid|candi|museum|benteng|makam|keraton|kastel|cagar budaya|kampung|religi/.test(normName) || /religi/.test(normCat)) {
        if (/masjid/.test(normName)) return { archetype: 'heritage', variant: 'mosque' };
        if (/candi/.test(normName)) return { archetype: 'heritage', variant: 'candi' };
        if (/benteng/.test(normName)) return { archetype: 'heritage', variant: 'fort' };
        if (/makam/.test(normName)) return { archetype: 'heritage', variant: 'memorial' };
        if (/kastel/.test(normName)) return { archetype: 'heritage', variant: 'castle' };
        return { archetype: 'heritage', variant: 'banjar' };
    }
    if (/menara/.test(normName)) return { archetype: 'park', variant: 'tower' };
    if (/waterboom|water park/.test(normName)) return { archetype: 'park', variant: 'waterpark' };
    if (/labirin/.test(normName)) return { archetype: 'park', variant: 'maze' };
    if (/alun|lapangan/.test(normName)) return { archetype: 'park', variant: 'plaza' };
    if (/taman|rth|kebun|ecopark|hutan kota|park|studio/.test(normName)) {
        return { archetype: 'park', variant: 'garden' };
    }
    if (/bersejarah|edukasi/.test(normCat)) return { archetype: 'heritage', variant: 'banjar' };
    if (/hiburan/.test(normCat)) return { archetype: 'park', variant: 'plaza' };
    if (/alam/.test(normCat)) return { archetype: 'mountain', variant: 'hill' };
    return null;
}

const ARCHETYPE_CAMERA = {
    waterfront: { target: [0, 0.35, -0.10], distanceScale: 1.0 },
    waterfall:  { target: [0, 0.95, -0.25], distanceScale: 1.08 },
    mountain:   { target: [0, 0.85, -0.15], distanceScale: 1.06 },
    coastal:    { target: [0, 0.42, -0.05], distanceScale: 1.02 },
    heritage:   { target: [0, 0.92, -0.15], distanceScale: 1.04 },
    park:       { target: [0, 0.60, -0.05], distanceScale: 1.02 }
};

/**
 * Dynamic ES Module loaders — each module is fetched ONLY when requested.
 */
const BUILDER_LOADERS = {
    'bekantan': () => import('./models/bekantan.js?v=1'),
    'pasar-terapung-siring': () => import('./models/pasar-terapung-siring.js?v=2'),
    'pasar-terapung-kuin': () => import('./models/pasar-terapung-kuin.js?v=2'),
    'pasar-terapung-lok-baintan': () => import('./models/pasar-terapung-lok-baintan.js?v=2'),
    'masjid-sultan-suriansyah': () => import('./models/masjid-sultan-suriansyah.js?v=2'),
    'menara-pandang-banjarmasin': () => import('./models/menara-pandang-banjarmasin.js?v=1'),
    'siring-nol-kilometer': () => import('./models/siring-nol-kilometer.js?v=1'),
    'museum-wasaka': () => import('./models/museum-wasaka.js?v=1'),
    'rumah-lanting': () => import('./models/rumah-lanting.js?v=1'),
    'waterfront': () => import('./archetypes/waterfront.js?v=1'),
    'waterfall': () => import('./archetypes/waterfall.js?v=1'),
    'mountain': () => import('./archetypes/mountain.js?v=1'),
    'coastal': () => import('./archetypes/coastal.js?v=1'),
    'heritage': () => import('./archetypes/heritage.js?v=1'),
    'park': () => import('./archetypes/park.js?v=1')
};

function readFeatureProps(input) {
    if (!input) return { nama: '', wilayah: '', kategori: '' };
    if (typeof input === 'string') return { nama: input, wilayah: '', kategori: '' };
    if (typeof input.get === 'function') {
        return {
            nama: input.get('nama_tempat') || input.get('nama') || '',
            wilayah: input.get('wilayah') || '',
            kategori: input.get('kategori') || ''
        };
    }
    const p = input.properties || input;
    return {
        nama: p.nama_tempat || p.nama || '',
        wilayah: p.wilayah || '',
        kategori: p.kategori || ''
    };
}

function buildSubtitle(props, override) {
    if (override) return override;
    const parts = [];
    if (props.wilayah) parts.push(String(props.wilayah).trim());
    if (props.kategori) parts.push(String(props.kategori).trim());
    return parts.join(' · ') || 'Kalimantan Selatan';
}

/**
 * Resolve a GeoJSON/OpenLayers feature or destination name string into a full 3D config.
 * Returns `null` if no valid bespoke model or archetype applies (guarantees zero dead buttons).
 */
export function get3DConfig(featureOrName) {
    const props = readFeatureProps(featureOrName);
    const rawName = String(props.nama || '').replace(/\s+/g, ' ').trim();
    if (!rawName) return null;

    const normName = normalizeName(rawName);
    const slug = slugify(rawName);
    const normCat = normalizeName(props.kategori);

    // 1. Check bespoke hero registry
    const bespoke = BESPOKE_ENTRIES[normName] || BESPOKE_ENTRIES[slug.replace(/-/g, ' ')];
    if (bespoke && BUILDER_LOADERS[bespoke.builderKey]) {
        return {
            id: bespoke.id || slug,
            slug,
            type: 'bespoke',
            builderKey: bespoke.builderKey,
            variant: bespoke.variant || 'default',
            title: bespoke.titleOverride || rawName,
            subtitle: buildSubtitle(props, bespoke.subtitleOverride),
            watermark: extractWatermark(rawName, bespoke.watermark),
            kategori: props.kategori || '',
            wilayah: props.wilayah || '',
            camera: bespoke.camera || { target: [0, 0.65, -0.35], distanceScale: 1.0 }
        };
    }

    // 2. Check curated dataset overrides
    const override = DESTINATION_OVERRIDES[normName];
    if (override && BUILDER_LOADERS[override.archetype]) {
        const cam = ARCHETYPE_CAMERA[override.archetype] || { target: [0, 0.65, -0.15], distanceScale: 1.0 };
        return {
            id: slug,
            slug,
            type: 'archetype',
            builderKey: override.archetype,
            archetype: override.archetype,
            variant: override.variant || 'default',
            title: rawName,
            subtitle: buildSubtitle(props),
            watermark: extractWatermark(rawName, override.watermark),
            kategori: props.kategori || '',
            wilayah: props.wilayah || '',
            camera: override.camera || cam
        };
    }

    // 3. Fallback automatic keyword classification
    const auto = classifyByKeywords(normName, normCat);
    if (auto && BUILDER_LOADERS[auto.archetype]) {
        const cam = ARCHETYPE_CAMERA[auto.archetype] || { target: [0, 0.65, -0.15], distanceScale: 1.0 };
        return {
            id: slug,
            slug,
            type: 'archetype',
            builderKey: auto.archetype,
            archetype: auto.archetype,
            variant: auto.variant || 'default',
            title: rawName,
            subtitle: buildSubtitle(props),
            watermark: extractWatermark(rawName),
            kategori: props.kategori || '',
            wilayah: props.wilayah || '',
            camera: cam
        };
    }

    return null;
}

/**
 * Check synchronously whether a feature has a valid 3D diorama entry.
 */
export function has3DConfig(featureOrName) {
    return Boolean(get3DConfig(featureOrName));
}

/**
 * Lazily load the builder function for a resolved config.
 */
export async function load3DBuilder(config) {
    if (!config || !config.builderKey) {
        throw new Error('Konfigurasi model 3D tidak valid.');
    }
    const loader = BUILDER_LOADERS[config.builderKey];
    if (!loader) {
        throw new Error(`Builder 3D "${config.builderKey}" tidak ditemukan.`);
    }
    const mod = await loader();
    if (typeof mod.buildModel !== 'function') {
        throw new Error(`Modul 3D "${config.builderKey}" tidak mengekspor buildModel().`);
    }
    return mod.buildModel;
}

export function listBespokeEntries() {
    return [
        get3DConfig('Patung Bekantan Siring'),
        get3DConfig('Masjid Bersejarah Sultan Suriansyah'),
        get3DConfig('Pasar Terapung Lok Baintan'),
        get3DConfig('Pasar Terapung Kuin'),
        get3DConfig('Pasar Terapung Siring Sungai Martapura'),
        get3DConfig('Menara Pandang Banjarmasin'),
        get3DConfig('Siring Nol Kilometer Banjarmasin'),
        get3DConfig('Museum Wasaka'),
        get3DConfig('Kawasan Cagar Budaya Rumah Lanting')
    ].filter(Boolean);
}

export const REGISTRY_VERSION = '2.1.0';
