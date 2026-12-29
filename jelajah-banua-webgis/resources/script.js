window.addEventListener('load', function () {
    if (typeof map === 'undefined') return;

    const view = map.getView();
    const isMobile = () => window.innerWidth <= 640;
    const isCompact = () => window.innerWidth <= 1060 || window.innerHeight <= 520;
    const stripTags = s => String(s || '').replace(/<[^>]*>/g, '').trim();
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));

    // ===== TEMA TERANG / GELAP =====
    const th = () => document.documentElement.dataset.theme === 'light'
        ? {
            cyan: '#0e7490', cyanFill: 'rgba(14,116,144,0.12)', cyanFill2: 'rgba(14,116,144,0.22)',
            accent: '#e11d48', accentFill: 'rgba(225,29,72,0.22)',
            gold: '#b45309',
            labelBg: 'rgba(255,255,255,0.96)', labelInk: '#0f172a',
            routeCasing: 'rgba(255,255,255,0.94)', routeDash: '#0e7490',
            veil: 'rgba(229,233,239,0.72)', wall: '#94a3b8', shadow: 'rgba(15,23,42,0.22)',
            haloOuter: 'rgba(14,116,144,0.14)', haloInner: 'rgba(14,116,144,0.42)',
            borderStroke: 'rgba(15,23,42,0.45)', roadCasing: '#cbd5e1', roadCore: '#94a3b8'
        }
        : {
            cyan: '#00e5ff', cyanFill: 'rgba(0,229,255,0.10)', cyanFill2: 'rgba(0,229,255,0.25)',
            accent: '#ff2a5f', accentFill: 'rgba(255,42,95,0.25)',
            gold: '#f5c542',
            labelBg: 'rgba(9,13,22,0.94)', labelInk: '#f8fafc',
            routeCasing: 'rgba(9,13,22,0.90)', routeDash: '#f5c542',
            veil: 'rgba(9,13,22,0.72)', wall: '#0f3a4a', shadow: 'rgba(0,229,255,0.16)',
            haloOuter: 'rgba(0,229,255,0.16)', haloInner: 'rgba(0,229,255,0.48)',
            borderStroke: 'rgba(255,255,255,0.35)', roadCasing: '#060911', roadCore: '#26354d'
        };

    (function rm(coll) {
        coll.getArray().slice().forEach(function (l) {
            if (l.getLayers) rm(l.getLayers());
            else if (l instanceof ol.layer.Tile) coll.remove(l);
        });
    })(map.getLayers());

    // 1. DETEKSI LAYER
    let boundaryLayer = null, wisataLayer = null, penginapanLayer = null;
    map.getLayers().forEach(function (lyr) {
        const t = stripTags(lyr.get('title')).toLowerCase();
        if (t.includes('batas') || t.includes('kabupaten')) boundaryLayer = lyr;
        else if (t.includes('wisata')) wisataLayer = lyr;
        else if (t.includes('penginapan')) penginapanLayer = lyr;
    });
    if (!boundaryLayer || !wisataLayer || !penginapanLayer) {
        console.warn('Layer batas/wisata/penginapan belum terdeteksi', boundaryLayer, wisataLayer, penginapanLayer);
        return;
    }

    [boundaryLayer, wisataLayer, penginapanLayer].forEach(l => l.set('interactive', false));

    function srcOf(l) { const s = l.getSource(); return s.getSource ? s.getSource() : s; }

    // ===== ROTASI KAMERA =====
    function upDelta(d) {
        const r = view.getRotation() || 0;
        return [-d * Math.sin(r), d * Math.cos(r)];
    }
    function upPoint(c, d) { const u = upDelta(d); return [c[0] + u[0], c[1] + u[1]]; }
    function spinPt(p, c) {
        const r = view.getRotation() || 0, s = Math.sin(r), k = Math.cos(r), dx = p[0] - c[0], dy = p[1] - c[1];
        return [c[0] + dx * k - dy * s, c[1] + dx * s + dy * k];
    }
    function spinAbout(g, c) { const r = view.getRotation() || 0; if (r) g.rotate(r, c); return g; }

    wisataLayer.setZIndex(100);
    penginapanLayer.setZIndex(100);

    const wisataFeats = srcOf(wisataLayer).getFeatures();
    const inapFeats = srcOf(penginapanLayer).getFeatures();

    // 1B. DARATAN & BATAS WILAYAH KALIMANTAN SELATAN
    const kalselExtent = ol.extent.createEmpty();
    srcOf(boundaryLayer).getFeatures().forEach(f => ol.extent.extend(kalselExtent, f.getGeometry().getExtent()));

    const landShadowLayer = new ol.layer.Vector({
        source: srcOf(boundaryLayer),
        map: map,
        zIndex: 5,
        style: () => {
            const tiltBoost = 1 + (currentTiltDeg / 46) * 2.2;
            const T = th();
            return [
                // Wide coastal halo glow framing Kalimantan Selatan off the graticule sea
                new ol.style.Style({
                    stroke: new ol.style.Stroke({ color: T.haloOuter, width: 13, lineJoin: 'round', lineCap: 'round' })
                }),
                new ol.style.Style({
                    stroke: new ol.style.Stroke({ color: T.haloInner, width: 3.2, lineJoin: 'round', lineCap: 'round' })
                }),
                // Original tilted landmass drop shadow
                new ol.style.Style({
                    geometry: f => {
                        const g = f.getGeometry().clone();
                        const u = upDelta(-view.getResolution() * 8 * tiltBoost); g.translate(u[0], u[1]);
                        return g;
                    },
                    fill: new ol.style.Fill({ color: T.shadow })
                })
            ];
        }
    });

    // Inject subtle cartographic sea backdrop (graticule grid, compass arcs, paper/ink grain) behind map layers
    const mapTargetEl = map.getTargetElement();
    if (mapTargetEl && !document.getElementById('banua-sea-backdrop')) {
        const seaBg = document.createElement('div');
        seaBg.id = 'banua-sea-backdrop';
        seaBg.setAttribute('aria-hidden', 'true');
        seaBg.innerHTML =
            '<div class="bsb-grid"></div>' +
            '<svg class="bsb-arc bsb-arc-tl" viewBox="0 0 240 240" fill="none" stroke="currentColor">' +
                '<circle cx="0" cy="0" r="190" stroke-width="0.8" stroke-dasharray="5 7"/>' +
                '<circle cx="0" cy="0" r="145" stroke-width="1"/>' +
                '<circle cx="0" cy="0" r="95" stroke-width="0.6"/>' +
                '<line x1="0" y1="0" x2="210" y2="85" stroke-width="0.6"/>' +
                '<line x1="0" y1="0" x2="85" y2="210" stroke-width="0.6"/>' +
            '</svg>' +
            '<svg class="bsb-arc bsb-arc-br" viewBox="0 0 260 260" fill="none" stroke="currentColor">' +
                '<circle cx="260" cy="260" r="215" stroke-width="0.9" stroke-dasharray="4 6"/>' +
                '<circle cx="260" cy="260" r="165" stroke-width="1.1"/>' +
                '<circle cx="260" cy="260" r="110" stroke-width="0.6"/>' +
                '<line x1="260" y1="260" x2="55" y2="170" stroke-width="0.6"/>' +
                '<line x1="260" y1="260" x2="170" y2="55" stroke-width="0.6"/>' +
            '</svg>' +
            '<div class="bsb-grain"></div>';
        mapTargetEl.insertBefore(seaBg, mapTargetEl.firstChild);
    }

    const origBoundaryStyle = boundaryLayer.getStyle();
    const fallbackPalette = [
        '#164e63', '#1e3a8a', '#312e81', '#4c1d95', '#701a75', '#831843',
        '#7f1d1d', '#7c2d12', '#713f12', '#365314', '#14532d', '#134e4a', '#1e293b'
    ];
    boundaryLayer.setZIndex(10);
    boundaryLayer.setOpacity(1);
    boundaryLayer.setStyle(function (f, res) {
        const raw = typeof origBoundaryStyle === 'function' ? origBoundaryStyle(f, res) : origBoundaryStyle;
        const arr = [].concat(raw).filter(Boolean);
        if (arr.length) {
            return arr.map(s => {
                const c = s.clone();
                if (c.getStroke()) {
                    c.getStroke().setColor(th().borderStroke);
                    c.getStroke().setWidth(1.5);
                } else {
                    c.setStroke(new ol.style.Stroke({ color: th().borderStroke, width: 1.5 }));
                }
                return c;
            });
        }
        const name = String(f.get('WADMKK') || f.get('NAMOBJ') || '');
        const idx = Math.abs(name.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % fallbackPalette.length;
        return new ol.style.Style({
            fill: new ol.style.Fill({ color: fallbackPalette[idx] }),
            stroke: new ol.style.Stroke({ color: th().borderStroke, width: 1.5 })
        });
    });

    const panMargin = Math.max(ol.extent.getWidth(kalselExtent), ol.extent.getHeight(kalselExtent)) * 0.45;
    const boundedExtent = ol.extent.buffer(kalselExtent, panMargin);
    view.on('change:center', function () {
        const c = view.getCenter();
        if (!c || ol.extent.containsCoordinate(boundedExtent, c)) return;
        const clamped = [
            Math.max(boundedExtent[0], Math.min(boundedExtent[2], c[0])),
            Math.max(boundedExtent[1], Math.min(boundedExtent[3], c[1]))
        ];
        if (clamped[0] !== c[0] || clamped[1] !== c[1]) view.setCenter(clamped);
    });

    const initialCenter = view.getCenter();
    const initialZoom = view.getZoom();

    // 1C. ENGINE KAMERA 2.5D DYNAMIC TILT
    const mapEl = map.getTargetElement();
    const layersEl = mapEl ? mapEl.querySelector('.ol-layers') : null;
    if (mapEl) {
        mapEl.style.perspective = '1200px';
        mapEl.style.overflow = 'hidden';
    }
    if (layersEl) {
        layersEl.style.transformOrigin = '50% 68%';
        layersEl.style.transition = 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)';
        layersEl.style.willChange = 'transform';
    }

    const POINT_ZOOM = 14.0;
    const MULTI_ZOOM = 14.6;

    let currentTiltDeg = 0;
    const tiltUnflatten = () => 1 / Math.max(0.55, Math.cos((currentTiltDeg * Math.PI) / 180));

    function tiltParams(z) {
        const t = Math.max(0, Math.min(1, (z - 9.6) / 3.9));
        const e = t * t * (3 - 2 * t);
        const deg = e * 42;
        return { deg: deg, k: 1 + e * 0.32, c: Math.cos(deg * Math.PI / 180), ty: e * -0.04 };
    }

    function updateCameraTilt() {
        const tp = tiltParams(view.getZoom() || initialZoom);
        currentTiltDeg = tp.deg;
        if (layersEl) {
            layersEl.style.transform = tp.deg > 0.2
                ? 'matrix(' + tp.k.toFixed(4) + ',0,0,' + (tp.k * tp.c).toFixed(4) + ',0,' + (tp.ty * layersEl.offsetHeight).toFixed(1) + ')'
                : 'none';
        }
        landShadowLayer.changed();
        buildingLayer.changed();
        wisataLayer.changed();
        penginapanLayer.changed();
    }
    view.on('change:resolution', updateCameraTilt);

    function unflatStyles(raw) {
        const uf = tiltUnflatten();
        if (uf <= 1.02) return raw;
        const fix = o => {
            if (!o || !o.setScale) return;
            const cur = o.getScale();
            const sx = Array.isArray(cur) ? cur[0] : (cur || 1);
            const sy = Array.isArray(cur) ? cur[1] : (cur || 1);
            o.setScale([sx, sy * uf]);
        };
        return [].concat(raw).filter(Boolean).map(s => {
            const c = s.clone();
            fix(c.getImage && c.getImage());
            fix(c.getText && c.getText());
            return c;
        });
    }

    function screenToLocal(px) {
        if (!layersEl) return px;
        const tf = window.getComputedStyle(layersEl).transform;
        if (!tf || tf === 'none') return px;
        const m = new DOMMatrix(tf);
        const ox = layersEl.offsetWidth * 0.5, oy = layersEl.offsetHeight * 0.68;
        const sx = px[0] - ox - m.e, sy = px[1] - oy - m.f;
        const det = m.a * m.d - m.b * m.c;
        if (Math.abs(det) < 1e-6) return px;
        return [ox + (m.d * sx - m.c * sy) / det, oy + (m.a * sy - m.b * sx) / det];
    }

    const origGetEventPixel = map.getEventPixel.bind(map);
    map.getEventPixel = evt => screenToLocal(origGetEventPixel(evt));

    function fitTilted(ext, o) {
        const pad = o.padding, size = map.getSize();
        const aw = Math.max(60, size[0] - pad[1] - pad[3]);
        const ah = Math.max(60, size[1] - pad[0] - pad[2]);
        const ew = ext[2] - ext[0], eh = ext[3] - ext[1];
        const rr = view.getRotation() || 0, rc = Math.abs(Math.cos(rr)), rs = Math.abs(Math.sin(rr));
        const w = ew * rc + eh * rs, h = ew * rs + eh * rc;
        const maxZ = Math.min(o.maxZoom == null ? 20 : o.maxZoom, view.getMaxZoom());
        const fits = z => {
            const res = view.getResolutionForZoom(z), tp = tiltParams(z);
            return (w / res) * tp.k <= aw && (h / res) * tp.k * tp.c <= ah;
        };
        let z = maxZ;
        if (!fits(z)) {
            let lo = 0, hi = maxZ;
            for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
            z = lo;
        }
        const res = view.getResolutionForZoom(z), tp = tiltParams(z);
        const W = size[0], H = size[1], ox = W * 0.5, oy = H * 0.68;
        const tx = pad[3] + aw / 2, ty = pad[0] + ah / 2;
        const lx = ox + (tx - ox) / tp.k;
        const ly = oy + (ty - oy - tp.ty * H) / (tp.k * tp.c);
        const ce = [(ext[0] + ext[2]) / 2, (ext[1] + ext[3]) / 2];
        view.animate({
            center: (function () {
                const dx = lx - W / 2, dy = ly - H / 2, r = view.getRotation() || 0, cs = Math.cos(r), sn = Math.sin(r);
                return [ce[0] - res * (dx * cs + dy * sn), ce[1] - res * (dx * sn - dy * cs)];
            })(),
            resolution: res,
            duration: o.duration || 0
        });
    }

    // 2. STATE & HELPER DATA
    const state = { region: 'ALL', cat: 'ALL', q: '' };
    let selected = null;

    const catOf = f => String(f.get('kategori') || '').trim();

    function pick(f, re) {
        const keys = Object.keys(f.getProperties());
        for (let i = 0; i < keys.length; i++) {
            const k = keys[i];
            if (k === 'geometry' || !re.test(k)) continue;
            const v = f.get(k);
            if (v !== null && v !== undefined && String(v).trim() !== '') return v;
        }
        return '';
    }

    function fmtHtm(v) {
        if (v === '') return '';
        const s = String(v).trim();
        if (/^\d+$/.test(s)) return +s === 0 ? 'Gratis' : 'Rp' + (+s).toLocaleString('id-ID');
        return s;
    }

    function stars(v) {
        const n = parseFloat(v);
        if (isNaN(n) || n < 1 || n > 5) return esc(v);
        return '★'.repeat(Math.round(n));
    }

    const regionFeats = {};
    srcOf(boundaryLayer).getFeatures().forEach(function (f) {
        const n = f.get('WADMKK') || f.get('NAMOBJ');
        if (n) (regionFeats[n] = regionFeats[n] || []).push(f);
    });
    const regionNames = Object.keys(regionFeats).sort();

    const regionOf = new Map();
    wisataFeats.concat(inapFeats).forEach(function (f) {
        const c = f.getGeometry().getCoordinates();
        const hit = regionNames.find(n => regionFeats[n].some(r => r.getGeometry().intersectsCoordinate(c)));
        regionOf.set(f, hit || null);
    });
    const inRegion = (f, name) => name === 'ALL' || regionOf.get(f) === name;

    // 2B. BANGUNAN 2.5D DI ATAS DARATAN PETA (DI BAWAH IKON PIN ASLI)
    const LMK = window.BanuaLandmarks;
    const B_MIN_ZOOM = 14;
    const INAP_FULL_ZOOM = 16;
    const ICON_FLOAT = 14;
    let dockMode = 'ALL';

    const isInapSubordinatePad = () => dockMode === 'ALL' && (view.getZoom() || 0) < INAP_FULL_ZOOM;
    const isSelectedOrRouteFeat = (sf, kind) => {
        if (!selected || !sf) return false;
        if (selected.kind === kind && selected.f === sf) return true;
        if (selected.kind === 'wisata' && kind === 'inap' && selected.nearby) {
            return selected.nearby.some(n => n.feat === sf);
        }
        return false;
    };
    const lmkOptsFor = (kind, forced) => (kind === 'inap' && !forced) ? { subordinatePad: isInapSubordinatePad() } : null;

    const bTypeOf = (f, kind) => {
        const forced = isSelectedOrRouteFeat(f, kind);
        return LMK ? LMK.getKeyOf(f, kind, lmkOptsFor(kind, forced)) : (kind === 'inap' ? 'inap' : null);
    };
    function getBuildingHeight(feature, kind, forced) {
        if (!feature) return 0;
        const isF = forced != null ? forced : (typeof feature === 'object' ? isSelectedOrRouteFeat(feature, kind) : false);
        if (LMK) return LMK.getBuildingHeight(feature, kind, lmkOptsFor(kind, isF));
        const bt = typeof feature === 'string' ? feature : bTypeOf(feature, kind);
        return ({ inap: 27, religi: 26, budaya: 17, wisata: 18 })[bt] || 0;
    }
    function bScale(res, forceShow) {
        const z = view.getZoom() || 0;
        if (z < B_MIN_ZOOM && forceShow) {
            return res * 1.05 / tiltParams(z).k;
        }
        const d = Math.max(0, z - B_MIN_ZOOM);
        const grow = Math.min(1, 0.5 + d);
        const px = Math.min(1.7, 1.0 + d * 0.35);
        return res * px * grow / tiltParams(z).k;
    }
    function liftFor(featureOrKey, kind, res, forceShow) {
        const z = view.getZoom() || 0;
        if (!featureOrKey || (z < B_MIN_ZOOM && !forceShow)) return 0;
        const h = getBuildingHeight(featureOrKey, kind, forceShow);
        if (!h) return 0;
        const k = tiltParams(z).k;
        return (h * bScale(res, forceShow) + ICON_FLOAT * res / k) * tiltUnflatten();
    }
    function visualCenter(c, featureOrKey, kind, res, forceShow) {
        if (!LMK || ((view.getZoom() || 0) < B_MIN_ZOOM && !forceShow)) return c;
        const off = LMK.getVisualOffset(featureOrKey, kind);
        if (!off || (!off.dx && !off.dy)) return c;
        const S = bScale(res, forceShow);
        return spinPt([c[0] + off.dx * S, c[1] + off.dy * S], c);
    }

    const bTypeAt = new Map();
    const featAt = new Map();
    const buildingFeats = [];
    wisataFeats.forEach(f => {
        const bType = bTypeOf(f, 'wisata');
        if (!bType) return;
        const c = f.getGeometry().getCoordinates();
        const k = 'w' + c.join(',');
        bTypeAt.set(k, bType);
        featAt.set(k, f);
        buildingFeats.push(new ol.Feature({ geometry: new ol.geom.Point(c), bType, kind: 'wisata', src: f }));
    });
    inapFeats.forEach(f => {
        const c = f.getGeometry().getCoordinates();
        const k = 'i' + c.join(',');
        const bt = LMK ? LMK.getKeyOf(f, 'inap') : 'inap';
        bTypeAt.set(k, bt);
        featAt.set(k, f);
        buildingFeats.push(new ol.Feature({
            geometry: new ol.geom.Point(c),
            bType: bt,
            kind: 'inap',
            src: f
        }));
    });

    const isoPoly = pts => new ol.geom.Polygon([[...pts, pts[0]]]);
    function isoBox(cx, cy, z0, w, d, h) {
        const kx = w * 0.866, ky = w * 0.5;
        const lx = d * 0.866, ly = d * 0.5;
        const B = [cx, cy + z0];
        const L = [cx - lx, cy + ly + z0];
        const R = [cx + kx, cy + ky + z0];
        const T = [cx + kx - lx, cy + ky + ly + z0];
        const Bh = [B[0], B[1] + h], Lh = [L[0], L[1] + h], Rh = [R[0], R[1] + h], Th = [T[0], T[1] + h];
        return {
            shadow: isoPoly([[B[0] + h * 0.6, B[1] - h * 0.2], [R[0] + h * 0.7, R[1] - h * 0.2], [T[0] + h * 0.5, T[1] - h * 0.1], R, B]),
            left:   isoPoly([B, L, Lh, Bh]),
            right:  isoPoly([B, R, Rh, Bh]),
            top:    isoPoly([Bh, Lh, Th, Rh]),
            pts:    { B, L, R, T, Bh, Lh, Rh, Th, cx, cy, z0, h, w, d }
        };
    }

    const buildingLayer = new ol.layer.Vector({
        source: new ol.source.Vector({ features: buildingFeats }),
        map: map,
        zIndex: 16,
        renderOrder: function (a, b) {
            const fa = isSelectedOrRouteFeat(a.get('src'), a.get('kind')) ? 1 : (a.get('kind') === 'inap' && isInapSubordinatePad() ? -1 : 0);
            const fb = isSelectedOrRouteFeat(b.get('src'), b.get('kind')) ? 1 : (b.get('kind') === 'inap' && isInapSubordinatePad() ? -1 : 0);
            if (fa !== fb) return fa - fb;
            const r = view.getRotation() || 0, ux = -Math.sin(r), uy = Math.cos(r);
            const ca = a.getGeometry().getCoordinates(), cb = b.getGeometry().getCoordinates();
            return (cb[0] * ux + cb[1] * uy) - (ca[0] * ux + ca[1] * uy);
        },
        style: function (f, res) {
            const z = view.getZoom() || 0;
            const sf = f.get('src');
            const kind = f.get('kind');
            const forced = isSelectedOrRouteFeat(sf, kind);
            if (z < B_MIN_ZOOM && !forced) return null;
            if (!forced) {
                if (kind === 'inap') {
                    if (!penginapanLayer.getVisible()) return null;
                } else if (!wisataLayer.getVisible() || (sf && state.cat !== 'ALL' && catOf(sf) !== state.cat)) return null;
            }

            const S = bScale(res, forced);
            const uf = tiltUnflatten();
            const isLight = document.documentElement.dataset.theme === 'light';
            const type = (kind === 'inap' && LMK)
                ? LMK.getKeyOf(sf, 'inap', lmkOptsFor('inap', forced))
                : f.get('bType');
            const [cx, cy] = f.getGeometry().getCoordinates();

            if (LMK) {
                return LMK.renderLandmark(type, {
                    cx, cy, S, uf, rot: view.getRotation() || 0,
                    isLight, spinPt, spinAbout, isoPoly, isoBox
                }, sf);
            }
            return null;
        }
    });

    const origWisataStyle = wisataLayer.getStyle();
    const origInapStyle = penginapanLayer.getStyle();
    const CLUSTER_DIST = 38;
    const CLUSTER_OFF_ZOOM = B_MIN_ZOOM;

    const wisataShown = new ol.source.Vector();
    const inapShown = new ol.source.Vector({ features: inapFeats.slice() });
    const wisataCluster = new ol.source.Cluster({ distance: CLUSTER_DIST, source: wisataShown });
    const inapCluster = new ol.source.Cluster({ distance: CLUSTER_DIST, source: inapShown });

    function applyCatFilter() {
        wisataShown.clear();
        wisataShown.addFeatures(wisataFeats.filter(f => state.cat === 'ALL' || catOf(f) === state.cat));
        buildingLayer.changed();
    }
    applyCatFilter();
    wisataLayer.setSource(wisataCluster);
    penginapanLayer.setSource(inapCluster);
    wisataLayer.on('change:visible', () => buildingLayer.changed());
    penginapanLayer.on('change:visible', () => buildingLayer.changed());

    const bubbleCache = {};
    function bubble(n, stroke) {
        const isLight = document.documentElement.dataset.theme === 'light';
        const key = (isLight ? 'L' : 'D') + n + stroke;
        return bubbleCache[key] || (bubbleCache[key] = new ol.style.Style({
            image: new ol.style.Circle({
                radius: 12 + Math.min(8, Math.floor(n / 3)),
                fill: new ol.style.Fill({ color: isLight ? 'rgba(255,255,255,0.95)' : 'rgba(9,13,22,0.92)' }),
                stroke: new ol.style.Stroke({ color: stroke, width: 3 })
            }),
            text: new ol.style.Text({
                text: String(n),
                font: '700 12px "Chakra Petch", sans-serif',
                fill: new ol.style.Fill({ color: isLight ? '#0f172a' : '#f8fafc' })
            })
        }));
    }
    function clusterStyleFor(orig, stroke) {
        const draw = (f, res) => {
            const raw = typeof orig === 'function' ? orig(f, res) : orig;
            const uf = tiltUnflatten();
            if (uf <= 1.02) return raw;
            return [].concat(raw).filter(Boolean).map(s => {
                const c = s.clone();
                const img = c.getImage && c.getImage();
                if (img && img.setScale) {
                    const cur = img.getScale();
                    const sx = Array.isArray(cur) ? cur[0] : (cur || 1);
                    const sy = Array.isArray(cur) ? cur[1] : (cur || 1);
                    img.setScale([sx, sy * uf]);
                }
                return c;
            });
        };
        return function (f, res) {
            const inner = f.get('features');
            if (!inner) return draw(f, res);
            if (inner.length === 1) return draw(inner[0], res);
            return unflatStyles(bubble(inner.length, stroke));
        };
    }
    const hitFillCache = new ol.style.Fill({ color: 'rgba(0,0,0,0.004)' });
    const liftedStyle = (base, kind) => function (f, res) {
        const inner = f.get('features');
        if (!inner || inner.length !== 1) return base(f, res);
        const srcF = inner[0];
        const z = view.getZoom() || 0;
        // Zoom >= 14: 2.5D buildings are shown, so hide floating SVG pins by default!
        // Keep an invisible hit-target circle anchored at the building center so clicks/hovers stay exact.
        if (z >= B_MIN_ZOOM) {
            const c = srcF.getGeometry().getCoordinates();
            const vc = visualCenter(c, srcF, kind, res);
            const hLift = kind === 'inap' && isInapSubordinatePad() ? 0 : getBuildingHeight(srcF, kind) * 0.42 * bScale(res) * tiltUnflatten();
            const hitPt = new ol.geom.Point(upPoint(vc, hLift));
            const hitR = kind === 'inap' ? (isInapSubordinatePad() ? 10 : 14) : 18;
            return new ol.style.Style({
                geometry: hitPt,
                image: new ol.style.Circle({ radius: hitR, fill: hitFillCache })
            });
        }
        return base(f, res);
    };
    wisataLayer.setStyle(liftedStyle(clusterStyleFor(origWisataStyle, '#00e5ff'), 'wisata'));
    penginapanLayer.setStyle(liftedStyle(clusterStyleFor(origInapStyle, '#ff2a5f'), 'inap'));

    function syncCluster() {
        const d = view.getZoom() >= CLUSTER_OFF_ZOOM ? 1 : CLUSTER_DIST;
        [wisataCluster, inapCluster].forEach(s => { if (s.getDistance() !== d) s.setDistance(d); });
    }
    view.on('change:resolution', syncCluster);
    syncCluster();

    // 3. BANGUN ELEMEN UI
    const leftCol = document.createElement('div');
    leftCol.id = 'banua-left-col';
    leftCol.innerHTML = `
        <div class="banua-title-card">
            <span class="banua-sub">Kalimantan Selatan // WebGIS</span>
            <h1 class="banua-main-title">Jelajah Banua</h1>
        </div>
        <div id="banua-detail"></div>
        <div class="banua-hint"><b>PETUNJUK</b>Klik titik wisata di peta atau pilih dari daftar untuk melihat detail. Klik wilayah untuk memperbesarnya.</div>
    `;
    document.body.appendChild(leftCol);
    const detailEl = document.getElementById('banua-detail');

    const MENUS = [
        { id: 'explore', icon: 'fa-compass', label: 'Jelajah', title: 'JELAJAHI' },
        { id: 'layers', icon: 'fa-clone', label: 'Layer', title: 'LAYER PETA' },
        { id: 'legend', icon: 'fa-list', label: 'Legenda', title: 'LEGENDA' },
        { id: 'about', icon: 'fa-info-circle', label: 'Tentang', title: 'TENTANG' }
    ];

    const rightCol = document.createElement('div');
    rightCol.id = 'banua-right-col';
    rightCol.innerHTML = `
        <div id="banua-info-panel">
            <div class="banua-panel-head"><span id="banua-panel-title"></span></div>
            <div class="banua-pane" id="banua-pane-explore">
                <div class="banua-search" id="banua-search-wrap">
                    <i class="fas fa-search"></i>
                    <input type="text" id="banua-search" placeholder="Cari destinasi wisata..." autocomplete="off" spellcheck="false" aria-label="Cari destinasi wisata">
                    <button id="banua-search-x" type="button" title="Hapus pencarian" aria-label="Hapus pencarian">✕</button>
                </div>
                <div class="banua-field">
                    <span class="banua-filter-label">WILAYAH //</span>
                    <select id="banua-region-select" aria-label="Filter wilayah"><option value="ALL">Seluruh Kalimantan Selatan</option></select>
                </div>
                <div class="banua-chips" id="banua-chips"></div>
                <div class="banua-stats">
                    <div><b id="banua-n-wisata">0</b><span>Wisata</span></div>
                    <div><b id="banua-n-inap">0</b><span>Penginapan</span></div>
                </div>
                <div class="banua-panel-sub" id="banua-sub-label">DAFTAR DESTINASI</div>
                <ul class="banua-list" id="banua-list"></ul>
            </div>
            <div class="banua-pane" id="banua-pane-layers"></div>
            <div class="banua-pane" id="banua-pane-legend"></div>
            <div class="banua-pane" id="banua-pane-about">
                <div class="banua-about-card">
                    <span class="banua-lay-group">Profil Proyek</span>
                    <h3>Jelajah Banua WebGIS</h3>
                    <p>Peta interaktif destinasi wisata dan penginapan di Kalimantan Selatan, lengkap dengan harga tiket, jam buka, dan rute jalan OSRM ke dua penginapan terdekat.</p>
                    <dl class="banua-meta banua-about-dl">
                        <dt>Kelompok</dt><dd>ReBanua</dd>
                        <dt>Anggota</dt><dd>Dillon Riffa Harits<br>Muhammad Rizky Ramadhani</dd>
                        <dt>Mata Kuliah</dt><dd>Geoinformatika</dd>
                        <dt>Dosen</dt><dd>Erika Maulidya, S.Kom., M.Kom.</dd>
                        <dt>Asisten</dt><dd>Muhammad Ryan Rizky Rahmadi, S.Kom.</dd>
                    </dl>
                    <span class="banua-lay-group">Sumber Data</span>
                    <ul class="banua-about-src">
                        <li>Batas Kabupaten/Kota: RBI BIG via <a href="https://www.indonesia-geospasial.com/2020/01/shp-rbi-provinsi-kalimantan-selatan.html" target="_blank" rel="noopener noreferrer">Indonesia Geospasial</a></li>
                        <li>Rute jalan: <a href="https://project-osrm.org" target="_blank" rel="noopener">OSRM</a> &amp; &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></li>
                        <li>Dibangun dengan QGIS &amp; OpenLayers.</li>
                    </ul>
                    <button class="banua-about-open-btn" id="banua-reopen-landing" type="button">Buka Layar Pembuka ↗</button>
                </div>
            </div>
        </div>
        <div id="banua-rail">
            ${MENUS.map(m => '<button class="banua-rail-btn" type="button" data-menu="' + m.id + '" title="' + m.title + '" aria-label="' + m.title + '"><i class="fas ' + m.icon + '"></i><span>' + m.label + '</span></button>').join('')}
        </div>
    `;
    document.body.appendChild(rightCol);

    const legend = document.createElement('div');
    legend.id = 'banua-legend';
    legend.innerHTML = `
        <div class="banua-legend-head"><span>LEGENDA</span><span class="banua-caret">▾</span></div>
        <div class="banua-legend-body" id="banua-legend-body"></div>
    `;
    document.body.appendChild(legend);
    legend.querySelector('.banua-legend-head').addEventListener('click', () => legend.classList.toggle('collapsed'));

    const panel = document.getElementById('banua-info-panel');
    const rail = document.getElementById('banua-rail');
    const regionSelect = document.getElementById('banua-region-select');
    const chipsEl = document.getElementById('banua-chips');
    const listEl = document.getElementById('banua-list');

    function buildLayerPane() {
        const pane = document.getElementById('banua-pane-layers');
        const bases = [], overs = [];
        (function walk(coll) {
            coll.forEach(function (l) {
                if (l.getLayers) { walk(l.getLayers()); return; }
                if (!stripTags(l.get('title'))) return;
                (l.get('type') === 'base' || l instanceof ol.layer.Tile ? bases : overs).push(l);
            });
        })(map.getLayers());

        const layerName = l => stripTags(String(l.get('title') || '').split(/<br\s*\/?>/i)[0]);
        function item(l, type) {
            const label = document.createElement('label');
            label.className = 'banua-lay-item';
            const inp = document.createElement('input');
            inp.type = type;
            if (type === 'radio') inp.name = 'banua-base';
            inp.checked = l.getVisible();
            const span = document.createElement('span');
            span.textContent = layerName(l);
            label.appendChild(inp);
            label.appendChild(span);
            inp.addEventListener('change', function () {
                if (type === 'radio') bases.forEach(b => b.setVisible(b === l));
                else l.setVisible(inp.checked);
            });
            l.on('change:visible', function () { inp.checked = l.getVisible(); });
            return label;
        }
        function group(text) {
            const h = document.createElement('div');
            h.className = 'banua-lay-group';
            h.textContent = text;
            pane.appendChild(h);
        }

        if (overs.length) { group('Lapisan data'); overs.slice().reverse().forEach(l => pane.appendChild(item(l, 'checkbox'))); }
        if (bases.length) { group('Peta dasar'); bases.forEach(l => pane.appendChild(item(l, 'radio'))); }
    }
    buildLayerPane();

    const ind = document.createElement('div');
    ind.className = 'banua-rail-ind';
    rail.prepend(ind);
    function moveInd() {
        const b = rail.querySelector('.banua-rail-btn.active');
        if (!b) return;
        leftCol.classList.toggle('under-panel', isCompact() && !panel.classList.contains('collapsed'));
        const isClosed = panel.classList.contains('collapsed');
        ind.style.width = (isClosed && !isMobile() ? 6 : b.offsetWidth) + 'px';
        ind.style.height = (isClosed && isMobile() ? 5 : b.offsetHeight) + 'px';
        ind.style.transform = 'translate(' +
            (isClosed && !isMobile() ? (b.offsetWidth - 6) : b.offsetLeft) + 'px,' +
            (isClosed && isMobile() ? (b.offsetHeight - 5) : b.offsetTop) + 'px)';
    }
    function triggerPanelPulse() {
        panel.classList.remove('opening');
        void panel.offsetWidth;
        panel.classList.add('opening');
    }
    window.addEventListener('resize', moveInd);
    let currentMenu = null;
    function updateHead() {
        const m = MENUS.find(x => x.id === currentMenu);
        if (!m) return;
        const t = document.getElementById('banua-panel-title');
        const txt = currentMenu === 'explore'
            ? 'JELAJAHI // ' + (state.region === 'ALL' ? 'SELURUH KALSEL' : state.region.toUpperCase())
            : m.title;
        if (t.textContent === txt) return;
        t.textContent = txt;
        t.classList.remove('wipe');
        void t.offsetWidth;
        t.classList.add('wipe');
    }
    function showMenu(id) {
        if (id === currentMenu) {
            const willCollapse = !panel.classList.contains('collapsed');
            panel.classList.toggle('collapsed', willCollapse);
            rail.classList.toggle('panel-collapsed', willCollapse);
            if (!willCollapse) triggerPanelPulse();
            moveInd();
            return;
        }
        const wasCollapsed = panel.classList.contains('collapsed');
        currentMenu = id;
        panel.dataset.watermark = id === 'explore' ? 'JELAJAH' : id === 'layers' ? 'LAYER' : id === 'about' ? 'TENTANG' : 'LEGENDA';
        panel.classList.remove('collapsed');
        rail.classList.remove('panel-collapsed');
        MENUS.forEach(m => document.getElementById('banua-pane-' + m.id).classList.toggle('on', m.id === id));
        rail.querySelectorAll('.banua-rail-btn').forEach(b => b.classList.toggle('active', b.dataset.menu === id));
        updateHead();
        moveInd();
        if (wasCollapsed) triggerPanelPulse();
    }
    rail.addEventListener('click', function (e) {
        const b = e.target.closest('.banua-rail-btn');
        if (b) showMenu(b.dataset.menu);
    });
    showMenu('explore');
    requestAnimationFrame(() => ind.classList.add('ready'));
    if (isCompact()) { panel.classList.add('collapsed'); rail.classList.add('panel-collapsed'); moveInd(); }

    const hoverBadge = document.createElement('div');
    hoverBadge.id = 'banua-hover-badge';
    document.body.appendChild(hoverBadge);

    const ASTROLABE_SVG =
        '<svg viewBox="0 0 220 220" fill="none" stroke="currentColor" aria-hidden="true">' +
        '<circle cx="110" cy="110" r="102" stroke-width="0.9" stroke-dasharray="4 6" opacity="0.65"/>' +
        '<circle cx="110" cy="110" r="84" stroke-width="1.2" opacity="0.9"/>' +
        '<circle cx="110" cy="110" r="62" stroke-width="0.7" opacity="0.55"/>' +
        '<circle cx="110" cy="110" r="24" stroke-width="1" stroke-dasharray="2 3" opacity="0.7"/>' +
        '<line x1="110" y1="0" x2="110" y2="220" stroke-width="0.7" opacity="0.45"/>' +
        '<line x1="0" y1="110" x2="220" y2="110" stroke-width="0.7" opacity="0.45"/>' +
        '<line x1="32" y1="32" x2="188" y2="188" stroke-width="0.5" opacity="0.28"/>' +
        '<line x1="188" y1="32" x2="32" y2="188" stroke-width="0.5" opacity="0.28"/>' +
        '<polygon points="110,12 117,32 110,27 103,32" fill="currentColor" stroke="none" opacity="0.8"/>' +
        '<polygon points="110,208 117,188 110,193 103,188" fill="currentColor" stroke="none" opacity="0.45"/>' +
        '<circle cx="110" cy="110" r="3" fill="currentColor" stroke="none" opacity="0.85"/>' +
        '</svg>';

    const bottomDock = document.createElement('div');
    bottomDock.id = 'banua-bottom-dock';
    bottomDock.setAttribute('role', 'group');
    bottomDock.setAttribute('aria-label', 'Filter tampilan peta');
    bottomDock.innerHTML = `
        <button class="banua-btn active" data-mode="ALL" type="button"><span><i class="lg">Semua Titik</i><i class="sm">Semua</i></span></button>
        <button class="banua-btn" data-mode="WISATA" type="button"><span><i class="lg">Destinasi Wisata</i><i class="sm">Wisata</i></span></button>
        <button class="banua-btn" data-mode="PENGINAPAN" type="button"><span><i class="lg">Penginapan</i><i class="sm">Inap</i></span></button>
        <button class="banua-btn reset-btn" id="banua-reset-view" type="button"><span><i class="lg">Reset Peta</i><i class="sm">Reset</i></span></button>
    `;
    document.body.appendChild(bottomDock);

    const leftDock = document.createElement('div');
    leftDock.id = 'banua-left-controls';
    document.body.appendChild(leftDock);
    const themeCtl = document.createElement('div');
    themeCtl.className = 'ol-control banua-theme-ctl';
    themeCtl.innerHTML = '<button id="banua-theme-btn" type="button"><i class="fas fa-sun"></i></button>';
    leftDock.appendChild(themeCtl);
    const wipe = document.createElement('div');
    wipe.id = 'banua-wipe';
    wipe.innerHTML = '<i></i><i></i><i></i><b class="banua-wipe-text"></b>';
    document.body.appendChild(wipe);

    let themeBusy = false;
    function switchTheme(next) {
        if (themeBusy) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            applyTheme(next, true);
            return;
        }
        themeBusy = true;
        wipe.className = 'to-' + next;
        wipe.querySelector('.banua-wipe-text').textContent = next === 'light' ? 'MODE TERANG' : 'MODE GELAP';
        void wipe.offsetWidth;
        wipe.classList.add('run');
        setTimeout(() => applyTheme(next, true), 310);
        setTimeout(() => { wipe.className = ''; themeBusy = false; }, 680);
    }

    themeCtl.querySelector('button').addEventListener('click', function () {
        switchTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light');
    });

    function removeSearchControls() {
        document.querySelectorAll('[class*="gcd-gl"], .ol-search, [class*="search-layer"]').forEach(function (el) {
            if (el.closest('#banua-right-col')) return;
            (el.closest('.ol-control') || el).remove();
        });
    }

    function localizeControls() {
        document.querySelectorAll('#banua-left-controls .ol-control button').forEach(function (b) {
            if (b.id === 'banua-theme-btn' || b.dataset.rot) return;
            const cls = b.className + ' ' + (b.parentElement ? b.parentElement.className : '');
            let tip = '';
            if (/zoom-in/i.test(cls)) tip = 'Perbesar peta';
            else if (/zoom-out/i.test(cls)) tip = 'Perkecil peta';
            else if (/geolocate/i.test(cls) || /fa-crosshairs|fa-location/i.test(b.innerHTML)) tip = 'Lokasi saya';
            else if (/measure/i.test(cls) || /fa-ruler/i.test(b.innerHTML)) tip = 'Ukur jarak atau luas';
            if (tip) {
                b.title = tip;
                b.setAttribute('aria-label', tip);
            }
        });
    }

    let tries = 0;
    const moveTimer = setInterval(function () {
        removeSearchControls();
        document.querySelectorAll('.ol-overlaycontainer-stopevent > .ol-control').forEach(function (ctrl) {
            const skip = ctrl.classList.contains('ol-attribution') || ctrl.classList.contains('ol-rotate') || ctrl.classList.contains('layer-switcher');
            if (!skip && ctrl.parentElement !== leftDock) leftDock.appendChild(ctrl);
        });
        localizeControls();
        if (++tries >= 15) clearInterval(moveTimer);
    }, 200);

    regionNames.forEach(function (name) {
        const opt = document.createElement('option');
        opt.value = name;
        opt.textContent = name;
        regionSelect.appendChild(opt);
    });

    const cats = Array.from(new Set(wisataFeats.map(catOf).filter(Boolean))).sort();
    chipsEl.innerHTML =
        '<button class="banua-chip active" data-cat="ALL">Semua<i></i></button>' +
        cats.map(c => '<button class="banua-chip" data-cat="' + esc(c) + '">' + esc(c) + '<i></i></button>').join('');

    // 4. PADDING & AREA PETA YANG TIDAK TERTUTUP PANEL
    function viewPad() {
        if (isMobile()) return [210, 24, 150, 24];
        const leftOpen = detailEl && detailEl.innerHTML.trim() !== '';
        const rightOpen = !panel.classList.contains('collapsed');
        const leftW = leftOpen ? Math.max(400, (leftCol.offsetLeft || 60) + (leftCol.offsetWidth || 346) + 90) : (leftCol.offsetLeft || 60) + Math.min(260, leftCol.offsetWidth || 240);
        const rightW = rightOpen ? Math.max(360, rightCol.offsetWidth || 380) + 90 : (rail.offsetWidth || 65) + 70;
        return [120, rightW, 130, leftW];
    }
    function visibleExtent() {
        const s = map.getSize(), p = viewPad();
        const tl = map.getCoordinateFromPixel(screenToLocal([p[3], p[0]]));
        const br = map.getCoordinateFromPixel(screenToLocal([s[0] - p[1], s[1] - p[2]]));
        const tr = map.getCoordinateFromPixel(screenToLocal([s[0] - p[1], p[0]]));
        const bl = map.getCoordinateFromPixel(screenToLocal([p[3], s[1] - p[2]]));
        return ol.extent.boundingExtent([tl, br, tr, bl]);
    }
    function focusOn(coords, zoomIn) {
        const ext = ol.extent.boundingExtent(coords), pad = viewPad();
        if (zoomIn) {
            fitTilted(ext, { padding: pad, duration: 800, maxZoom: coords.length > 1 ? MULTI_ZOOM : Math.max(POINT_ZOOM, view.getZoom()) });
        } else if (!ol.extent.containsExtent(visibleExtent(), ext)) {
            fitTilted(ext, { padding: pad, duration: 600, maxZoom: view.getZoom() });
        }
    }

    // 5. HOVER SCANNER WILAYAH
    const highlightSource = new ol.source.Vector();
    new ol.layer.Vector({
        source: highlightSource,
        map: map,
        zIndex: 25,
        style: () => new ol.style.Style({
            stroke: new ol.style.Stroke({ color: th().cyan, width: 3.5 }),
            fill: new ol.style.Fill({ color: th().cyanFill })
        })
    });

    let lastHovered = null;
    let mapHoveredFeat = null;
    let listHoveredFeat = null;
    function syncHoverFeature() {
        hoverSource.clear();
        const active = listHoveredFeat || mapHoveredFeat;
        if (!active) return;
        const sf = active.f;
        const kind = active.kind || 'wisata';
        // Avoid duplicating the pin that's already highlighted brightly on linkLayer
        if (!listHoveredFeat && selected && selected.f === sf && selected.kind === kind) return;
        const label = kind === 'inap'
            ? String(sf.get('nama_penginapan') || '')
            : String(sf.get('nama_tempat') || '');
        hoverSource.addFeature(new ol.Feature({
            geometry: new ol.geom.Point(sf.getGeometry().getCoordinates()),
            src: sf,
            kind: kind,
            label: label
        }));
    }
    function clearHover() {
        hoverBadge.classList.remove('visible');
        if (lastHovered) { highlightSource.clear(); lastHovered = null; }
        if (mapHoveredFeat) { mapHoveredFeat = null; syncHoverFeature(); }
    }

    map.on('pointermove', function (evt) {
        if (evt.dragging) { hoverBadge.classList.remove('visible'); return; }

        let foundDistrict = null, foundPt = null, foundKind = null;
        const px = map.getEventPixel(evt.originalEvent);
        map.forEachFeatureAtPixel(px, function (feature, layer) {
            if (foundPt) return;
            const inner = feature.get('features');
            if (!inner || inner.length === 1) {
                foundPt = inner ? inner[0] : feature;
                foundKind = layer === wisataLayer ? 'wisata' : 'inap';
            }
        }, { hitTolerance: 10, layerFilter: l => l === wisataLayer || l === penginapanLayer });

        map.forEachFeatureAtPixel(px, function (feature) {
            if (!foundDistrict) foundDistrict = feature;
        }, { layerFilter: l => l === boundaryLayer });

        map.getTargetElement().style.cursor = foundPt ? 'pointer' : '';

        if (foundPt && (view.getZoom() || 0) >= B_MIN_ZOOM) {
            if (!mapHoveredFeat || mapHoveredFeat.f !== foundPt || mapHoveredFeat.kind !== foundKind) {
                mapHoveredFeat = { f: foundPt, kind: foundKind };
                syncHoverFeature();
            }
        } else if (mapHoveredFeat) {
            mapHoveredFeat = null;
            syncHoverFeature();
        }

        if (foundDistrict) {
            const distName = foundDistrict.get('WADMKK') || foundDistrict.get('NAMOBJ');
            if (distName) {
                hoverBadge.textContent = distName;
                hoverBadge.style.left = (evt.originalEvent.clientX + 16) + 'px';
                hoverBadge.style.top = (evt.originalEvent.clientY - 12) + 'px';
                hoverBadge.classList.add('visible');
            }
            if (lastHovered !== foundDistrict) {
                highlightSource.clear();
                highlightSource.addFeature(foundDistrict);
                lastHovered = foundDistrict;
            }
        } else {
            hoverBadge.classList.remove('visible');
            if (lastHovered) { highlightSource.clear(); lastHovered = null; }
        }
    });
    map.getViewport().addEventListener('mouseleave', clearHover);

    // 6. WILAYAH TIMBUL
    const DEPTH = 9;
    let popDepth = 0;

    const dimSource = new ol.source.Vector();
    new ol.layer.Vector({
        source: dimSource, map: map, zIndex: 50,
        style: () => new ol.style.Style({ fill: new ol.style.Fill({ color: th().veil }) })
    });

    const extrudeSource = new ol.source.Vector();
    const extrudeLayer = new ol.layer.Vector({
        source: extrudeSource, map: map, zIndex: 60,
        style: function (feature, res) {
            const d = Math.round(popDepth);
            const styles = [];
            for (let i = 0; i < d; i++) {
                styles.push(new ol.style.Style({
                    geometry: function (f) { const g = f.getGeometry().clone(); const u = upDelta(i * res); g.translate(u[0], u[1]); return g; },
                    stroke: new ol.style.Stroke({
                        color: i === 0 ? th().shadow : th().wall,
                        width: i === 0 ? 3 : 1.5
                    })
                }));
            }
            styles.push(new ol.style.Style({
                geometry: function (f) { const g = f.getGeometry().clone(); const u = upDelta(d * res); g.translate(u[0], u[1]); return g; },
                stroke: new ol.style.Stroke({ color: th().cyan, width: 3 })
            }));
            return styles;
        }
    });

    function ringArea(r) {
        let s = 0;
        for (let i = 0; i < r.length - 1; i++) s += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1];
        return s / 2;
    }
    function buildMask(geoms) {
        const b = 2.0e7;
        const rings = [[[-b, -b], [-b, b], [b, b], [b, -b], [-b, -b]]];
        geoms.forEach(function (g) {
            const polys = g.getType() === 'MultiPolygon' ? g.getCoordinates() : [g.getCoordinates()];
            polys.forEach(function (p) {
                const r = p[0].slice();
                if (ringArea(r) < 0) r.reverse();
                rings.push(r);
            });
        });
        return rings;
    }
    function animatePop(to) {
        const t0 = performance.now();
        (function step(now) {
            const t = Math.min(1, (now - t0) / 350);
            popDepth = to * (1 - Math.pow(1 - t, 3));
            extrudeLayer.changed();
            if (t < 1) requestAnimationFrame(step);
        })(t0);
    }

    function applyRegion(name, fit) {
        state.region = name;
        regionSelect.value = name;
        clearHover();

        dimSource.clear(); extrudeSource.clear(); popDepth = 0;
        const feats = regionFeats[name];
        if (name !== 'ALL' && feats) {
            dimSource.addFeature(new ol.Feature(new ol.geom.Polygon(buildMask(feats.map(f => f.getGeometry())))));
            feats.forEach(f => extrudeSource.addFeature(new ol.Feature({ geometry: f.getGeometry().clone() })));
            animatePop(DEPTH);
        }

        if (fit) {
            if (name === 'ALL') {
                rotGoal = 0;
                view.animate({ rotation: 0, duration: 500 });
                fitKalselHome(650);
            } else if (feats) {
                const ext = ol.extent.createEmpty();
                feats.forEach(f => ol.extent.extend(ext, f.getGeometry().getExtent()));
                fitTilted(ext, { padding: viewPad(), duration: 750, maxZoom: 12 });
            }
        }
        refreshPanel();
    }

    // 7. JARINGAN JALAN & HIGHLIGHT PENGINAPAN
    const roadSource = new ol.source.Vector({
        attributions: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
    });
    const roadLayer = new ol.layer.Vector({
        source: roadSource,
        map: map,
        zIndex: 15,
        style: () => {
            const z = view.getZoom() || 9;
            const t = Math.max(0, Math.min(1, (z - 9.5) / 4));
            const coreW = 1.1 + t * 1.1;
            const casingW = 2.0 + t * 2.5;

            if (z < 10.5) {
                return new ol.style.Style({
                    stroke: new ol.style.Stroke({ color: th().roadCore, width: coreW })
                });
            }
            return [
                new ol.style.Style({ stroke: new ol.style.Stroke({ color: th().roadCasing, width: casingW }) }),
                new ol.style.Style({ stroke: new ol.style.Stroke({ color: th().roadCore, width: coreW }) })
            ];
        }
    });

    const linkSource = new ol.source.Vector();
    let pulseT = 0;
    const isReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const linkLayer =
    new ol.layer.Vector({
        source: linkSource, map: map, zIndex: 200,
        style: function (f) {
            const kind = f.get('kind');
            const T = th();
            if (kind === 'line') {
                return new ol.style.Style({
                    stroke: new ol.style.Stroke({ color: T.accent, width: 2.2, lineDash: [8, 8], lineDashOffset: isReducedMotion() ? 0 : -pulseT * 16 })
                });
            }
            if (kind === 'route') {
                return [
                    new ol.style.Style({ stroke: new ol.style.Stroke({ color: T.routeCasing, width: 7, lineCap: 'round', lineJoin: 'round' }) }),
                    new ol.style.Style({ stroke: new ol.style.Stroke({ color: T.accent, width: 3.6, lineCap: 'round', lineJoin: 'round' }) }),
                    new ol.style.Style({ stroke: new ol.style.Stroke({ color: T.routeDash, width: 2, lineCap: 'round', lineDash: [10, 14], lineDashOffset: isReducedMotion() ? 0 : -pulseT * 24 }) })
                ];
            }
            if (kind === 'wisata') {
                const alpha = Math.max(0, 1 - pulseT);
                return [
                    new ol.style.Style({ image: new ol.style.Circle({
                        radius: 16,
                        stroke: new ol.style.Stroke({ color: T.cyan, width: 3.5 }),
                        fill: new ol.style.Fill({ color: T.cyanFill2 })
                    }) }),
                    new ol.style.Style({ image: new ol.style.RegularShape({
                        points: 4,
                        radius: 19 + (isReducedMotion() ? 0 : pulseT * 12),
                        angle: 0,
                        stroke: new ol.style.Stroke({ color: document.documentElement.dataset.theme === 'light' ? 'rgba(180,83,9,' + alpha + ')' : 'rgba(245,197,66,' + alpha + ')', width: 2 })
                    }) })
                ];
            }
            const accentRgba = document.documentElement.dataset.theme === 'light'
                ? 'rgba(225,29,72,' + (1 - pulseT) + ')'
                : 'rgba(255,42,95,' + (1 - pulseT) + ')';
            return [
                new ol.style.Style({
                    image: new ol.style.Circle({
                        radius: 15,
                        stroke: new ol.style.Stroke({ color: T.accent, width: 3.5 }),
                        fill: new ol.style.Fill({ color: T.accentFill })
                    }),
                    text: new ol.style.Text({
                        text: f.get('label'),
                        offsetY: f.get('labelOffsetY') != null ? f.get('labelOffsetY') : -34,
                        font: '700 12px "Chakra Petch", sans-serif',
                        fill: new ol.style.Fill({ color: T.labelInk }),
                        backgroundFill: new ol.style.Fill({ color: T.labelBg }),
                        backgroundStroke: new ol.style.Stroke({ color: T.accent, width: 1 }),
                        padding: [4, 7, 4, 7]
                    })
                }),
                new ol.style.Style({ image: new ol.style.Circle({
                    radius: 15 + (isReducedMotion() ? 0 : pulseT * 15),
                    stroke: new ol.style.Stroke({ color: accentRgba, width: 2 })
                }) })
            ];
        }
    });

    const baseLinkStyle = linkLayer.getStyle();
    linkLayer.setStyle(function (f, res) {
        const out = baseLinkStyle(f, res);
        const kind = f.get('kind');
        if (kind !== 'wisata' && kind !== 'inap') return out;
        const srcF = f.get('src');
        const origSt = kind === 'wisata' ? origWisataStyle : origInapStyle;
        const icon = srcF ? unflatStyles(typeof origSt === 'function' ? origSt(srcF, res) : origSt) : [];
        const arr = [].concat(icon, unflatStyles(out)).filter(Boolean);
        const c = f.getGeometry().getCoordinates();
        const key = (kind === 'wisata' ? 'w' : 'i') + c.join(',');
        const targetF = srcF || featAt.get(key) || bTypeAt.get(key);
        const forced = isSelectedOrRouteFeat(srcF, kind);
        const vc = visualCenter(c, targetF, kind, res, forced);
        const lift = liftFor(targetF, kind, res, forced);
        const g = lift ? new ol.geom.Point(upPoint(vc, lift)) : new ol.geom.Point(vc);
        return [].concat(arr).filter(Boolean).map(function (s) { const k = s.clone(); k.setGeometry(g); return k; });
    });

    let pulsing = false;
    function startPulse() {
        if (pulsing) return;
        pulsing = true;
        (function loop() {
            if (!linkSource.getFeatures().length) { pulsing = false; return; }
            pulseT = (performance.now() % 1200) / 1200;
            linkSource.changed();
            requestAnimationFrame(loop);
        })();
    }

    function parseNearby(feat) {
        const out = [];
        Object.keys(feat.getProperties()).sort().forEach(function (k) {
            if (/^penginapan/i.test(k) && feat.get(k)) {
                const raw = String(feat.get(k));
                const m = raw.match(/\(([\d.,]+)\s*km\)/i);
                out.push({ name: raw.replace(/\s*\([^)]*\)\s*$/, '').trim(), km: m ? m[1] : '' });
            }
        });
        return out;
    }

    let ROUTES = {};
    fetch('data/rute.json').then(r => r.ok ? r.json() : {}).then(j => {
        ROUTES = j || {};
        const roadFeats = [];
        Object.values(ROUTES).forEach(r => {
            if (r && r.g && r.g.length > 1) {
                const geom = new ol.geom.LineString(r.g).transform('EPSG:4326', view.getProjection());
                roadFeats.push(new ol.Feature({ geometry: geom }));
            }
        });
        roadSource.addFeatures(roadFeats);

        if (false) {
            const driveFeats = [];
            buildingFeats.forEach(bf => {
                const pt = bf.getGeometry().getCoordinates();
                let repX = 0, repY = 0, hits = 0;

                roadSource.forEachFeature(rf => {
                    const coords = rf.getGeometry().getCoordinates();
                    for (let i = 0; i < coords.length - 1; i++) {
                        const a = coords[i], b = coords[i + 1];
                        const dx = b[0] - a[0], dy = b[1] - a[1];
                        const len2 = dx * dx + dy * dy || 1;
                        const t = Math.max(0, Math.min(1, ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / len2));
                        const px = a[0] + t * dx, py = a[1] + t * dy;
                        const vx = pt[0] - px, vy = pt[1] - py;
                        const d = Math.hypot(vx, vy);
                        if (d < 70) {
                            const w = 1 / Math.max(d, 4);
                            repX += (vx / (d || 1)) * w;
                            repY += (vy / (d || 1)) * w;
                            hits++;
                        }
                    }
                });

                let dirX = 0.7, dirY = 0.7;
                const mag = Math.hypot(repX, repY);
                if (hits > 0 && mag > 1e-5) {
                    dirX = repX / mag;
                    dirY = repY / mag;
                }

                const bPos = [pt[0] + dirX * 32, pt[1] + dirY * 32];
                bf.getGeometry().setCoordinates(bPos);

                driveFeats.push(new ol.Feature({ geometry: new ol.geom.LineString([pt, bPos]) }));
            });
            roadSource.addFeatures(driveFeats);
        }
    }).catch(() => {});

    const routeKey = (w, p) => String(w.get('nama_tempat') || '').trim().toLowerCase() + '||' +
                               String(p.get('nama_penginapan') || '').trim().toLowerCase();
    const fmtRoute = r => (r.d / 1000).toFixed(1) + ' km · ' + Math.max(1, Math.round(r.t / 60)) + ' mnt';

    function nearbyOf(w) {
        return parseNearby(w).map(function (n) {
            const feat = inapFeats.find(p => String(p.get('nama_penginapan') || '').trim().toLowerCase() === n.name.toLowerCase());
            if (!feat) console.warn('Penginapan tidak ketemu:', n.name);
            return { name: n.name, km: n.km, feat: feat || null, route: feat ? (ROUTES[routeKey(w, feat)] || null) : null };
        });
    }

    // 8. PILIH TITIK -> KARTU DETAIL & HIGHLIGHT
    function gmapsUrl(f) {
        const ll = ol.proj.toLonLat(f.getGeometry().getCoordinates());
        return 'https://www.google.com/maps/dir/?api=1&destination=' + ll[1].toFixed(6) + ',' + ll[0].toFixed(6);
    }
    const row = (label, val) => (val === '' || val == null) ? '' : '<dt>' + label + '</dt><dd>' + val + '</dd>';

    function rankPips(val) {
        const n = Math.round(parseFloat(val));
        if (isNaN(n) || n < 1) return '';
        const cap = Math.min(5, Math.max(1, n));
        let out = '<span class="banua-pips-wrap"><span class="banua-pips" aria-label="Bintang ' + cap + ' dari 5">';
        for (let i = 1; i <= 5; i++) out += '<i class="' + (i <= cap ? 'on' : '') + '"></i>';
        return out + '</span><span class="banua-bintang-lbl">Bintang ' + cap + '</span></span>';
    }

    function fmtIndexBadge(f, kind) {
        const raw = kind === 'wisata' ? f.get('id_wisata') : f.get('id_penginapan');
        const n = Math.round(Number(raw));
        if (isNaN(n) || n <= 0) return '';
        return '#' + (n < 10 ? '0' + n : n);
    }

    const PHOTO_EXT = {
        'air terjun haratai loksado': 'webp',
        'bukit birah': 'webp',
        'bukit manggindang': 'webp',
        'bukit piani': 'png',
        'danau seran': 'webp',
        'danau tanjung puri indah': 'webp',
        'goa limbuhang haliau': 'png',
        'gua liang bangkai': 'webp',
        'kampung arab dan rumah adat banjar sungai kuin': 'png',
        'kastel d legenda': 'webp',
        'kawasan cagar budaya rumah lanting': 'webp',
        'kawasan wisata liang tapah': 'webp',
        'pantai gedambaan sarang tiung': 'webp',
        'pantai takisung': 'webp',
        'puncak hauk': 'webp',
        'riam hanai waterfall': 'webp',
        'taman bunga poska': 'webp',
        'taman labirin pelaihari': 'webp',
        'trans studio mini duta mall': 'webp',
        'wisata sungai maranting': 'webp'
    };

    function photoCandidates(namaTempat) {
        const key = String(namaTempat || '').trim().toLowerCase();
        const pref = PHOTO_EXT[key];
        const exts = pref ? [pref, 'jpg', 'webp', 'png'].filter((v, i, a) => a.indexOf(v) === i) : ['jpg', 'webp', 'png'];
        return exts.map(e => 'images/' + encodeURIComponent(namaTempat) + '.' + e);
    }

    function catSlugOf(cat, kind) {
        if (kind === 'inap') return 'inap';
        const s = String(cat || '').toLowerCase();
        if (/alam/.test(s)) return 'alam';
        if (/hiburan/.test(s)) return 'hiburan';
        if (/sejarah|bersejarah|budaya/.test(s)) return 'bersejarah';
        if (/edukasi/.test(s)) return 'edukasi';
        if (/religi/.test(s)) return 'religi';
        return 'alam';
    }

    function renderDetail(f, kind, nearby, from) {
        const tagCat = catOf(f);
        const catSlug = catSlugOf(tagCat, kind);
        const idxStr = fmtIndexBadge(f, kind);
        let html = '<div class="banua-card banua-dossier" data-kind="' + kind + '" data-cat-slug="' + catSlug + '">';
        html += '<div class="banua-card-astro" aria-hidden="true">' + ASTROLABE_SVG + '</div>';
        html += '<div class="banua-card-head">' +
            (idxStr ? '<span class="banua-card-idx" aria-hidden="true">' + esc(idxStr) + '</span>' : '') +
            '<span class="banua-card-tag">' +
            (kind === 'wisata' ? 'WISATA' : 'PENGINAPAN') + (tagCat ? ' // ' + esc(tagCat) : '') +
            '</span><button class="banua-card-x" type="button" title="Tutup" aria-label="Tutup kartu detail">✕</button></div>';
        if (from) html += '<button class="banua-back" type="button">← Kembali ke ' + esc(from.f.get('nama_tempat')) + '</button>';
        html += '<div class="banua-card-body">';

        if (kind === 'wisata') {
            const namaTempat = String(f.get('nama_tempat') || '').trim();
            const wil = String(f.get('wilayah') || regionOf.get(f) || '').trim();
            const htmVal = fmtHtm(pick(f, /htm|harga|tiket/i));
            const jamVal = String(pick(f, /jam/i) || '').trim();
            const kandidatFoto = photoCandidates(namaTempat);

            html += '<div class="banua-card-photo">' +
                '<img src="' + kandidatFoto[0] + '" alt="' + esc(namaTempat) + '" loading="lazy" ' +
                'data-srcs=\'' + JSON.stringify(kandidatFoto) + '\' data-idx="0" ' +
                'onerror="const s=JSON.parse(this.dataset.srcs),i=+this.dataset.idx+1;if(i<s.length){this.dataset.idx=i;this.src=s[i];}else{this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\';}">' +
                '<div class="banua-photo-fallback" style="display:none"><i class="fas fa-compass"></i><span>Foto belum tersedia</span></div>' +
                (idxStr ? '<span class="banua-photo-code">' + esc(idxStr) + '</span>' : '') +
                '</div>';

            html += '<div class="banua-card-chips">' +
                (tagCat ? '<span class="banua-dchip cat">' + esc(tagCat) + '</span>' : '') +
                (wil ? '<span class="banua-dchip wil"><i class="fas fa-map-marker-alt"></i> ' + esc(wil) + '</span>' : '') +
                '</div>';

            html += '<h2 class="banua-card-title">' + esc(namaTempat) + '</h2>';

            if (htmVal || jamVal) {
                html += '<div class="banua-stat-strip">';
                if (htmVal) {
                    html += '<div class="banua-sbox"><span class="lbl">HTM (Rp)</span><b class="val">' + esc(htmVal) + '</b></div>';
                }
                if (jamVal) {
                    html += '<div class="banua-sbox"><span class="lbl">Jam (WITA)</span><b class="val val-sm">' + esc(jamVal) + '</b></div>';
                }
                html += '</div>';
            }

            html += '<dl class="banua-meta">' + row('Alamat', esc(f.get('alamat'))) + '</dl>';

            const cfg3d = v3dRegistry ? v3dRegistry.get3DConfig(f) : null;
            html += '<div id="v3d-trigger-slot">' + renderV3dTriggerHtml(cfg3d) + '</div>';

            if (nearby.length) {
                html += '<div class="banua-near-title"><span>Penginapan Terdekat</span>' +
                    (nearby.some(n => n.route) ? '<em>Via Jalan</em>' : '') + '</div>';
                nearby.forEach(function (n, i) {
                    const no = 'NO.0' + (i + 1);
                    const bVal = n.feat ? pick(n.feat, /bintang/i) : '';
                    const rVal = n.feat ? pick(n.feat, /rating/i) : '';
                    const pips = rankPips(bVal);
                    const rBadge = (rVal !== '' && rVal != null) ? '<span class="banua-near-rat">★ ' + esc(rVal) + '</span>' : '';
                    const distTxt = n.route ? esc(fmtRoute(n.route)) : (n.km ? esc(n.km) + ' km' : '');
                    html += '<button class="banua-near banua-sl-card" type="button" data-i="' + i + '"' + (n.feat ? '' : ' disabled') + '>' +
                        '<div class="bsl-top">' +
                            '<span class="bsl-no">' + no + '</span>' +
                            '<span class="bsl-name">' + esc(n.name) + '</span>' +
                        '</div>' +
                        '<div class="bsl-bot">' +
                            '<div class="bsl-rank">' + pips + rBadge + '</div>' +
                            '<div class="bsl-right">' +
                                (distTxt ? '<em class="bsl-dist">' + distTxt + '</em>' : '') +
                                '<span class="bsl-cta">Lihat Rute →</span>' +
                            '</div>' +
                        '</div>' +
                    '</button>';
                });
            }
        } else {
            const bintang = pick(f, /bintang/i), rating = pick(f, /rating/i);
            const pips = rankPips(bintang);
            html += '<h2 class="banua-card-title">' + esc(f.get('nama_penginapan')) + '</h2>';
            if (pips || rating !== '') {
                html += '<div class="banua-stat-strip">' +
                    (pips ? '<div class="banua-sbox"><span class="lbl">Kelas Hotel</span><b class="val">' + pips + '</b></div>' : '') +
                    (rating !== '' ? '<div class="banua-sbox"><span class="lbl">Rating</span><b class="val gold">★ ' + esc(rating) + '</b></div>' : '') +
                    '</div>';
            }
            html += '<dl class="banua-meta">' + row('Alamat', esc(f.get('alamat'))) + '</dl>';
        }

        html += '<a class="banua-gmaps-link" target="_blank" rel="noopener" href="' + gmapsUrl(f) + '"><span>Lihat Rute di Google Maps ↗</span></a>';
        html += '</div></div>';
        detailEl.innerHTML = html;
    }

    function markActive() {
        listEl.querySelectorAll('li').forEach(li => {
            li.classList.toggle('active', !!(selected && selected.kind === 'wisata' && li._f === selected.f));
        });
    }

    function clearSelection() {
        selected = null;
        linkSource.clear();
        buildingLayer.changed();
        detailEl.innerHTML = '';
        markActive();
    }

    function selectFeature(f, kind, opts) {
        opts = opts || {};
        leftCol.classList.add('seen');
        if (isCompact() && !panel.classList.contains('collapsed')) {
            panel.classList.add('collapsed'); rail.classList.add('panel-collapsed'); moveInd();
        }
        if (legend && !legend.classList.contains('collapsed')) legend.classList.add('collapsed');
        const nearby = kind === 'wisata' ? nearbyOf(f) : [];
        linkSource.clear();
        selected = { f: f, kind: kind, from: opts.from || null, nearby: nearby };
        renderDetail(f, kind, nearby, opts.from);

        const c = f.getGeometry().getCoordinates();
        const coords = [c];

        if (kind === 'wisata') {
            linkSource.addFeature(new ol.Feature({ geometry: new ol.geom.Point(c), kind: 'wisata', src: f }));
            nearby.forEach(function (n, i) {
                if (!n.feat) return;
                const pc = n.feat.getGeometry().getCoordinates();
                coords.push(pc);
                if (n.route && n.route.g && n.route.g.length > 1) {
                    const rg = new ol.geom.LineString(n.route.g).transform('EPSG:4326', view.getProjection());
                    const e = rg.getExtent();
                    coords.push([e[0], e[1]], [e[2], e[3]]);
                    linkSource.addFeature(new ol.Feature({ geometry: rg, kind: 'route' }));
                } else {
                    linkSource.addFeature(new ol.Feature({ geometry: new ol.geom.LineString([c, pc]), kind: 'line' }));
                }
                linkSource.addFeature(new ol.Feature({
                    geometry: new ol.geom.Point(pc), kind: 'inap', src: n.feat,
                    labelOffsetY: i === 0 ? -40 : 40,
                    label: isCompact()
                        ? (i + 1) + (n.route ? ' · ' + (n.route.d / 1000).toFixed(1) + ' km' : (n.km ? ' · ' + n.km + ' km' : ''))
                        : (i + 1) + ' · ' + n.name + (n.route ? '\n' + fmtRoute(n.route) : (n.km ? '\n' + n.km + ' km' : ''))
                }));
            });
        } else {
            linkSource.addFeature(new ol.Feature({
                geometry: new ol.geom.Point(c), kind: 'inap', src: f,
                label: String(f.get('nama_penginapan') || '')
            }));
        }
        startPulse();
        buildingLayer.changed();
        focusOn(coords, !!opts.zoom);
        markActive();
    }

    detailEl.addEventListener('click', function (e) {
        if (e.target.closest('#v3d-open-btn')) {
            const btn = e.target.closest('#v3d-open-btn');
            const cfg = (selected && selected.kind === 'wisata' && v3dRegistry)
                ? v3dRegistry.get3DConfig(selected.f)
                : null;
            if (cfg) openV3dModal(btn, cfg);
            return;
        }
        if (e.target.closest('.banua-card-x')) { clearSelection(); return; }
        if (e.target.closest('.banua-back') && selected && selected.from) {
            selectFeature(selected.from.f, 'wisata', { zoom: true });
            return;
        }
        const near = e.target.closest('.banua-near');
        if (near && selected && selected.kind === 'wisata') {
            const n = selected.nearby[+near.dataset.i];
            if (n && n.feat) selectFeature(n.feat, 'inap', { zoom: true, from: { f: selected.f } });
        }
    });

    // 9. PANEL KANAN: STATISTIK, CHIP, DAFTAR
    function refreshPanel() {
        const r = state.region;
        updateHead();

        const inReg = wisataFeats.filter(f => inRegion(f, r));
        const counts = {};
        inReg.forEach(f => { const c = catOf(f); counts[c] = (counts[c] || 0) + 1; });

        chipsEl.querySelectorAll('.banua-chip').forEach(function (ch) {
            const c = ch.dataset.cat;
            const n = c === 'ALL' ? inReg.length : (counts[c] || 0);
            ch.classList.toggle('active', c === state.cat);
            ch.classList.toggle('zero', c !== 'ALL' && n === 0);
            ch.querySelector('i').textContent = n;
        });

        const byName = (a, b) => String(a.get('nama_tempat')).localeCompare(String(b.get('nama_tempat')));
        const base = inReg.filter(f => state.cat === 'ALL' || catOf(f) === state.cat).sort(byName);

        const q = state.q;
        const list = q
            ? wisataFeats.filter(f => String(f.get('nama_tempat') || '').toLowerCase().includes(q)).sort(byName)
            : base;
        document.getElementById('banua-sub-label').textContent = q ? 'HASIL PENCARIAN (' + list.length + ')' : 'DAFTAR DESTINASI';

        document.getElementById('banua-n-wisata').textContent = base.length;
        document.getElementById('banua-n-inap').textContent = inapFeats.filter(f => inRegion(f, r)).length;

        listEl.innerHTML = '';
        listEl.classList.toggle('no-anim', !!state.q);
        if (!list.length) {
            const li = document.createElement('li');
            li.className = 'empty';
            li.innerHTML = q
                ? '<i class="fas fa-search"></i><span>Destinasi “' + esc(state.q) + '” tidak ditemukan.<br>Coba kata kunci lain atau hapus pencarian.</span>'
                : '<i class="fas fa-map"></i><span>Tidak ada destinasi di filter ini. Ganti wilayah atau kategori.</span>';
            listEl.appendChild(li);
            return;
        }
        const frag = document.createDocumentFragment();
        list.forEach(function (f, idx) {
            const no = 'NO.' + (idx + 1 < 10 ? '0' + (idx + 1) : (idx + 1));
            const cat = catOf(f);
            const li = document.createElement('li');
            li.dataset.catSlug = catSlugOf(cat, 'wisata');
            li.innerHTML = '<span class="li-no" aria-hidden="true">' + no + '</span>' +
                '<div class="li-txt"><span class="n">' + esc(f.get('nama_tempat')) + '</span><span class="k">' + esc(cat) + '</span></div>';
            li._f = f;
            frag.appendChild(li);
        });
        listEl.appendChild(frag);
        markActive();
    }

    listEl.addEventListener('click', function (e) {
        const li = e.target.closest('li');
        if (li && li._f) selectFeature(li._f, 'wisata', { zoom: true });
    });

    const hoverSource = new ol.source.Vector();
    const hoverLayer =
    new ol.layer.Vector({
        source: hoverSource, map: map, zIndex: 150,
        style: function (f) {
            const T = th();
            const isInap = f.get('kind') === 'inap';
            const ringColor = isInap ? T.accent : T.cyan;
            const ringFill = isInap ? T.accentFill : T.cyanFill2;
            return [
                new ol.style.Style({
                    image: new ol.style.RegularShape({
                        points: 4, radius: 19, angle: 0,
                        stroke: new ol.style.Stroke({ color: T.gold, width: 1.8 })
                    })
                }),
                new ol.style.Style({
                    image: new ol.style.Circle({
                        radius: 15,
                        stroke: new ol.style.Stroke({ color: ringColor, width: 2.8 }),
                        fill: new ol.style.Fill({ color: ringFill })
                    }),
                    text: new ol.style.Text({
                        text: f.get('label'), offsetY: -32,
                        font: '700 12px "Chakra Petch", sans-serif',
                        fill: new ol.style.Fill({ color: T.labelInk }),
                        backgroundFill: new ol.style.Fill({ color: T.labelBg }),
                        backgroundStroke: new ol.style.Stroke({ color: ringColor, width: 1.2 }),
                        padding: [4, 7, 4, 7]
                    })
                })
            ];
        }
    });
    const baseHoverStyle = hoverLayer.getStyle();
    hoverLayer.setStyle(function (f, res) {
        const kind = f.get('kind') || 'wisata';
        const srcF = f.get('src');
        const origSt = kind === 'inap' ? origInapStyle : origWisataStyle;
        const icon = (srcF && (view.getZoom() || 0) >= B_MIN_ZOOM)
            ? unflatStyles(typeof origSt === 'function' ? origSt(srcF, res) : origSt)
            : [];
        const arr = [].concat(icon, unflatStyles(baseHoverStyle(f, res))).filter(Boolean);
        const c = f.getGeometry().getCoordinates();
        const key = (kind === 'inap' ? 'i' : 'w') + c.join(',');
        const targetF = srcF || featAt.get(key) || bTypeAt.get(key);
        const forced = isSelectedOrRouteFeat(srcF, kind);
        const vc = visualCenter(c, targetF, kind, res, forced);
        const lift = liftFor(targetF, kind, res, forced);
        const g = lift ? new ol.geom.Point(upPoint(vc, lift)) : new ol.geom.Point(vc);
        return [].concat(arr).filter(Boolean).map(function (s) { const k = s.clone(); k.setGeometry(g); return k; });
    });
    listEl.addEventListener('mouseover', function (e) {
        const li = e.target.closest('li');
        listHoveredFeat = (li && li._f) ? { f: li._f, kind: 'wisata' } : null;
        syncHoverFeature();
    });
    listEl.addEventListener('mouseleave', () => { listHoveredFeat = null; syncHoverFeature(); });
    listEl.addEventListener('click', () => { listHoveredFeat = null; syncHoverFeature(); });

    chipsEl.addEventListener('click', function (e) {
        const ch = e.target.closest('.banua-chip');
        if (!ch) return;
        state.cat = (state.cat === ch.dataset.cat) ? 'ALL' : ch.dataset.cat;
        applyCatFilter();
        refreshPanel();
    });

    const searchInput = document.getElementById('banua-search');
    const searchWrap = document.getElementById('banua-search-wrap');
    function setQuery(v) {
        searchInput.value = v;
        state.q = v.trim().toLowerCase();
        searchWrap.classList.toggle('has-text', !!v);
        refreshPanel();
    }
    searchInput.addEventListener('input', () => setQuery(searchInput.value));
    searchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') setQuery('');
        if (e.key === 'Enter') {
            const li = listEl.querySelector('li:not(.empty)');
            if (li && li._f) selectFeature(li._f, 'wisata', { zoom: true });
        }
    });
    document.getElementById('banua-search-x').addEventListener('click', function () { setQuery(''); searchInput.focus(); });

    regionSelect.addEventListener('change', function () {
        clearSelection();
        applyRegion(this.value, true);
    });

    // 10. KLIK DI PETA
    map.on('singleclick', function (evt) {
        let pt = null, ptKind = null, hitPoint = false, hitRegion = null, group = null;
        const tol = isMobile() ? 18 : 12;
        const px = map.getEventPixel(evt.originalEvent);

        map.forEachFeatureAtPixel(px, function (f, layer) {
            if (layer === wisataLayer || layer === penginapanLayer) {
                hitPoint = true;
                if (!pt && !group) {
                    const inner = f.get('features');
                    if (!inner || inner.length === 1) {
                        pt = inner ? inner[0] : f;
                        ptKind = layer === wisataLayer ? 'wisata' : 'inap';
                    } else {
                        group = inner;
                    }
                }
            }
        }, { hitTolerance: tol, layerFilter: l => l === wisataLayer || l === penginapanLayer });

        if (pt) { selectFeature(pt, ptKind, { zoom: true }); return; }
        if (group) {
            const ext = ol.extent.boundingExtent(group.map(x => x.getGeometry().getCoordinates()));
            fitTilted(ext, { padding: viewPad(), duration: 500, maxZoom: 16 });
            return;
        }
        if (hitPoint) return;

        map.forEachFeatureAtPixel(px, function (f) {
            if (!hitRegion) hitRegion = f;
        }, { layerFilter: l => l === boundaryLayer });

        if (selected) { clearSelection(); return; }

        if (hitRegion) {
            const name = hitRegion.get('WADMKK') || hitRegion.get('NAMOBJ');
            applyRegion(state.region === name ? 'ALL' : name, true);
        }
    });

    // 11. DOCK BAWAH
    const dockButtons = bottomDock.querySelectorAll('.banua-btn[data-mode]');
    function setMode(mode) {
        dockMode = mode;
        dockButtons.forEach(b => b.classList.toggle('active', b.getAttribute('data-mode') === mode));
        wisataLayer.setVisible(mode === 'ALL' || mode === 'WISATA');
        penginapanLayer.setVisible(mode === 'ALL' || mode === 'PENGINAPAN');
        buildingLayer.changed();
        wisataLayer.changed();
        penginapanLayer.changed();
        linkSource.changed();
        hoverSource.changed();
    }
    dockButtons.forEach(btn => btn.addEventListener('click', () => setMode(btn.getAttribute('data-mode'))));

    document.getElementById('banua-reset-view').addEventListener('click', function () {
        clearSelection();
        state.cat = 'ALL';
        setQuery('');
        applyCatFilter();
        setMode('ALL');
        applyRegion('ALL', true);
    });

    // 12. LEGENDA OTOMATIS (TETAP PAKAI IKON ASLI BAWAAN)
    function sampleIcon(styleFn, feat) {
        try {
            let s = typeof styleFn === 'function' ? styleFn(feat, view.getResolution()) : styleFn;
            s = [].concat(s).filter(Boolean);
            for (let i = 0; i < s.length; i++) {
                const img = s[i].getImage && s[i].getImage();
                if (!img) continue;
                if (img.getSrc) return { src: img.getSrc() };
                const fill = img.getFill && img.getFill();
                const c = fill && fill.getColor();
                if (typeof c === 'string') return { color: c };
                if (Array.isArray(c)) return { color: 'rgba(' + c.join(',') + ')' };
            }
        } catch (e) {}
        return { color: '#00e5ff' };
    }

    function legendRows(feats, styleFn, field, fallbackName) {
        const seen = {};
        const rows = [];
        feats.forEach(function (f) {
            const key = field ? String(f.get(field) || '').trim() : '';
            if (seen[key]) return;
            seen[key] = true;
            const ic = sampleIcon(styleFn, f);
            const ico = ic.src
                ? '<img src="' + esc(ic.src) + '" alt="">'
                : '<span class="banua-leg-dot" style="background:' + esc(ic.color) + '"></span>';
            rows.push('<div class="banua-leg-row"><span class="banua-leg-ico">' + ico + '</span><span>' +
                esc(key || fallbackName) + '</span></div>');
        });
        return rows.join('');
    }

    const legendHtml =
        '<div class="banua-leg-group">Destinasi wisata</div>' +
        legendRows(wisataFeats, origWisataStyle, 'kategori', 'Destinasi wisata') +
        legendRows(inapFeats, origInapStyle, null, 'Penginapan');
    document.getElementById('banua-legend-body').innerHTML = legendHtml;
    document.getElementById('banua-pane-legend').innerHTML = legendHtml;

    function applyTheme(mode, save) {
        document.documentElement.dataset.theme = mode;
        const btn = document.getElementById('banua-theme-btn');
        if (btn) {
            const lbl = mode === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap';
            btn.querySelector('i').className = 'fas ' + (mode === 'dark' ? 'fa-sun' : 'fa-moon');
            btn.title = lbl;
            btn.setAttribute('aria-label', lbl);
        }
        [boundaryLayer, landShadowLayer, roadLayer, buildingLayer, wisataLayer, penginapanLayer,
         highlightSource, dimSource, extrudeSource, linkSource, hoverSource].forEach(x => x.changed());
        if (save) { try { localStorage.setItem('banua-theme', mode); } catch (e) {} }
    }
    let savedTheme = null;
    try { savedTheme = localStorage.getItem('banua-theme'); } catch (e) {}
    applyTheme(savedTheme === 'light' ? 'light' : 'dark', false);

    // 13. TOMBOL PUTAR KAMERA
    const ROT_STEP = 15;
    const svgBase = 'width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
    const rotCtl = document.createElement('div');
    rotCtl.className = 'ol-control banua-rot-ctl';
    rotCtl.innerHTML =
        '<button type="button" data-rot="ccw" title="Putar peta ke kiri" aria-label="Putar peta ke kiri"><svg ' + svgBase + '><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg></button>' +
        '<button type="button" data-rot="north" title="Kembalikan arah utara" aria-label="Kembalikan arah utara"><svg id="banua-compass" width="18" height="18" viewBox="0 0 24 24"><path d="M12 2 18 14 12 11 6 14Z" fill="#ff2a5f"/><path d="M12 22 6 14 12 11 18 14Z" fill="currentColor"/></svg></button>' +
        '<button type="button" data-rot="cw" title="Putar peta ke kanan" aria-label="Putar peta ke kanan"><svg ' + svgBase + '><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg></button>';
    leftDock.insertBefore(rotCtl, themeCtl);
    const compassEl = rotCtl.querySelector('#banua-compass');
    function updateCompass() { compassEl.style.transform = 'rotate(' + (view.getRotation() || 0) + 'rad)'; }

    let rotGoal = 0, rotQueued = false;
    rotCtl.addEventListener('click', function (e) {
        const b = e.target.closest('button[data-rot]');
        if (!b) return;
        const base = view.getAnimating() ? rotGoal : (view.getRotation() || 0);
        rotGoal = b.dataset.rot === 'north' ? 0 : base + (b.dataset.rot === 'cw' ? 1 : -1) * ROT_STEP * Math.PI / 180;
        view.animate({ rotation: rotGoal, duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 280 });
    });

    view.on('change:rotation', function () {
        if (!view.getAnimating()) rotGoal = view.getRotation() || 0;
        if (rotQueued) return;
        rotQueued = true;
        requestAnimationFrame(function () {
            rotQueued = false;
            updateCompass();
            [landShadowLayer, buildingLayer, wisataLayer, penginapanLayer, extrudeSource, linkSource, hoverSource].forEach(function (x) { x.changed(); });
        });
    });
    updateCompass();

    // 14. LANDING PAGE
    const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nWisata = wisataFeats.length, nInap = inapFeats.length, nWilayah = regionNames.length;

    const landing = document.createElement('div');
    landing.id = 'banua-landing';
    landing.innerHTML = `
        <div class="bl-slash-bg" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="bl-particles" aria-hidden="true"></div>
        <div class="bl-watermark" aria-hidden="true">BANUA</div>
        <div class="bl-compass-bg" aria-hidden="true">${ASTROLABE_SVG}</div>
        <div class="bl-bar">
            <button class="banua-btn" id="bl-theme" type="button"><span></span></button>
            <button class="banua-btn" data-bl="skip" type="button"><span>Lewati &rsaquo;</span></button>
        </div>

        <header class="bl-hero bl-hero-open">
            <span class="bl-eyebrow"><b>◆</b> Kalimantan Selatan // WebGIS</span>
            <h1 class="bl-title">JELAJAH <em>BANUA</em></h1>
            <p class="bl-tagline">Peta Wisata &amp; Penginapan Kalimantan Selatan</p>
            <div class="bl-hero-meta" aria-hidden="true">
                <span><b>${nWisata}</b> Destinasi</span>
                <i>/</i>
                <span><b>${nInap}</b> Penginapan</span>
                <i>/</i>
                <span><b>${nWilayah}</b> Kab/Kota</span>
            </div>
            <div class="bl-cta-row">
                <button class="banua-btn active bl-cta" data-bl="enter" type="button"><span>Masuk ke Peta &rarr;</span></button>
                <button class="bl-scroll" data-bl="scroll" type="button">Gulir untuk tahu lebih lanjut &darr;</button>
            </div>
        </header>

        <section class="bl-sec">
            <h2 class="bl-h">Tentang proyek</h2>
            <p class="bl-p">Jelajah Banua adalah WebGIS yang memetakan destinasi wisata dan penginapan di Kalimantan Selatan. Setiap destinasi dilengkapi alamat, harga tiket, dan jam buka, ditambah dua penginapan terdekat lengkap dengan jarak dan waktu tempuh lewat jalan, sehingga merencanakan perjalanan jadi lebih mudah.</p>
            <p class="bl-p">Proyek ini dibuat sebagai tugas UAS mata kuliah Geoinformatika.</p>
        </section>

        <section class="bl-sec">
            <h2 class="bl-h">Dalam angka</h2>
            <div class="bl-stats">
                <div><b>${nWisata}</b><span>Destinasi wisata</span></div>
                <div><b>${nInap}</b><span>Penginapan</span></div>
                <div><b>${nWilayah}</b><span>Kabupaten/kota</span></div>
            </div>
        </section>

        <section class="bl-sec">
            <h2 class="bl-h">Fitur utama</h2>
            <div class="bl-grid">
                <div class="bl-card"><i class="fas fa-compass"></i><h3>Jelajah destinasi</h3><p>Cari nama wisata, lalu saring berdasarkan wilayah dan kategori.</p></div>
                <div class="bl-card"><i class="fas fa-bed"></i><h3>Penginapan terdekat</h3><p>Setiap destinasi menampilkan dua penginapan terdekat di sekitarnya.</p></div>
                <div class="bl-card"><i class="fas fa-road"></i><h3>Rute via jalan</h3><p>Jarak dan waktu tempuh dihitung lewat jalan, bukan garis lurus.</p></div>
                <div class="bl-card"><i class="fas fa-adjust"></i><h3>Mode terang &amp; gelap</h3><p>Pilih tampilan yang nyaman di mata, siang maupun malam.</p></div>
            </div>
        </section>

        <section class="bl-sec">
            <h2 class="bl-h">Tentang kami</h2>
            <dl class="bl-dl">
                <dt>Kelompok</dt><dd>ReBanua</dd>
                <dt>Anggota</dt><dd>Dillon Riffa Harits<br>Muhammad Rizky Ramadhani</dd>
                <dt>Mata kuliah</dt><dd>Geoinformatika</dd>
                <dt>Dosen pengampu</dt><dd>Erika Maulidya, S.Kom., M.Kom.</dd>
                <dt>Asisten dosen</dt><dd>Muhammad Ryan Rizky Rahmadi, S.Kom.</dd>
            </dl>
        </section>

        <section class="bl-sec">
            <h2 class="bl-h">Sumber data &amp; kredit</h2>
            <ul class="bl-list">
                <li>Daftar destinasi wisata dikumpulkan dari pemberitaan media.</li>
                <li>Koordinat destinasi dan data penginapan dikumpulkan manual dari Google Maps.</li>
                <li>
                    SHP Batas Kabupaten/Kota Kalsel: RBI Badan Informasi Geospasial (BIG) via 
                    <a href="https://www.indonesia-geospasial.com/2020/01/shp-rbi-provinsi-kalimantan-selatan.html" target="_blank" rel="noopener noreferrer">Indonesia Geospasial</a>
                </li>
                <li>Rute jalan dihitung dengan <a href="https://project-osrm.org" target="_blank" rel="noopener">OSRM</a> menggunakan data &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors.</li>
                <li>Dibuat dengan QGIS dan OpenLayers.</li>
            </ul>
        </section>

        <footer class="bl-foot">
            <button class="banua-btn active bl-cta" data-bl="enter" type="button"><span>Masuk ke Peta &rarr;</span></button>
        </footer>
    `;
    document.body.appendChild(landing);

    const landingThemeBtn = landing.querySelector('#bl-theme');
    function syncLandingTheme() {
        const light = document.documentElement.dataset.theme === 'light';
        landingThemeBtn.querySelector('span').innerHTML = light
            ? '<i class="fas fa-moon"></i> Mode Gelap'
            : '<i class="fas fa-sun"></i> Mode Terang';
    }
    new MutationObserver(syncLandingTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    syncLandingTheme();

    let landingOpen = true;
    function openLanding() {
        landing.scrollTop = 0;
        landing.classList.remove('out');
        landingOpen = true;
    }
    function closeLanding(animated) {
        if (!landingOpen || themeBusy) return;
        landingOpen = false;
        const finish = () => landing.classList.add('out');
        if (!animated || reduceMotion()) { finish(); return; }
        themeBusy = true;
        wipe.className = 'to-' + (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
        wipe.querySelector('.banua-wipe-text').textContent = 'JELAJAH BANUA';
        void wipe.offsetWidth;
        wipe.classList.add('run');
        setTimeout(finish, 310);
        setTimeout(() => { wipe.className = ''; themeBusy = false; }, 680);
    }

    landing.addEventListener('click', function (e) {
        if (e.target.closest('[data-bl="enter"]')) closeLanding(true);
        else if (e.target.closest('[data-bl="skip"]')) closeLanding(false);
        else if (e.target.closest('[data-bl="scroll"]')) {
            landing.scrollTo({ top: landing.querySelector('.bl-sec').offsetTop, behavior: reduceMotion() ? 'auto' : 'smooth' });
        }
        else if (e.target.closest('#bl-theme')) {
            switchTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light');
        }
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && landingOpen) closeLanding(false);
    });

    const reopenBtn = document.getElementById('banua-reopen-landing');
    if (reopenBtn) reopenBtn.addEventListener('click', openLanding);
    moveInd();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveInd);

    function kalselHomePad() {
        if (isMobile()) return [88, 18, 128, 18];
        const rightW = panel.classList.contains('collapsed')
            ? (rail.offsetWidth || 65) + 32
            : (rightCol.offsetWidth || 380) + 32;
        return [54, rightW, 102, 86];
    }

    function kalselHomeExtent() {
        // Compute tight extent of main Kalsel province (Tabalong -> Tanah Laut & Pulau Laut)
        // ignoring tiny far-offshore islets at ~117.4E / -4.9S so mainland centers cleanly!
        const ext = ol.extent.createEmpty();
        const maxLon = 116.68, minLat = -4.22;
        srcOf(boundaryLayer).getFeatures().forEach(f => {
            const g = f.getGeometry();
            const polys = g.getType() === 'MultiPolygon' ? g.getCoordinates() : [g.getCoordinates()];
            polys.forEach(p => {
                const pe = ol.extent.boundingExtent(p[0]);
                const ll0 = ol.proj.toLonLat([pe[0], pe[1]]);
                const ll1 = ol.proj.toLonLat([pe[2], pe[3]]);
                if (ll0[0] <= maxLon && ll1[1] >= minLat) ol.extent.extend(ext, pe);
            });
        });
        return ol.extent.isEmpty(ext) ? kalselExtent : ext;
    }

    function fitKalselHome(duration) {
        const ext = kalselHomeExtent();
        if (ol.extent.isEmpty(ext)) return;
        const pad = kalselHomePad();
        const size = map.getSize();
        const aw = Math.max(60, size[0] - pad[1] - pad[3]);
        const ah = Math.max(60, size[1] - pad[0] - pad[2]);
        const res = Math.max((ext[2] - ext[0]) / aw, (ext[3] - ext[1]) / ah);
        const targetZ = Math.max(view.getMinZoom() || 0, Math.min(11, view.getZoomForResolution(res)));
        const finalRes = view.getResolutionForZoom(targetZ);
        const ce = [(ext[0] + ext[2]) / 2, (ext[1] + ext[3]) / 2];
        // Offset center so mainland sits dead-center inside the unobstructed viewport rectangle
        const offX = (pad[1] - pad[3]) / 2 * finalRes;
        const offY = (pad[0] - pad[2]) / 2 * finalRes;
        view.animate({
            center: [ce[0] + offX, ce[1] + offY],
            zoom: targetZ,
            rotation: 0,
            duration: duration || 0
        });
    }

    refreshPanel();
    requestAnimationFrame(() => fitKalselHome(0));

    // ===== 15. MODAL 3D VIEWER (MODULAR SHARED STAGE + ZERO-THREE LAZY REGISTRY) =====
    const v3dModal = document.getElementById('v3d-modal');
    const v3dCanvasHost = document.getElementById('v3d-canvas-host');
    const v3dTitleEl = document.getElementById('v3d-title');
    const v3dSubtitleEl = document.getElementById('v3d-subtitle');
    const v3dWatermarkEl = document.getElementById('v3d-watermark');
    const v3dLoadingTextEl = document.getElementById('v3d-loading-text');
    const v3dCloseBtn = document.getElementById('v3d-close-btn');
    const v3dResetBtn = document.getElementById('v3d-reset-btn');
    const v3dRetryBtn = document.getElementById('v3d-retry-btn');
    const v3dReloadBtn = document.getElementById('v3d-reload-btn');
    const v3dErrorTitle = document.getElementById('v3d-error-title');
    const v3dErrorDesc = document.getElementById('v3d-error-desc');

    const V3D_BG_SELECTORS = ['#map', '#banua-left-col', '#banua-right-col', '#banua-legend', '#banua-bottom-dock', '#banua-left-controls'];
    let v3dOpen = false;
    let v3dInstance = null;
    let v3dModule = null;
    let v3dRegistry = null;
    let v3dActiveConfig = null;
    let v3dLastTrigger = null;
    let v3dOpenToken = 0;
    let v3dIdleTimer = null;

    function renderV3dTriggerHtml(cfg) {
        if (!cfg) return '';
        return '<button type="button" class="v3d-trigger-btn" id="v3d-open-btn" aria-haspopup="dialog" aria-controls="v3d-modal" data-v3d-id="' + esc(cfg.id) + '">' +
            '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">' +
                '<polygon points="12 2.5 21 7.5 21 16.5 12 21.5 3 16.5 3 7.5"></polygon>' +
                '<polyline points="3 7.5 12 12.5 21 7.5"></polyline>' +
                '<line x1="12" y1="12.5" x2="12" y2="21.5"></line>' +
            '</svg>' +
            '<span>Lihat 3D</span>' +
        '</button>';
    }

    function applyV3dChrome(cfg) {
        if (!cfg) return;
        if (v3dTitleEl) v3dTitleEl.textContent = cfg.title || 'Jelajah Banua 3D';
        if (v3dSubtitleEl) v3dSubtitleEl.textContent = cfg.subtitle || 'Kalimantan Selatan';
        if (v3dWatermarkEl) v3dWatermarkEl.textContent = cfg.watermark || 'BANUA';
        if (v3dLoadingTextEl) v3dLoadingTextEl.textContent = 'Memuat model 3D ' + (cfg.title || '') + '...';
    }

    // Load lightweight zero-Three.js registry lazily so button gating never pulls Three.js upfront
    import('./viewer3d/registry.js?v=1').then(mod => {
        v3dRegistry = mod;
        // Backfill button immediately if user already opened a destination card before import finished
        if (selected && selected.kind === 'wisata') {
            const slot = document.getElementById('v3d-trigger-slot');
            if (slot) slot.innerHTML = renderV3dTriggerHtml(v3dRegistry.get3DConfig(selected.f));
        }
    }).catch(err => {
        console.warn('3D Registry load error:', err);
    });

    function setV3dState(state, errMsg) {
        if (!v3dModal) return;
        v3dModal.dataset.state = state;
        if (state === 'error' && errMsg) {
            if (v3dErrorTitle) v3dErrorTitle.textContent = 'Gagal memuat pratinjau 3D';
            if (v3dErrorDesc) v3dErrorDesc.textContent = errMsg;
        }
    }

    function setBackgroundInert(inert) {
        V3D_BG_SELECTORS.forEach(sel => {
            const el = document.querySelector(sel);
            if (!el) return;
            if (inert) el.setAttribute('inert', '');
            else el.removeAttribute('inert');
        });
    }

    function destroyV3dInstance() {
        if (v3dInstance) {
            try { v3dInstance.dispose(); } catch (e) {}
            v3dInstance = null;
        }
        if (v3dCanvasHost) v3dCanvasHost.innerHTML = '';
    }

    function focusCloseBtn() {
        if (v3dOpen && v3dCloseBtn && document.body.contains(v3dCloseBtn)) {
            v3dCloseBtn.focus({ preventScroll: true });
        }
    }

    async function mountV3dScene(token, cfg) {
        if (!v3dModal || !v3dCanvasHost || !cfg) return;
        applyV3dChrome(cfg);
        setV3dState('loading');
        destroyV3dInstance();

        try {
            if (!v3dModule) {
                v3dModule = await import('./viewer3d.js?v=4');
            }
            if (!v3dOpen || token !== v3dOpenToken) return;

            const currentTheme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
            const instance = await v3dModule.createViewer3D({
                hostEl: v3dCanvasHost,
                config: cfg,
                theme: currentTheme,
                onStateChange: st => {
                    if (!v3dOpen || token !== v3dOpenToken) return;
                    if (st === 'context-restored') {
                        mountV3dScene(++v3dOpenToken, v3dActiveConfig);
                        return;
                    }
                    setV3dState(st);
                    if (st === 'ready' && !v3dModal.contains(document.activeElement)) {
                        requestAnimationFrame(focusCloseBtn);
                    }
                }
            });
            if (!v3dOpen || token !== v3dOpenToken) {
                try { instance.dispose(); } catch (e) {}
                return;
            }
            v3dInstance = instance;
            window.__banuaV3dDebug = () => (v3dInstance ? v3dInstance.getDebugInfo() : null);
        } catch (err) {
            if (!v3dOpen || token !== v3dOpenToken) return;
            const msg = err && /webgl/i.test(String(err.message))
                ? 'Browser atau kartu grafis tidak mendukung WebGL. Aktifkan akselerasi perangkat keras lalu coba lagi.'
                : 'Gagal memuat modul 3D dari jaringan. Periksa koneksi internet Anda, lalu tekan Coba lagi.';
            setV3dState('error', msg);
            console.warn('3D Viewer load error:', err);
        }
    }

    function openV3dModal(triggerEl, cfg) {
        if (!v3dModal) return;
        const resolved = cfg || (v3dRegistry ? v3dRegistry.get3DConfig('Patung Bekantan Siring') : null);
        if (!resolved) return;

        if (v3dIdleTimer) {
            clearTimeout(v3dIdleTimer);
            v3dIdleTimer = null;
        }
        v3dLastTrigger = triggerEl || document.activeElement;
        v3dActiveConfig = resolved;
        v3dOpen = true;
        const token = ++v3dOpenToken;

        applyV3dChrome(resolved);
        document.body.classList.add('v3d-scroll-lock');
        setBackgroundInert(true);
        v3dModal.setAttribute('aria-hidden', 'false');
        v3dModal.classList.add('is-open');

        // Flush style commit so visibility:visible is live before focusing Close
        void v3dModal.offsetWidth;
        focusCloseBtn();
        requestAnimationFrame(focusCloseBtn);
        mountV3dScene(token, resolved);
    }

    // Expose controlled dev/QA hook to open any registered destination (e.g. Sabilal Muhtadin)
    window.__banuaOpen3D = featureOrName => {
        if (!v3dRegistry) return false;
        const cfg = typeof featureOrName === 'object' && featureOrName && featureOrName.builderKey
            ? featureOrName
            : v3dRegistry.get3DConfig(featureOrName);
        if (!cfg) return false;
        openV3dModal(null, cfg);
        return true;
    };

    function closeV3dModal() {
        if (!v3dModal || !v3dOpen) return;
        v3dOpen = false;
        ++v3dOpenToken;

        destroyV3dInstance();
        window.__banuaV3dDebug = null;

        v3dModal.classList.remove('is-open');
        v3dModal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('v3d-scroll-lock');
        setBackgroundInert(false);

        if (v3dIdleTimer) clearTimeout(v3dIdleTimer);
        v3dIdleTimer = setTimeout(() => {
            if (!v3dOpen) setV3dState('idle');
            v3dIdleTimer = null;
        }, 220);

        if (v3dLastTrigger && typeof v3dLastTrigger.focus === 'function' && document.body.contains(v3dLastTrigger)) {
            v3dLastTrigger.focus({ preventScroll: true });
        }
        v3dLastTrigger = null;
    }

    if (v3dModal) {
        v3dModal.addEventListener('click', e => {
            if (e.target.closest('[data-v3d-close]') || e.target.closest('#v3d-close-btn')) {
                closeV3dModal();
            }
        });
        if (v3dResetBtn) {
            v3dResetBtn.addEventListener('click', () => {
                if (v3dInstance) v3dInstance.resetView();
            });
        }
        if (v3dRetryBtn) {
            v3dRetryBtn.addEventListener('click', () => {
                if (v3dOpen && v3dActiveConfig) {
                    v3dModule = null;
                    mountV3dScene(++v3dOpenToken, v3dActiveConfig);
                }
            });
        }
        if (v3dReloadBtn) {
            v3dReloadBtn.addEventListener('click', () => {
                if (v3dOpen && v3dActiveConfig) mountV3dScene(++v3dOpenToken, v3dActiveConfig);
            });
        }
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && v3dOpen) {
                e.stopPropagation();
                closeV3dModal();
            }
        }, true);
    }
});