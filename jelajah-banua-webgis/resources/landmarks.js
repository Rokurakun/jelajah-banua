/**
 * Jelajah Banua — Bespoke 2.5D Isometric Landmarks Module (ALL 80 Wisata + 3-Tier Penginapan)
 * Pure static JS, zero build step, synced with P3R x Metaphor CSS tokens.
 *
 * Load right BEFORE resources/script.js in index.html.
 */
(function (global) {
    'use strict';

    const ISO_X = 0.8660254; // cos(30 deg)
    const ISO_Y = 0.5;       // sin(30 deg)

    const normalizeKey = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');

    function hashStr(str) {
        let h = 2166136261 >>> 0;
        for (let i = 0; i < str.length; i++) {
            h ^= str.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return h >>> 0;
    }

    function makeRng(seed) {
        let s = (seed >>> 0) || 1;
        return () => {
            s = (s + 0x6D2B79F5) >>> 0;
            let t = Math.imul(s ^ (s >>> 15), 1 | s);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    // ===== STYLE OBJECT CACHE (keeps GC near zero for 60fps pan/tilt/rotate) =====
    const fillCache = new Map();
    const strokeCache = new Map();

    function getFill(color) {
        if (!color) return undefined;
        let f = fillCache.get(color);
        if (!f) {
            f = new ol.style.Fill({ color: color });
            fillCache.set(color, f);
        }
        return f;
    }

    function getStroke(color, width, lineDash) {
        if (!color || width === 0) return undefined;
        const w = width == null ? 0.9 : width;
        const key = color + '|' + w + '|' + (lineDash ? lineDash.join(',') : '');
        let s = strokeCache.get(key);
        if (!s) {
            s = new ol.style.Stroke({
                color: color,
                width: w,
                lineJoin: 'round',
                lineCap: 'round',
                lineDash: lineDash || undefined
            });
            strokeCache.set(key, s);
        }
        return s;
    }

    // ===== VISUAL OFFSETS FOR SUPER-TIGHT COORDINATE PAIRS (DO NOT EDIT GEOJSON!) =====
    // Offset in local screen-aligned S-scaled units [dx, dy] with a leader line back to true coord.
    const VISUAL_OFFSET = {
        'pasar terapung siring sungai martapura': { dx: -33, dy: -14, label: 'siring' }
    };

    function getVisualOffset(featureOrKey, kind) {
        if (kind === 'inap') return { dx: 0, dy: 0 };
        const key = typeof featureOrKey === 'string' ? normalizeKey(featureOrKey) : getKeyOf(featureOrKey, kind);
        return (key && VISUAL_OFFSET[key]) ? VISUAL_OFFSET[key] : { dx: 0, dy: 0 };
    }

    // ===== LOCKED P3R x METAPHOR MATERIAL PALETTES (DARK & LIGHT) =====
    function getPalette(isLight) {
        if (isLight) {
            return {
                isLight: true,
                cyan: '#0e7490', cyanBright: '#22d3ee', cyanSoft: '#67e8f9', cyanDeep: '#155e75',
                red: '#e11d48', redSoft: '#fda4af', redDeep: '#9f1239',
                gold: '#d97706', goldInk: '#b45309', goldBright: '#fbbf24', goldDeep: '#92400e',
                ink: '#0f172a', edge: '#334155', edgeSoft: '#64748b',
                shadow: 'rgba(15,23,42,0.22)', contact: 'rgba(15,23,42,0.34)',

                wall: ['#f8fafc', '#e2e8f0', '#cbd5e1'],
                white: ['#ffffff', '#f1f5f9', '#cbd5e1'],
                cream: ['#fef3c7', '#e7d3b4', '#c4aa82'],
                darkWall: ['#334155', '#1e293b', '#0f172a'],
                blueWall: ['#60a5fa', '#2563eb', '#1e40af'],
                shingle: ['#6e5240', '#543c2e', '#3b281e'],
                shingleDark: ['#523c30', '#3d2b22', '#261a14'],
                redRoof: ['#f87171', '#dc2626', '#991b1b'],
                maroon: ['#be123c', '#881337', '#500724'],
                terracotta: ['#fb923c', '#c2410c', '#7c2d12'],
                greenWall: ['#14b8a6', '#0f766e', '#115e59'],
                greenTrim: ['#34d399', '#059669', '#065f46'],
                lime: ['#a3e635', '#65a30d', '#3f6212'],
                orange: ['#fdba74', '#f97316', '#c2410c'],
                bekantan: ['#fb923c', '#ea580c', '#9a3412'],
                furLight: ['#f8fafc', '#e2e8f0', '#94a3b8'],
                furSlate: ['#64748b', '#475569', '#334155'],
                stone: ['#cbd5e1', '#94a3b8', '#64748b'],
                stoneDark: ['#64748b', '#475569', '#334155'],
                cliff: ['#a8a29e', '#78716c', '#44403c'],
                cliffDark: ['#78716c', '#57534e', '#292524'],
                cliffMoss: ['#84cc16', '#57534e', '#3f6212'],
                sand: ['#fef08a', '#e6c88a', '#bfa167'],
                sandWarm: ['#fde68a', '#d9a45b', '#a67638'],
                wood: ['#b48358', '#8d5e37', '#5c3c22'],
                woodDark: ['#6b4f3a', '#4a3525', '#2e2016'],
                steel: ['#e2e8f0', '#94a3b8', '#475569'],
                river: ['#a18056', '#8a6b44', '#6b5130'],
                riverFoam: 'rgba(224,242,254,0.72)',
                lake: ['#38bdf8', '#0284c7', '#0369a1'],
                sea: ['#22d3ee', '#0284c7', '#075985'],
                pool: ['#67e8f9', '#06b6d4', '#0e7490'],
                emeraldWater: ['#5eead4', '#0d9488', '#115e59'],
                grass: ['#86efac', '#4ade80', '#16a34a'],
                savannah: ['#bef264', '#84cc16', '#4d7c0f'],
                foliage: ['#4ade80', '#16a34a', '#166534'],
                foliageDeep: ['#22c55e', '#15803d', '#14532d'],
                pine: ['#34d399', '#047857', '#064e3b'],
                autumn: ['#fde047', '#f59e0b', '#b45309'],
                hillCleared: ['#d6b97a', '#b59454', '#8c703c'],
                pink: ['#f9a8d4', '#ec4899', '#be185d'],
                violet: ['#c4b5fd', '#8b5cf6', '#5b21b6'],
                windowDark: '#1e293b',
                windowLit: '#fbbf24',
                glass: ['#cffafe', '#22d3ee', '#0e7490'],
                caveDark: '#111827',
                leader: 'rgba(14,116,144,0.78)'
            };
        }
        return {
            isLight: false,
            cyan: '#00e5ff', cyanBright: '#67e8f9', cyanSoft: '#155e75', cyanDeep: '#083344',
            red: '#ff2a5f', redSoft: '#881337', redDeep: '#4c0519',
            gold: '#f5c542', goldInk: '#f5c542', goldBright: '#fde047', goldDeep: '#a16207',
            ink: '#f8fafc', edge: '#334155', edgeSoft: '#1e293b',
            shadow: 'rgba(0,0,0,0.55)', contact: 'rgba(0,0,0,0.7)',

            wall: ['#334155', '#1e293b', '#0f172a'],
            white: ['#e2e8f0', '#cbd5e1', '#64748b'],
            cream: ['#e7d3b4', '#b49a74', '#786245'],
            darkWall: ['#1e293b', '#0f172a', '#060911'],
            blueWall: ['#3b82f6', '#1d4ed8', '#1e3a8a'],
            shingle: ['#5e4536', '#422f24', '#261912'],
            shingleDark: ['#473429', '#32231b', '#1b120e'],
            redRoof: ['#f43f5e', '#be123c', '#7f1d2d'],
            maroon: ['#be123c', '#881337', '#4c0519'],
            terracotta: ['#fb923c', '#c2410c', '#7c2d12'],
            greenWall: ['#2dd4bf', '#0f766e', '#0a4946'],
            greenTrim: ['#34d399', '#10b981', '#065f46'],
            lime: ['#a3e635', '#65a30d', '#365314'],
            orange: ['#fdba74', '#ea580c', '#9a3412'],
            bekantan: ['#fb923c', '#ea580c', '#9a3412'],
            furLight: ['#e2e8f0', '#cbd5e1', '#64748b'],
            furSlate: ['#64748b', '#475569', '#1e293b'],
            stone: ['#94a3b8', '#64748b', '#334155'],
            stoneDark: ['#475569', '#334155', '#1e293b'],
            cliff: ['#78716c', '#57534e', '#292524'],
            cliffDark: ['#57534e', '#3f3a36', '#1c1917'],
            cliffMoss: ['#65a30d', '#44403c', '#292524'],
            sand: ['#fde68a', '#c9a66b', '#8f7242'],
            sandWarm: ['#fcd34d', '#b88644', '#7a5525'],
            wood: ['#9a6f47', '#734f2f', '#47301b'],
            woodDark: ['#59402e', '#3c2a1e', '#241810'],
            steel: ['#cbd5e1', '#64748b', '#334155'],
            river: ['#786346', '#5e4c34', '#403322'],
            riverFoam: 'rgba(103,232,249,0.58)',
            lake: ['#22d3ee', '#0e7490', '#083344'],
            sea: ['#06b6d4', '#0369a1', '#082f49'],
            pool: ['#67e8f9', '#0891b2', '#164e63'],
            emeraldWater: ['#2dd4bf', '#0f766e', '#042f2e'],
            grass: ['#34d399', '#059669', '#064e3b'],
            savannah: ['#a3e635', '#65a30d', '#365314'],
            foliage: ['#34d399', '#10b981', '#065f46'],
            foliageDeep: ['#10b981', '#047857', '#022c22'],
            pine: ['#10b981', '#065f46', '#022c22'],
            autumn: ['#fcd34d', '#d97706', '#92400e'],
            hillCleared: ['#c2a261', '#94783e', '#634f28'],
            pink: ['#f472b6', '#db2777', '#831843'],
            violet: ['#a78bfa', '#7c3aed', '#4c1d95'],
            windowDark: '#0b1220',
            windowLit: '#f5c542',
            glass: ['#a5f3fc', '#00e5ff', '#0e7490'],
            caveDark: '#05080f',
            leader: 'rgba(0,229,255,0.78)'
        };
    }

    // ===== 2.5D ISOMETRIC GEOMETRY KIT =====
    function createContext(env, off) {
        const trueCx = env.cx;
        const trueCy = env.cy;
        const S = env.S;
        const uf = env.uf;
        const spinAbout = env.spinAbout;
        const isoPoly = env.isoPoly;
        const P = getPalette(env.isLight);
        const styles = [];
        const trueCenter = [trueCx, trueCy];

        const odx = (off && off.dx) ? off.dx * S : 0;
        const ody = (off && off.dy) ? off.dy * S : 0;
        const cx = trueCx + odx;
        const cy = trueCy + ody;

        const pushGeom = (geom, fill, stroke, width, dash) => {
            styles.push(new ol.style.Style({
                geometry: spinAbout(geom, trueCenter),
                fill: fill ? getFill(fill) : undefined,
                stroke: stroke ? getStroke(stroke, width, dash) : undefined
            }));
        };

        // If this landmark has a visual offset, draw a crisp thin leader line to the real GeoJSON coordinate
        if (odx !== 0 || ody !== 0) {
            pushGeom(new ol.geom.LineString([trueCenter, [cx, cy]]), null, P.leader, 1.2, [3, 3]);
            const dotR = 2.6 * S;
            const dPts = [];
            for (let i = 0; i < 8; i++) {
                const a = (i / 8) * Math.PI * 2;
                dPts.push([trueCx + Math.cos(a) * dotR, trueCy + Math.sin(a) * dotR * 0.65]);
            }
            pushGeom(isoPoly(dPts), P.gold, P.cyan, 0.9);
        }

        const pt = (u, v, z) => [
            cx + (u - v) * ISO_X * S,
            cy + ((u + v) * ISO_Y * S) + ((z || 0) * S * uf)
        ];
        const pt2 = (dx, dy, dz) => [
            cx + dx * S,
            cy + dy * S + (dz || 0) * S * uf
        ];

        const poly2 = (pts, fill, stroke, width, dash) => {
            if (!pts || pts.length < 3) return;
            pushGeom(isoPoly(pts), fill, stroke, width, dash);
        };
        const poly = (pts3d, fill, stroke, width, dash) => {
            poly2(pts3d.map(p => pt(p[0], p[1], p[2] || 0)), fill, stroke, width, dash);
        };
        const line2 = (pts, stroke, width, dash) => {
            if (!pts || pts.length < 2) return;
            pushGeom(new ol.geom.LineString(pts), null, stroke, width == null ? 1 : width, dash);
        };
        const line3 = (pts3d, stroke, width, dash) => {
            line2(pts3d.map(p => pt(p[0], p[1], p[2] || 0)), stroke, width, dash);
        };

        const disc = (u, v, z, rx, ry, fill, stroke, width, segs) => {
            const n = segs || 16;
            const ryy = ry == null ? rx * 0.577 : ry;
            const c0 = pt(u, v, z || 0);
            const pts = [];
            for (let i = 0; i < n; i++) {
                const a = (i / n) * Math.PI * 2;
                pts.push([c0[0] + Math.cos(a) * rx * S, c0[1] + Math.sin(a) * ryy * S]);
            }
            poly2(pts, fill, stroke, width);
        };

        const cylinder = (u, v, z0, rx, ry, h, mats, stroke, segs) => {
            const n = segs || 16;
            const ryy = ry == null ? rx * 0.577 : ry;
            const b = pt(u, v, z0);
            const t = pt(u, v, z0 + h);
            const bot = [], top = [];
            for (let i = 0; i < n; i++) {
                const a = (i / n) * Math.PI * 2;
                const x = Math.cos(a) * rx * S;
                const y = Math.sin(a) * ryy * S;
                bot.push([b[0] + x, b[1] + y]);
                top.push([t[0] + x, t[1] + y]);
            }
            const half = Math.floor(n / 2);
            const leftIdx = [], rightIdx = [];
            const mid = (half + n) / 2;
            for (let i = half; i <= n; i++) {
                const idx = i % n;
                if (i <= Math.ceil(mid)) leftIdx.push(idx);
                if (i >= Math.floor(mid)) rightIdx.push(idx);
            }
            if (leftIdx.length >= 2) {
                poly2(leftIdx.map(i => bot[i]).concat(leftIdx.slice().reverse().map(i => top[i])), mats[1], stroke || null, 0.7);
            }
            if (rightIdx.length >= 2) {
                poly2(rightIdx.map(i => bot[i]).concat(rightIdx.slice().reverse().map(i => top[i])), mats[2], stroke || null, 0.7);
            }
            poly2(top, mats[0], stroke || P.edge, 0.8);
        };

        const oval = (u, v, z, rx, rz, fill, stroke, width, segs) => {
            const n = segs || 12;
            const c0 = pt(u, v, z);
            const pts = [];
            for (let i = 0; i < n; i++) {
                const a = (i / n) * Math.PI * 2;
                pts.push([c0[0] + Math.cos(a) * rx * S, c0[1] + Math.sin(a) * rz * S * uf]);
            }
            poly2(pts, fill, stroke, width);
        };

        const oval2 = (dx, dy, dz, rx, rz, fill, stroke, width, segs) => {
            const n = segs || 12;
            const c0 = pt2(dx, dy, dz);
            const pts = [];
            for (let i = 0; i < n; i++) {
                const a = (i / n) * Math.PI * 2;
                pts.push([c0[0] + Math.cos(a) * rx * S, c0[1] + Math.sin(a) * rz * S * uf]);
            }
            poly2(pts, fill, stroke, width);
        };

        const shadowBox = (u0, v0, du, dv, h, z0) => {
            const zz = z0 || 0;
            const B = pt(u0, v0, zz), R = pt(u0 + du, v0, zz), T = pt(u0 + du, v0 + dv, zz);
            const sx = h * 0.52 * S, sy = -h * 0.22 * S;
            poly2([[B[0] + sx, B[1] + sy], [R[0] + sx * 1.15, R[1] + sy], [T[0] + sx * 0.85, T[1] + sy * 0.55], T, R, B], P.shadow, null, 0);
        };

        const shadowDisc = (u, v, z, rx, ry) => disc(u + 1.6, v - 1.6, z, rx, ry, P.shadow, null, 0, 16);

        const box = (u0, v0, z0, du, dv, h, mats, opts) => {
            const o = opts || {};
            const st = o.stroke === undefined ? P.edge : o.stroke;
            const sw = o.sw == null ? 0.78 : o.sw;
            const B = pt(u0, v0, z0), R = pt(u0 + du, v0, z0), L = pt(u0, v0 + dv, z0), T = pt(u0 + du, v0 + dv, z0);
            const Bh = pt(u0, v0, z0 + h), Rh = pt(u0 + du, v0, z0 + h), Lh = pt(u0, v0 + dv, z0 + h), Th = pt(u0 + du, v0 + dv, z0 + h);
            if (o.shadow) shadowBox(u0, v0, du, dv, h, z0);
            if (!o.noLeft)  poly2([B, L, Lh, Bh], mats[1], st, sw);
            if (!o.noRight) poly2([B, R, Rh, Bh], mats[2], st, sw);
            if (!o.noTop)   poly2([Bh, Lh, Th, Rh], mats[0], o.topStroke === undefined ? st : o.topStroke, sw);
            return { B, R, L, T, Bh, Rh, Lh, Th };
        };

        const pyramidRoof = (u0, v0, z0, du, dv, h, mats, opts) => {
            const o = opts || {};
            const ov = o.overhang || 0;
            const st = o.stroke === undefined ? P.edge : o.stroke;
            const sw = o.sw == null ? 0.75 : o.sw;
            const uu0 = u0 - ov, vv0 = v0 - ov, ddu = du + ov * 2, ddv = dv + ov * 2;
            const B = pt(uu0, vv0, z0), R = pt(uu0 + ddu, vv0, z0), L = pt(uu0, vv0 + ddv, z0), T = pt(uu0 + ddu, vv0 + ddv, z0);
            const apex = pt(uu0 + ddu * 0.5, vv0 + ddv * 0.5, z0 + h);
            poly2([L, T, apex], mats[1], st, sw);
            poly2([R, T, apex], mats[2], st, sw);
            poly2([B, L, apex], mats[0], st, sw);
            poly2([B, R, apex], mats[2], st, sw);
            if (o.ribs) {
                for (let i = 1; i <= o.ribs; i++) {
                    const t = i / (o.ribs + 1);
                    const pB = [B[0] + (apex[0] - B[0]) * t, B[1] + (apex[1] - B[1]) * t];
                    const pL = [L[0] + (apex[0] - L[0]) * t, L[1] + (apex[1] - L[1]) * t];
                    const pR = [R[0] + (apex[0] - R[0]) * t, R[1] + (apex[1] - R[1]) * t];
                    line2([pL, pB, pR], P.contact, 0.52);
                }
            }
            return apex;
        };

        const gableRoof = (u0, v0, z0, du, dv, h, axis, mats, opts) => {
            const o = opts || {};
            const ov = o.overhang == null ? 0.55 : o.overhang;
            const st = o.stroke === undefined ? P.edge : o.stroke;
            const sw = o.sw == null ? 0.75 : o.sw;
            const uu0 = u0 - ov, vv0 = v0 - ov, ddu = du + ov * 2, ddv = dv + ov * 2;
            const B = pt(uu0, vv0, z0), R = pt(uu0 + ddu, vv0, z0), L = pt(uu0, vv0 + ddv, z0), T = pt(uu0 + ddu, vv0 + ddv, z0);
            if (axis === 'u') {
                const r0 = pt(uu0, vv0 + ddv * 0.5, z0 + h);
                const r1 = pt(uu0 + ddu, vv0 + ddv * 0.5, z0 + h);
                poly2([L, T, r1, r0], mats[0], st, sw);
                poly2([R, T, r1], o.gableMat || mats[2], st, sw);
                poly2([B, R, r1, r0], mats[2], st, sw);
                poly2([B, L, r0], o.gableMat || mats[1], st, sw);
            } else {
                const r0 = pt(uu0 + ddu * 0.5, vv0, z0 + h);
                const r1 = pt(uu0 + ddu * 0.5, vv0 + ddv, z0 + h);
                poly2([R, T, r1, r0], mats[2], st, sw);
                poly2([L, T, r1], o.gableMat || mats[1], st, sw);
                poly2([B, L, r1, r0], mats[0], st, sw);
                poly2([B, R, r0], o.gableMat || mats[2], st, sw);
            }
        };

        const aFrame = (u0, v0, z0, du, dv, h, axis, mats, wallMat) => {
            gableRoof(u0, v0, z0, du, dv, h, axis, mats, { overhang: 0.35, gableMat: wallMat || P.wood[1] });
        };

        const finial = (u, v, z0, h, color, stroke) => {
            line2([pt(u, v, z0), pt(u, v, z0 + h)], stroke || color, 1.3);
            oval(u, v, z0 + h * 0.24, 0.85, 0.7, color, stroke || P.edge, 0.45, 6);
            oval(u, v, z0 + h * 0.54, 0.58, 0.5, color, stroke || P.edge, 0.4, 6);
            oval(u, v, z0 + h * 0.82, 0.34, 0.34, color, null, 0, 6);
        };

        const stiltPosts = (u0, v0, zBase, zTop, du, dv, nu, nv, color) => {
            const col = color || P.woodDark[2];
            for (let i = 0; i <= nu; i++) {
                const u = u0 + (du * i) / Math.max(1, nu);
                line3([[u, v0, zBase], [u, v0, zTop]], col, 1.05);
            }
            for (let j = 1; j <= nv; j++) {
                const v = v0 + (dv * j) / Math.max(1, nv);
                line3([[u0, v, zBase], [u0, v, zTop]], col, 1.05);
            }
        };

        const fence = (u0, v0, u1, v1, z0, h, posts, railColor, postColor) => {
            for (let i = 0; i <= posts; i++) {
                const t = i / Math.max(1, posts);
                const u = u0 + (u1 - u0) * t, v = v0 + (v1 - v0) * t;
                line3([[u, v, z0], [u, v, z0 + h]], postColor || railColor, 0.85);
            }
            line3([[u0, v0, z0 + h * 0.85], [u1, v1, z0 + h * 0.85]], railColor, 0.95);
            line3([[u0, v0, z0 + h * 0.35], [u1, v1, z0 + h * 0.35]], railColor, 0.65);
        };

        const palm = (u, v, z0, h, leafColor, tipColor) => {
            const p0 = pt(u, v, z0);
            const p1 = pt(u + 0.3, v + 0.1, z0 + h * 0.55);
            const p2 = pt(u + 0.1, v - 0.1, z0 + h);
            line2([p0, p1, p2], P.woodDark[1], 1.25);
            [[-3.0, 0.5], [-2.0, 1.8], [0.2, 2.1], [2.2, 1.6], [3.1, 0.2], [2.0, -1.4], [-1.7, -1.3]].forEach((d, idx) => {
                const mid = [p2[0] + d[0] * 0.55 * S, p2[1] + (d[1] * 0.45 + 0.9) * S * uf];
                const tip = [p2[0] + d[0] * S, p2[1] + (d[1] * 0.3 - 0.7) * S * uf];
                line2([p2, mid, tip], idx % 2 === 0 ? (leafColor || P.foliage[1]) : (tipColor || P.foliage[0]), 1.25);
            });
        };

        const tree = (u, v, z0, trunkH, r, mats) => {
            const m = mats || P.foliage;
            if (trunkH > 0) line3([[u, v, z0], [u, v, z0 + trunkH]], P.woodDark[1], 1.4);
            const cz = z0 + trunkH + r * 0.55;
            oval(u, v, cz, r, r * 0.8, m[2], P.contact, 0.48, 10);
            oval(u - 0.35, v + 0.35, cz + r * 0.25, r * 0.76, r * 0.62, m[1], null, 0, 9);
            oval(u - 0.55, v + 0.6, cz + r * 0.46, r * 0.44, r * 0.35, m[0], null, 0, 7);
        };

        const pine = (u, v, z0, h, r, mats) => {
            const m = mats || P.pine;
            line3([[u, v, z0], [u, v, z0 + h * 0.45]], P.woodDark[1], 1.25);
            for (let t = 0; t < 3; t++) {
                const zt = z0 + h * (0.28 + t * 0.22);
                const rt = r * (1 - t * 0.24);
                const ht = h * 0.38;
                const bL = pt(u - rt, v, zt), bR = pt(u + rt, v, zt), apex = pt(u, v, zt + ht);
                poly2([bL, bR, apex], m[t === 2 ? 0 : (t === 1 ? 1 : 2)], P.contact, 0.45);
            }
        };

        const gazebo = (u, v, z0, w, d, h, roofMats, postColor) => {
            const u0 = u - w * 0.5, v0 = v - d * 0.5;
            box(u0, v0, z0, w, d, 0.6, P.wood, { stroke: P.edge, sw: 0.55 });
            stiltPosts(u0 + 0.2, v0 + 0.2, z0 + 0.6, z0 + h, w - 0.4, d - 0.4, 1, 1, postColor || P.woodDark[0]);
            pyramidRoof(u0, v0, z0 + h - 0.2, w, d, w * 0.52, roofMats || P.shingle, { overhang: 0.65, ribs: 1 });
        };

        const umbrella = (u, v, z0, h, r, c1, c2) => {
            line3([[u, v, z0], [u, v, z0 + h]], P.steel[0], 0.85);
            const apex = pt(u, v, z0 + h + r * 0.55);
            const pts = [];
            for (let i = 0; i <= 6; i++) {
                const a = (i / 6) * Math.PI * 2;
                const c0 = pt(u, v, z0 + h);
                pts.push([c0[0] + Math.cos(a) * r * S, c0[1] + Math.sin(a) * r * 0.58 * S]);
            }
            for (let i = 0; i < 6; i++) {
                poly2([pts[i], pts[i + 1], apex], i % 2 === 0 ? c1 : (c2 || P.white[0]), P.contact, 0.35);
            }
        };

        const jukung = (u, v, z0, len, hullColor, trimColor, produceColor, hatColor, axis) => {
            const hl = len * 0.5, hw = len * 0.17;
            const dir = axis === 'v' ? [0, 1] : [1, 0];
            const perp = axis === 'v' ? [1, 0] : [0, 1];
            const p = (s, w, z) => pt(u + dir[0] * s + perp[0] * w, v + dir[1] * s + perp[1] * w, z0 + (z || 0));
            poly2([p(-hl, 0, -0.05), p(-hl * 0.5, hw * 1.1, -0.05), p(hl * 0.5, hw * 1.1, -0.05), p(hl, 0, -0.05), p(hl * 0.5, -hw * 1.1, -0.05), p(-hl * 0.5, -hw * 1.1, -0.05)], P.shadow, null, 0);
            poly2([p(-hl, 0, 1.0), p(-hl * 0.55, hw, 0.6), p(hl * 0.55, hw, 0.6), p(hl, 0, 1.1), p(hl * 0.55, -hw, 0.4), p(-hl * 0.55, -hw, 0.4)], hullColor, P.contact, 0.6);
            poly2([p(-hl * 0.75, 0, 0.8), p(-hl * 0.4, hw * 0.6, 0.65), p(hl * 0.4, hw * 0.6, 0.65), p(hl * 0.75, 0, 0.8), p(hl * 0.4, -hw * 0.6, 0.65), p(-hl * 0.4, -hw * 0.6, 0.65)], trimColor || P.woodDark[1], null, 0);
            if (produceColor) oval(u + dir[0] * len * 0.14, v + dir[1] * len * 0.14, z0 + 1.25, 1.45, 0.9, produceColor, P.contact, 0.4, 7);
            if (hatColor) {
                const vx = u - dir[0] * len * 0.16, vy = v - dir[1] * len * 0.16;
                oval(vx, vy, z0 + 1.35, 0.72, 0.9, trimColor || P.red, P.contact, 0.35, 6);
                poly2([pt(vx + perp[0] * 1.0, vy + perp[1] * 1.0, z0 + 2.1), pt(vx - perp[0] * 1.0, vy - perp[1] * 1.0, z0 + 2.1), pt(vx, vy, z0 + 3.0)], hatColor, P.contact, 0.4);
            }
        };

        const klotok = (u, v, z0, len, hullColor, roofColor, axis) => {
            const hl = len * 0.5, hw = len * 0.18;
            const dir = axis === 'v' ? [0, 1] : [1, 0];
            const perp = axis === 'v' ? [1, 0] : [0, 1];
            const p = (s, w, z) => pt(u + dir[0] * s + perp[0] * w, v + dir[1] * s + perp[1] * w, z0 + (z || 0));
            poly2([p(-hl, 0, 1.2), p(-hl * 0.55, hw, 0.8), p(hl * 0.6, hw, 0.8), p(hl, 0, 1.3), p(hl * 0.6, -hw, 0.5), p(-hl * 0.55, -hw, 0.5)], hullColor, P.contact, 0.65);
            poly2([p(-hl * 0.5, -hw * 0.8, 1.5), p(hl * 0.45, -hw * 0.8, 1.5), p(hl * 0.45, hw * 0.8, 1.5), p(-hl * 0.5, hw * 0.8, 1.5)], roofColor, P.edge, 0.6);
            line2([p(-hl * 0.5, 0, 1.7), p(hl * 0.45, 0, 1.7)], P.white[0], 0.6);
        };

        const windows = (u0, v0, z0, span, rows, cols, rowStep, wH, face, color) => {
            const fill = color || P.windowLit;
            const gap = span / Math.max(1, cols);
            const ww = gap * 0.56, pad = (gap - ww) * 0.5;
            for (let r = 0; r < rows; r++) {
                const zz = z0 + r * rowStep;
                for (let c0 = 0; c0 < cols; c0++) {
                    const off0 = c0 * gap + pad;
                    if (face === 'left') {
                        poly([[u0, v0 + off0, zz], [u0, v0 + off0 + ww, zz], [u0, v0 + off0 + ww, zz + wH], [u0, v0 + off0, zz + wH]], fill, null, 0);
                    } else {
                        poly([[u0 + off0, v0, zz], [u0 + off0 + ww, v0, zz], [u0 + off0 + ww, v0, zz + wH], [u0 + off0, v0, zz + wH]], fill, null, 0);
                    }
                }
            }
        };

        const ripples = (u0, v0, u1, v1, z, color, count) => {
            const n = count || 4;
            for (let i = 0; i < n; i++) {
                const t = (i + 0.5) / n;
                const u = u0 + (u1 - u0) * t, v = v0 + (v1 - v0) * ((i % 2) ? 0.35 : 0.72);
                line3([[u - 2.0, v, z], [u + 2.0, v, z]], color || P.riverFoam, 0.72);
            }
        };

        const signBlocks = (u0, v0, z0, count, w, h, colors) => {
            const gap = w * 1.18;
            for (let i = 0; i < count; i++) {
                const col = colors[i % colors.length];
                box(u0 + i * gap, v0, z0, w * 0.9, 1.0, h, [col, col, P.edge], { stroke: P.edge, sw: 0.45 });
            }
        };

        // Arch portal along u axis
        const archGate = (u0, v0, z0, w, d, h, mats, accentColor) => {
            const pw = w * 0.25;
            box(u0, v0, z0, pw, d, h, mats, { stroke: P.edge, sw: 0.7 });
            box(u0 + w - pw, v0, z0, pw, d, h, mats, { stroke: P.edge, sw: 0.7 });
            box(u0 - 0.5, v0 - 0.2, z0 + h * 0.72, w + 1.0, d + 0.4, h * 0.32, mats, { stroke: accentColor || P.gold, sw: 0.75 });
            // Arch curve inner fill
            poly([
                [u0 + pw, v0, z0 + h * 0.72], [u0 + w - pw, v0, z0 + h * 0.72],
                [u0 + w - pw, v0, z0 + h * 0.5], [u0 + w * 0.5, v0, z0 + h * 0.7], [u0 + pw, v0, z0 + h * 0.5]
            ], accentColor || mats[0], P.edge, 0.5);
        };

        return {
            cx, cy, S, uf, P, styles,
            pt, pt2, poly, poly2, line2, line3, disc, cylinder, oval, oval2,
            shadowBox, shadowDisc, box, pyramidRoof, gableRoof, aFrame, finial,
            stiltPosts, fence, palm, tree, pine, gazebo, umbrella, jukung, klotok,
            windows, ripples, signBlocks, archGate, pushGeom
        };
    }

    // ===== SHARED PARAMETERIZED DIORAMA FACTORIES (so all 80 stay crisp, unique & lean!) =====
    function drawWaterfall(c, o) {
        const P = c.P;
        const r = makeRng(hashStr(o.seed));
        const poolMat = o.poolMat || P.pool;
        const cliffMat = o.cliffMat || P.cliff;
        const h = o.height || 24;
        const tiers = o.tiers || 2;
        const streams = o.streams || 1;
        c.shadowBox(-12, -10.5, 24, 21, 7, 0);
        c.box(-12, -10.5, 0, 24, 21, 1.8, cliffMat, { stroke: P.edge, sw: 0.65 });
        c.disc(0, -4.0, 1.9, 9.6, 4.8, poolMat[1], P.cyan, 0.65, 16);
        c.disc(-0.8 + r() * 1.6, -3.2, 2.0, 5.0, 2.5, poolMat[0], null, 0, 12);

        // Layered cliff terraces
        for (let t = 0; t < tiers; t++) {
            const zt = 1.8 + t * (h * 0.36);
            const wt = 22 - t * 3.8;
            const dt = 9.0 - t * 1.4;
            const vt = 0.2 + t * 2.4;
            const ht = h * (0.42 + (t === tiers - 1 ? 0.14 : 0));
            c.box(-wt * 0.5, vt, zt, wt, dt, ht, t % 2 === 0 ? cliffMat : P.cliffMoss, { stroke: P.edge, sw: 0.65 });
            // Rounded mossy rim boulders
            c.oval(-wt * 0.38, vt + dt * 0.55, zt + ht + 0.5, 3.6, 2.0, P.foliageDeep[1], P.contact, 0.45, 9);
            c.oval(wt * 0.36, vt + dt * 0.55, zt + ht + 0.7, 3.8, 2.1, P.foliage[1], P.contact, 0.45, 9);
        }

        // Waterfall streams
        for (let s = 0; s < streams; s++) {
            const sx = streams === 1 ? 0 : (-4.6 + (s / (streams - 1)) * 9.2);
            const sw = streams === 1 ? (o.wide ? 5.6 : 3.4) : 2.5;
            const topZ = h * (0.86 + (s % 2) * 0.08);
            if (o.cascade) {
                c.poly([[sx - sw * 0.8, -1.8, 2.0], [sx + sw * 0.8, -1.8, 2.0], [sx + sw * 0.55, 2.8, topZ], [sx - sw * 0.55, 2.8, topZ]], poolMat[0], P.cyanBright, 0.5);
                c.poly([[sx - sw * 0.38, -1.6, 2.0], [sx + sw * 0.38, -1.6, 2.0], [sx + sw * 0.24, 2.6, topZ], [sx - sw * 0.24, 2.6, topZ]], P.white[0], null, 0);
            } else {
                c.poly([[sx - sw * 0.5, 0.1, 2.0], [sx + sw * 0.5, 0.1, 2.0], [sx + sw * 0.42, 0.5, topZ], [sx - sw * 0.42, 0.5, topZ]], poolMat[0], P.cyanBright, 0.5);
                c.poly([[sx - sw * 0.25, 0.0, 2.0], [sx + sw * 0.25, 0.0, 2.0], [sx + sw * 0.18, 0.4, topZ], [sx - sw * 0.18, 0.4, topZ]], P.white[0], null, 0);
            }
            c.oval(sx, o.cascade ? -2.2 : -0.6, 2.6, sw * 0.95, 1.35, P.white[0], P.cyanBright, 0.4, 9);
        }
        // Rocks & flanking trees
        c.oval(-6.5 + r() * 1.5, -5.8, 2.8, 2.1, 1.5, P.cliffDark[1], P.edge, 0.5, 7);
        c.oval(6.2 - r() * 1.5, -5.2, 2.8, 2.3, 1.6, cliffMat[1], P.edge, 0.5, 7);
        if (o.conifers) {
            c.pine(-9.2, -1.5, 1.8, 9.5, 3.0, P.pine);
            c.pine(9.0, -1.2, 1.8, 10.2, 3.1, P.pine);
        } else {
            c.tree(-9.0, -1.8, 1.8, 3.0, 3.2, o.treeMat || P.foliage);
            c.tree(8.8, -1.2, 1.8, 3.6, 3.4, o.treeMat || P.foliageDeep);
        }
        if (o.rail) c.fence(-9.5, -8.5, -2.5, -8.5, 1.8, 1.5, 3, P.white[0], P.steel[1]);
    }

    function drawBeach(c, o) {
        const P = c.P;
        const r = makeRng(hashStr(o.seed));
        const sandMat = o.sandMat || P.sand;
        const seaMat = o.seaMat || P.sea;
        c.shadowBox(-13, -11, 26, 22, 2.5, 0);
        // Sea half
        c.box(-13, -11, 0, 26, 22, 1.5, seaMat, { stroke: P.cyanDeep, sw: 0.65 });
        // Curving sandy beach bank
        c.poly([[-13, -11, 1.55], [13, -11, 1.55], [13, 0.5 + (r() - 0.5) * 2, 1.55], [2, 2.2, 1.55], [-6, 0.8, 1.55], [-13, 3.0, 1.55]], sandMat[1], sandMat[2], 0.55);
        // Surf foam line
        c.line3([[-12.2, 3.1, 1.65], [-5.8, 1.0, 1.65], [2.0, 2.4, 1.65], [12.2, 0.7, 1.65]], P.white[0], 1.45);
        c.ripples(-10, 5.2, 10, 8.2, 1.62, P.riverFoam, 3);

        if (o.jetty) {
            c.stiltPosts(-1.2, 1.0, 1.4, 3.2, 2.4, 9.2, 1, 3, P.woodDark[1]);
            c.box(-1.2, 1.0, 2.8, 2.4, 9.2, 0.5, P.woodDark, { stroke: P.edge, sw: 0.55 });
        }
        if (o.steppingStones) {
            for (let i = 0; i < 6; i++) {
                c.disc(-8.5 + i * 3.1, -3.8 + Math.sin(i) * 0.8, 1.7, 1.35, 0.85, P.stone[0], P.edge, 0.45, 9);
            }
            c.oval(-10.5, -0.5, 2.0, 2.6, 1.2, P.stoneDark[1], P.edge, 0.45, 7);
        }
        if (o.sign) {
            c.signBlocks(-6.8, -5.8, 1.6, o.sign.count || 7, 1.45, 3.6, o.sign.colors || [P.orange[1], P.cyan]);
        }
        if (o.boats) {
            c.jukung(-4.2, 5.0, 1.55, 8.2, P.white[0], P.cyan, null, null, 'u');
            c.jukung(4.6, 6.2, 1.55, 7.6, P.orange[1], P.white[0], null, null, 'u');
        }
        if (o.umbrellas) {
            c.umbrella(-7.5, -3.8, 1.6, 3.0, 2.4, P.red, P.gold);
            c.umbrella(0.5, -4.6, 1.6, 3.0, 2.4, P.cyan, P.white[0]);
            c.umbrella(7.2, -3.2, 1.6, 3.0, 2.4, P.orange[1], P.white[0]);
        }
        if (o.gazebos) {
            c.gazebo(-6.2, -5.2, 1.6, 4.4, 3.8, 3.0, P.shingle);
            c.gazebo(5.4, -5.4, 1.6, 4.4, 3.8, 3.0, P.shingle);
        }
        if (o.lifeguard) {
            c.stiltPosts(3.8, -4.5, 1.6, 5.8, 3.4, 3.0, 1, 1, P.white[0]);
            c.box(3.8, -4.5, 5.8, 3.4, 3.0, 2.6, P.lime, { stroke: P.edge, sw: 0.6 });
            c.pyramidRoof(3.6, -4.7, 8.4, 3.8, 3.4, 2.0, P.greenTrim, { overhang: 0.4 });
        }
        if (o.sun) {
            c.oval2(1.0, 8.5, 9.5, 2.4, 2.4, P.goldBright, P.orange[0], 0.5, 12);
        }
        if (o.headland) {
            c.oval(8.6, 7.8, 3.4, 4.6, 2.6, P.foliageDeep[1], P.edge, 0.5, 12);
        }
        if (o.cemara) {
            c.pine(-10.0, -6.2, 1.6, 10.5, 2.9, P.pine);
            c.pine(9.8, -6.8, 1.6, 9.6, 2.7, P.pine);
        } else {
            c.palm(-10.0, -6.2, 1.6, 10.2);
            c.palm(9.6, -6.0, 1.6, 9.4);
        }
    }

    function drawHill(c, o) {
        const P = c.P;
        const r = makeRng(hashStr(o.seed));
        const hm = o.hillMat || P.foliage;
        c.shadowBox(-13, -11, 26, 22, 3.2, 0);
        c.box(-13, -11, 0, 26, 22, 1.6, o.baseMat || P.foliageDeep, { stroke: P.edge, sw: 0.65 });
        if (o.river) {
            c.poly([[-12, -10, 1.7], [-3, -1.5, 1.7], [4.5, 8.5, 1.7], [9, 8.5, 1.7], [0.5, -1.5, 1.7], [-8, -10, 1.7]], P.lake[1], P.cyanBright, 0.55);
        }
        // Stepped rolling hill domes
        c.oval(-6.2, 4.8, 4.8, 7.8, 5.2, hm[2], P.edgeSoft, 0.55, 14);
        c.oval(5.8, 5.0, 5.2, 8.0, 5.8, hm[2], P.edgeSoft, 0.55, 14);
        if (o.sharpPeak) {
            c.poly([[-11, -3, 1.6], [-2, 1.5, 16.5], [2.5, 1.8, 17.8], [11.5, -3, 1.6]], hm[1], P.edge, 0.65);
            c.poly([[-2, 1.5, 16.5], [2.5, 1.8, 17.8], [5.8, -5.8, 1.6], [-3.2, -5.8, 1.6]], hm[0], P.edge, 0.55);
            // Tiny summit ridge trail
            c.line3([[0.2, -5.5, 2.0], [0.0, 0.8, 15.2], [1.8, 1.6, 17.4]], P.sandWarm[0], 1.15, [2, 2]);
        } else {
            c.oval(-2.5, 1.2, 6.2, 8.6, 5.4, hm[1], P.edgeSoft, 0.5, 14);
            c.oval(3.2, -2.5, 5.0, 7.4, 4.6, hm[0], null, 0, 14);
        }
        if (o.boulders) {
            c.poly([[-3.2, 0.2, 9.6], [-1.8, 1.0, 14.8], [-0.2, 0.6, 13.6], [0.4, -0.4, 9.6]], P.stoneDark[1], P.edge, 0.6);
            c.poly([[0.6, 0.2, 9.6], [2.4, 1.0, 13.8], [3.6, 0.4, 9.6]], P.stone[1], P.edge, 0.6);
            c.box(-0.6, -0.2, 11.4, 1.6, 0.4, 1.6, P.white, { stroke: P.edge, sw: 0.4 });
        }
        if (o.cow) {
            // Iconic tiny grazing brown cow on Bukit Rimpi!
            c.box(1.5, -2.5, 8.8, 2.8, 1.2, 1.5, P.orange, { stroke: P.edge, sw: 0.4 });
            c.box(0.5, -2.3, 8.5, 1.2, 1.0, 1.1, P.orange, { stroke: P.edge, sw: 0.4 });
            c.line3([[2.0, -2.5, 8.8], [2.0, -2.5, 7.6]], P.woodDark[1], 0.8);
            c.line3([[3.8, -2.5, 8.8], [3.8, -2.5, 7.6]], P.woodDark[1], 0.8);
        }
        if (o.sign) {
            c.signBlocks(-5.6, -5.8, 6.2, o.sign.count || 5, 1.5, 3.2, o.sign.colors || [P.white[0], P.white[1]]);
        }
        if (o.gazebo) {
            c.gazebo(0.0, -1.8, o.sharpPeak ? 13.5 : 9.4, 4.2, 3.4, 2.8, o.roofMat || P.shingle);
        }
        if (o.deck) {
            c.box(-3.6, -5.2, 6.8, 7.2, 4.4, 0.9, P.wood, { stroke: P.edge, sw: 0.55 });
            c.fence(-3.4, -5.0, 3.4, -5.0, 7.7, 1.4, 3, P.orange[1], P.woodDark[0]);
        }
        if (o.sunset) {
            c.oval2(1.0, 7.8, 12.2, 4.2, 2.0, P.autumn[0], null, 0, 12);
        }
        if (!o.bare) {
            c.tree(-8.2, -3.5, 3.2, 1.6, 2.4 + r() * 0.6, hm);
            c.tree(7.8, -2.5, 3.2, 1.8, 2.5 + r() * 0.6, P.foliageDeep);
        }
    }

    function drawCave(c, o) {
        const P = c.P;
        const glow = o.glowPool;
        c.shadowBox(-12.5, -10.5, 25, 21, 9, 0);
        c.box(-12.5, -10.5, 0, 25, 21, 1.8, o.baseMat || P.cliff, { stroke: P.edge, sw: 0.65 });
        if (glow) {
            c.disc(0, -3.6, 1.9, 9.5, 4.8, glow[1], P.cyanBright, 0.7, 16);
            c.disc(0, -2.8, 2.0, 6.2, 3.0, glow[0], null, 0, 12);
        } else {
            c.disc(0, -3.2, 1.9, 8.2, 4.0, P.foliageDeep[2], P.edge, 0.5, 14);
        }
        // Craggy limestone karst cliff
        c.box(-11.2, 0.2, 1.8, 22.4, 9.4, 15.6, o.rockMat || P.cliff, { stroke: P.edge, sw: 0.7 });
        c.oval(-6.2, 4.2, 17.5, 6.8, 3.6, P.cliffMoss[1], P.edge, 0.55, 12);
        c.oval(5.8, 4.2, 18.2, 7.2, 3.8, P.cliff[1], P.edge, 0.55, 12);
        c.oval(0.0, 4.5, 19.2, 6.0, 3.2, P.foliageDeep[1], null, 0, 10);
        // Dark cave mouth arch
        const mL = c.pt(-5.6, 0.1, 1.8), mR = c.pt(5.6, 0.1, 1.8);
        const mTL = c.pt(-4.2, 0.1, 11.2), mT = c.pt(0, 0.1, 13.8), mTR = c.pt(4.2, 0.1, 11.2);
        c.poly2([mL, mTL, mT, mTR, mR], P.caveDark, o.warm ? P.gold : P.edge, 0.8);
        if (o.twinArch) {
            c.poly([[-8.4, 0.0, 1.8], [-7.4, 0.0, 9.2], [-5.2, 0.0, 9.2], [-4.4, 0.0, 1.8]], P.caveDark, P.edge, 0.6);
        }
        // Stalactites hanging from arch roof
        [-2.8, -0.8, 1.2, 2.8].forEach((su, i) => {
            c.poly([[su - 0.7, 0.0, 12.6 - (i % 2) * 0.8], [su + 0.7, 0.0, 12.6 - (i % 2) * 0.8], [su, 0.0, 8.6 + (i % 2) * 1.4]], o.warm ? P.cream[1] : P.cliff[0], P.edge, 0.4);
        });
        if (o.warm) {
            // Warm glowing cave interior & elevated boardwalk
            c.oval(0, 0.3, 5.5, 3.2, 2.8, P.autumn[1], null, 0, 10);
            c.oval(0, 0.35, 5.5, 1.6, 1.6, P.goldBright, null, 0, 8);
            c.line3([[-5.8, -7.2, 2.1], [-2.2, -4.0, 2.3], [1.2, -1.8, 2.5], [0.2, 0.8, 2.6]], P.wood[0], 2.0);
        }
        if (o.raft) {
            // Bright yellow/blue inflatable raft inside cave river!
            c.oval(-0.4, -2.6, 2.6, 3.8, 1.6, P.goldBright, P.cyan, 0.75, 10);
            c.oval(-0.4, -2.6, 2.9, 2.2, 0.9, P.cyan, null, 0, 8);
        }
        if (o.jetty) {
            c.box(-3.2, -2.0, 2.3, 5.8, 2.4, 0.6, P.wood, { stroke: P.edge, sw: 0.55 });
        }
        if (o.flowers) {
            c.oval(-6.5, -6.5, 2.6, 2.0, 1.2, P.red, null, 0, 7);
            c.oval(6.2, -6.2, 2.6, 2.0, 1.2, P.gold, null, 0, 7);
        }
        c.tree(-9.6, -3.5, 1.8, 3.4, 3.4, P.foliageDeep);
        c.tree(9.6, -3.5, 1.8, 3.8, 3.2, P.foliage);
    }

    function drawPark(c, o) {
        const P = c.P;
        c.shadowBox(-12.5, -11, 25, 22, 2.8, 0);
        c.box(-12.5, -11, 0, 25, 22, 1.6, o.lawnMat || P.grass, { stroke: P.edge, sw: 0.65 });
        if (o.rainbowPath) {
            const cols = [P.red, P.goldBright, P.greenTrim[0], P.cyan];
            cols.forEach((col, i) => {
                c.line3([[-6 + i * 1.1, -10.5, 1.72], [2.5 + i * 1.1, 9.5, 1.72]], col, 1.35);
            });
        } else if (o.path) {
            c.line3([[0, -10.5, 1.7], [0, 9.5, 1.7]], P.stone[0], 2.4);
        }
        if (o.pines) {
            [-8, -4, 4, 8].forEach((u, i) => c.pine(u, -1.5 + (i % 2) * 5.2, 1.6, 12.2 + (i % 2) * 2.0, 2.6, P.pine));
        }
        if (o.umbrellas) {
            c.umbrella(-3.2, 1.0, 1.6, 6.2, 2.0, P.pink, P.white[0]);
            c.umbrella(0.4, 3.2, 1.6, 6.4, 2.0, P.goldBright, P.cyan);
            c.umbrella(3.6, 1.0, 1.6, 6.2, 2.0, P.orange[1], P.white[0]);
        }
        if (o.maze) {
            const m = P.foliageDeep;
            c.box(-8.5, -7.5, 1.6, 17, 1.2, 2.6, m, { stroke: P.contact, sw: 0.4 });
            c.box(-8.5, 6.3, 1.6, 17, 1.2, 2.6, m, { stroke: P.contact, sw: 0.4 });
            c.box(-8.5, -6.3, 1.6, 1.2, 12.6, 2.6, m, { stroke: P.contact, sw: 0.4 });
            c.box(7.3, -6.3, 1.6, 1.2, 12.6, 2.6, m, { stroke: P.contact, sw: 0.4 });
            c.box(-5.2, -4.2, 1.6, 10.4, 1.1, 2.6, P.foliage, { stroke: P.contact, sw: 0.4 });
            c.box(-5.2, 3.1, 1.6, 10.4, 1.1, 2.6, P.foliage, { stroke: P.contact, sw: 0.4 });
            c.box(-2.2, -1.2, 1.6, 4.4, 2.4, 2.6, P.grass, { stroke: P.gold, sw: 0.5 });
        }
        if (o.sign) {
            c.signBlocks(-5.6, -4.0, 1.6, o.sign.count || 6, 1.45, 3.4, o.sign.colors || [P.gold, P.greenTrim[0], P.orange[1]]);
        }
        if (o.gazebo) c.gazebo(0, 3.2, 1.6, 5.4, 4.6, 3.6, o.roofMat || P.shingle);
        if (o.deer) {
            // Spotted deer herd in Ekowisata Hutan Meranti!
            [[-4.2, -3.5], [-0.5, -5.0], [3.5, -3.2], [1.2, -1.5]].forEach(d => {
                c.box(d[0], d[1], 2.5, 2.0, 0.9, 1.1, P.wood, { stroke: P.woodDark[2], sw: 0.35 });
                c.line3([[d[0] + 0.3, d[1], 2.5], [d[0] + 0.3, d[1], 1.6]], P.woodDark[1], 0.65);
                c.line3([[d[0] + 1.6, d[1], 2.5], [d[0] + 1.6, d[1], 1.6]], P.woodDark[1], 0.65);
                c.line3([[d[0] + 1.8, d[1] + 0.4, 3.4], [d[0] + 2.1, d[1] + 0.4, 4.6]], P.wood[0], 0.7);
            });
        }
        if (o.trees !== false) {
            c.tree(-9.2, 5.2, 1.6, 3.4, 3.4, o.treeMat || P.foliageDeep);
            c.tree(9.2, 5.6, 1.6, 3.8, 3.6, o.treeMat || P.foliage);
        }
        if (o.palm) c.palm(-6.8, -5.0, 1.6, 10.6);
    }

    function drawWaterpark(c, o) {
        const P = c.P;
        c.shadowBox(-13, -11, 26, 22, 3.2, 0);
        c.box(-13, -11, 0, 26, 22, 1.6, o.deckMat || P.stone, { stroke: P.edge, sw: 0.65 });
        // Pool basin
        c.box(-10.5, -8.5, 1.6, 21, 17, 0.4, P.pool, { stroke: P.cyan, sw: 0.7 });
        c.ripples(-7, -5, 6, 4, 2.08, P.riverFoam, 4);
        // Slide tower platform
        c.stiltPosts(-8.5, 2.2, 2.0, 10.0, 5.4, 4.8, 1, 1, P.steel[1]);
        c.box(-8.5, 2.2, 9.6, 5.4, 4.8, 1.2, P.white, { stroke: P.edge, sw: 0.6 });
        c.pyramidRoof(-8.8, 1.9, 10.8, 6.0, 5.4, 3.4, o.towerRoof || P.redRoof, { overhang: 0.4 });
        // Twisting bright water slides
        c.line3([[-5.8, 2.0, 10.2], [-2.5, -0.5, 7.6], [1.2, -1.8, 5.0], [2.4, -4.5, 2.3]], o.slideA || P.goldBright, 2.4);
        c.line3([[-4.2, 4.8, 9.8], [0.8, 3.2, 6.8], [4.6, 0.6, 4.2], [5.8, -2.5, 2.3]], o.slideB || P.greenTrim[0], 2.2);
        c.line3([[-7.8, 2.2, 9.6], [-8.2, -2.0, 6.0], [-5.5, -5.2, 2.3]], o.slideC || P.red, 2.0);
        // Splash mushroom or floating tubes
        if (o.mushroom) {
            c.line3([[5.8, -6.2, 2.0], [5.8, -6.2, 5.6]], P.white[0], 1.2);
            c.oval(5.8, -6.2, 6.0, 2.6, 1.4, P.goldBright, P.orange[1], 0.55, 10);
        }
        if (o.tubes) {
            c.oval(-1.5, -6.2, 2.3, 1.6, 0.9, P.pink, P.white[0], 0.6, 8);
            c.oval(3.8, -5.8, 2.3, 1.6, 0.9, P.orange[0], P.white[0], 0.6, 8);
        }
        c.palm(10.0, 6.5, 1.6, 10.5);
    }

    function drawLake(c, o) {
        const P = c.P;
        c.shadowBox(-13, -11, 26, 22, 2.6, 0);
        c.box(-13, -11, 0, 26, 22, 1.5, o.bankMat || P.foliageDeep, { stroke: P.edge, sw: 0.65 });
        c.disc(0, -0.5, 1.65, 10.6, 6.4, (o.waterMat || P.emeraldWater)[1], P.cyanBright, 0.65, 18);
        c.disc(-1.0, 0.0, 1.72, 7.0, 4.0, (o.waterMat || P.emeraldWater)[0], null, 0, 14);
        c.ripples(-7, -3, 7, 3, 1.8, P.riverFoam, 3);
        if (o.lilypads) {
            [[-5.5, -2.5], [-3.2, -3.5], [2.8, -2.8], [5.4, -1.6], [1.2, -4.0]].forEach(lp => {
                c.disc(lp[0], lp[1], 1.82, 1.15, 0.65, P.lime[0], P.foliageDeep[2], 0.35, 8);
            });
        }
        if (o.floatingSign) {
            c.signBlocks(-5.6, -2.2, 1.9, o.floatingSign.count || 6, 1.35, 2.9, o.floatingSign.colors || [P.blueWall[1], P.white[0]]);
        }
        if (o.aFrameRow) {
            [-5.8, -0.5, 4.8].forEach(u => {
                c.box(u - 1.6, 2.8, 1.7, 3.2, 2.8, 1.2, P.woodDark, { stroke: P.edge, sw: 0.45 });
                c.aFrame(u - 1.6, 2.8, 2.9, 3.2, 2.8, 3.8, 'v', P.shingle, P.wood[1]);
            });
        }
        if (o.gazebos) {
            c.gazebo(-5.4, 2.0, 1.7, 3.8, 3.2, 2.6, P.shingle);
            c.gazebo(5.0, 2.8, 1.7, 3.8, 3.2, 2.6, P.shingle);
        }
        if (o.boat) {
            c.klotok(1.2, 2.6, 1.7, 8.8, P.red, P.white[0], 'u');
        }
        if (o.islet) {
            c.disc(-0.8, 0.0, 1.85, 5.2, 2.8, P.sandWarm[1], P.edge, 0.5, 14);
            c.tree(-2.0, 0.5, 2.0, 1.4, 2.6, P.foliageDeep);
            c.tree(0.8, 0.8, 2.0, 1.2, 2.2, P.foliage);
            c.klotok(-3.2, -3.2, 1.7, 6.2, P.white[0], P.cyan, 'u');
            c.klotok(1.8, -3.0, 1.7, 6.2, P.orange[1], P.white[0], 'u');
        }
        c.tree(-9.8, 6.2, 1.6, 2.8, 3.0, P.foliageDeep);
        c.tree(9.8, 6.0, 1.6, 3.2, 3.2, P.foliage);
    }

    function drawRiver(c, o) {
        const P = c.P;
        c.shadowBox(-13, -11, 26, 22, 2.6, 0);
        c.box(-13, -11, 0, 26, 22, 1.5, o.waterMat || P.river, { stroke: P.edgeSoft, sw: 0.6 });
        c.ripples(-10, -7, 10, 7, 1.62, P.riverFoam, 5);
        // Back green river bank
        c.box(-13, 6.2, 1.5, 26, 4.8, 1.6, P.foliageDeep, { stroke: P.edge, sw: 0.5 });
        if (o.boulders) {
            [[-7.2, -4.0], [-2.5, 1.5], [4.5, -2.5], [8.2, 2.2]].forEach((b, i) => {
                c.oval(b[0], b[1], 2.2, 2.4 + (i % 2) * 0.7, 1.5, P.stone[i % 2], P.edge, 0.5, 8);
            });
        }
        if (o.rainbowGazebos) {
            const cols = [P.redRoof, P.autumn, P.blueWall, P.greenTrim, P.pink];
            for (let i = 0; i < 5; i++) {
                c.gazebo(-9.2 + i * 4.6, 6.4, 3.1, 3.4, 3.0, 2.6, cols[i]);
            }
            c.signBlocks(-6.8, 1.8, 1.7, 8, 1.25, 2.6, [P.red, P.goldBright, P.cyan, P.greenTrim[0]]);
        }
        if (o.tubing) {
            const tc = [P.orange[1], P.cyan, P.pink, P.goldBright, P.lime[0]];
            for (let i = 0; i < 5; i++) {
                c.oval(-6.2 + i * 3.1, -4.8 + i * 2.1, 2.0, 1.45, 0.9, tc[i], P.darkWall[1], 0.55, 8);
            }
        }
        if (o.islandForest) {
            c.box(-9.0, -5.0, 1.5, 18.0, 12.0, 1.4, P.grass, { stroke: P.edge, sw: 0.55 });
            if (o.boardwalk) c.box(-7.5, -5.2, 2.9, 15.0, 2.0, 0.45, P.wood, { stroke: P.edge, sw: 0.5 });
            if (o.arch) c.archGate(-3.6, -4.8, 3.3, 7.2, 1.2, 5.8, P.woodDark, P.gold);
            c.palm(-6.5, 2.0, 2.9, 9.8);
            c.tree(0.2, 2.8, 2.9, 3.2, 3.6, P.foliageDeep);
            c.palm(6.8, 1.8, 2.9, 9.2);
            // Tiny perched orange bekantan silhouettes!
            if (o.monkeys) {
                c.oval(-2.8, -3.5, 4.6, 0.9, 1.2, P.bekantan[1], P.edge, 0.4, 7);
                c.oval(2.8, -3.2, 4.4, 0.9, 1.2, P.bekantan[0], P.edge, 0.4, 7);
            }
        } else {
            c.tree(-9.4, 8.2, 3.1, 2.6, 3.0, P.foliage);
            c.tree(9.2, 8.2, 3.1, 3.0, 3.2, P.foliageDeep);
        }
    }

    // ===== COMPLETE 80-DESTINATION REGISTRY =====
    const REGISTRY = {

        // ------------------------------------------------------------------
        // A. VERTICAL SLICE & FLAGSHIP BESPOKE LANDMARKS
        // ------------------------------------------------------------------

        // #10 Masjid Bersejarah Sultan Suriansyah (Kota Banjarmasin, Religi)
        'masjid bersejarah sultan suriansyah': {
            height: 43,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-14, -14, 28, 24, 6, 0);
                c.box(-14, -14.5, 0, 28, 7.5, 1.3, P.river, { stroke: P.cyanDeep, sw: 0.55 });
                c.ripples(-10, -11.5, 10, -11.5, 1.4, P.riverFoam, 4);
                c.box(-13, -7, 0, 26, 17, 3.2, P.stone, { stroke: P.edge, sw: 0.75 });
                for (let u = -10.5; u <= 10.5; u += 4.2) c.line3([[u, -7, 0.5], [u, -7, 2.3]], P.edge, 0.7);
                c.box(-7.5, -1, 3.2, 15, 11.5, 6.2, P.greenWall, { stroke: P.edge, sw: 0.75 });
                c.box(-8.5, -3.2, 3.2, 17, 2.6, 4.2, P.greenWall, { stroke: P.edge, sw: 0.7 });
                c.windows(-7.5, -3.2, 3.9, 15, 1, 5, 2, 2.2, 'right', P.windowDark);
                c.box(-9.2, -3.8, 7.4, 18.4, 3.6, 1.0, P.greenTrim, { stroke: P.edge, sw: 0.6 });
                c.box(7.2, 1.2, 3.2, 5.2, 5.2, 5.0, P.greenWall, { stroke: P.edge, sw: 0.65 });
                c.pyramidRoof(7.2, 1.2, 8.2, 5.2, 5.2, 6.8, P.shingle, { overhang: 0.9, ribs: 2 });
                c.finial(9.8, 3.8, 15.0, 5.2, P.steel[0], P.edge);
                c.pyramidRoof(-8.2, -1.7, 9.4, 16.4, 12.9, 5.5, P.shingle, { overhang: 1.5, ribs: 2 });
                c.box(-5.2, 1.2, 14.2, 10.4, 7.4, 2.6, P.greenWall, { stroke: P.edge, sw: 0.6 });
                c.windows(-4.6, 1.2, 14.7, 9.2, 1, 4, 2, 1.3, 'right', P.windowLit);
                c.pyramidRoof(-5.8, 0.7, 16.8, 11.6, 8.4, 4.4, P.shingle, { overhang: 1.0, ribs: 1 });
                c.pyramidRoof(-4.2, 2.0, 20.8, 8.4, 5.8, 9.8, P.shingleDark, { overhang: 0.7, ribs: 3 });
                c.finial(0, 4.9, 30.6, 7.8, P.steel[0], P.cyan);
                c.box(-12.2, -2.5, 3.2, 5.0, 5.0, 5.4, P.greenWall, { stroke: P.edge, sw: 0.65 });
                c.pyramidRoof(-12.2, -2.5, 8.6, 5.0, 5.0, 7.2, P.shingle, { overhang: 0.9, ribs: 2 });
                c.finial(-9.7, 0.0, 15.8, 5.4, P.steel[0], P.edge);
                c.palm(-10.8, 5.8, 3.2, 11.5);
                c.palm(11.4, 6.2, 3.2, 11.0);
                c.palm(3.2, 7.2, 3.2, 12.2);
                c.fence(-12.6, -6.8, 12.6, -6.8, 3.2, 2.6, 8, P.greenTrim[0], P.gold);
                c.klotok(-1.5, -11.2, 1.3, 12.2, P.orange[1], P.cyan, 'u');
            }
        },

        // #5 Menara Pandang Banjarmasin (Kota Banjarmasin, Hiburan)
        'menara pandang banjarmasin': {
            height: 50,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-15, -10, 30, 18, 12, 0);
                c.box(-15, -12, 0, 30, 6.2, 1.4, P.river, { stroke: P.cyanDeep, sw: 0.55 });
                c.ripples(-11, -9.5, 11, -9.5, 1.5, P.riverFoam, 3);
                c.box(-14, -5.8, 0, 28, 13.0, 2.8, P.stone, { stroke: P.edge, sw: 0.7 });
                c.palm(11.8, 5.2, 2.8, 12.0);
                c.palm(-12.2, 5.2, 2.8, 10.5);
                const drawTower = (tu, tv) => {
                    c.box(tu, tv, 2.8, 5.2, 5.2, 19.8, P.white, { stroke: P.edge, sw: 0.7 });
                    c.box(tu + 0.1, tv - 0.15, 2.8, 5.0, 0.45, 19.8, P.orange, { stroke: P.edge, sw: 0.45, noTop: true });
                    for (let z = 4.6; z < 21.5; z += 2.6) {
                        c.box(tu + 0.45, tv - 0.25, z, 4.3, 0.2, 1.0, P.darkWall, { stroke: null, noTop: true });
                        c.box(tu - 0.2, tv + 0.5, z, 0.2, 4.2, 1.0, P.darkWall, { stroke: null, noTop: true });
                    }
                    c.box(tu - 0.4, tv - 0.4, 22.6, 6.0, 6.0, 3.0, P.white, { stroke: P.edge, sw: 0.65 });
                    c.box(tu + 0.2, tv + 0.2, 25.6, 4.8, 4.8, 4.2, P.glass, { stroke: P.cyan, sw: 0.7 });
                    c.poly2([c.pt(tu + 0.2, tv + 2.6, 25.0), c.pt(tu - 3.6, tv + 2.8, 28.4), c.pt(tu - 5.2, tv + 3.0, 32.6), c.pt(tu - 2.6, tv + 2.8, 30.8), c.pt(tu + 0.2, tv + 2.6, 27.6)], P.orange[1], P.gold, 0.75);
                    c.poly2([c.pt(tu + 5.0, tv + 2.6, 25.0), c.pt(tu + 8.8, tv + 2.4, 28.4), c.pt(tu + 10.4, tv + 2.2, 32.6), c.pt(tu + 7.8, tv + 2.4, 30.8), c.pt(tu + 5.0, tv + 2.6, 27.6)], P.orange[2], P.gold, 0.75);
                    c.pyramidRoof(tu - 0.5, tv - 0.5, 29.8, 6.2, 6.2, 3.2, P.shingleDark, { overhang: 0.8 });
                    const apex = c.pt(tu + 2.6, tv + 2.6, 40.5);
                    c.line2([c.pt(tu + 1.0, tv + 1.0, 32.8), apex], P.steel[0], 0.9);
                    c.line2([c.pt(tu + 4.2, tv + 1.0, 32.8), apex], P.steel[1], 0.9);
                    c.line2([c.pt(tu + 2.6, tv + 4.2, 32.8), apex], P.steel[0], 0.75);
                    c.line2([c.pt(tu + 1.8, tv + 1.8, 36.4), c.pt(tu + 3.4, tv + 1.8, 36.4)], P.steel[0], 0.7);
                    c.finial(tu + 2.6, tv + 2.6, 39.2, 3.4, P.cyan, P.edge);
                };
                drawTower(5.8, -0.8);
                c.box(-5.8, -1.0, 2.8, 11.8, 6.6, 13.8, P.white, { stroke: P.edge, sw: 0.75 });
                for (let f = 0; f < 4; f++) {
                    const fz = 3.6 + f * 3.2;
                    c.box(-6.0, -1.4, fz - 0.5, 12.2, 0.7, 0.65, P.white, { stroke: P.edge, sw: 0.45 });
                    c.windows(-5.2, -1.0, fz + 0.15, 10.6, 1, 5, 2, 1.8, 'right', f % 2 === 0 ? P.windowDark : P.cyanDeep);
                }
                c.box(-6.2, -1.6, 16.6, 12.6, 7.6, 0.9, P.white, { stroke: P.edge, sw: 0.65 });
                c.fence(-5.6, -1.4, 5.6, -1.4, 17.5, 1.6, 5, P.gold, P.white[0]);
                c.line3([[-2.6, -1.4, 17.1], [2.6, -1.4, 17.1]], P.gold, 1.6);
                drawTower(-10.8, -1.2);
                c.fence(-13.4, -5.6, 13.4, -5.6, 2.8, 1.9, 8, P.red, P.orange[1]);
                c.klotok(-6.2, -9.2, 1.3, 9.0, P.cyan, P.orange[0], 'u');
                c.klotok(5.0, -9.0, 1.3, 9.6, P.orange[1], P.cyanBright, 'u');
            }
        },

        // #6 Patung Bekantan Siring (Kota Banjarmasin, Hiburan)
        'patung bekantan siring': {
            height: 36,
            draw: function (c) {
                const P = c.P;
                c.shadowDisc(0, 0, 0, 13.8, 8.2);
                c.cylinder(0, 0, 0, 13.8, 8.0, 2.2, P.stone, P.edge, 22);
                c.cylinder(0, 0, 2.2, 11.4, 6.6, 1.4, P.white, P.edge, 20);
                c.disc(0, 0, 3.65, 9.8, 5.6, P.pool[1], P.cyan, 0.7, 18);
                c.cylinder(0, 0, 3.6, 6.8, 4.0, 2.8, P.stoneDark, P.edge, 14);
                const rPts = [];
                for (let i = 0; i <= 10; i++) {
                    const a = Math.PI + (i / 10) * Math.PI;
                    const rx = Math.cos(a) * 11.2, ry = Math.sin(a) * 6.4;
                    rPts.push(c.pt2(rx, ry, 5.6));
                    c.line2([c.pt2(rx, ry, 3.6), c.pt2(rx, ry, 5.6)], P.goldDeep, 0.9);
                }
                c.line2(rPts, P.gold, 1.2);
                c.palm(-10.8, 4.5, 2.2, 9.5);
                c.palm(10.6, 3.8, 2.2, 9.0);
                c.oval2(0, 0.6, 7.6, 6.2, 3.0, P.furSlate[2], P.edge, 0.65, 14);
                c.oval2(-0.1, 0.8, 17.0, 6.0, 7.8, P.bekantan[1], P.edge, 0.75, 16);
                c.poly2([c.pt2(-4.8, 0.9, 21.0), c.pt2(4.7, 0.9, 21.0), c.pt2(3.2, 0.9, 15.8), c.pt2(0, 0.9, 14.2), c.pt2(-3.3, 0.9, 15.8)], P.furLight[0], P.edgeSoft, 0.55);
                c.oval2(-3.6, 1.2, 12.2, 3.1, 5.4, P.bekantan[0], P.edge, 0.7, 12);
                c.oval2(3.8, 1.2, 12.2, 3.1, 5.4, P.furSlate[1], P.edge, 0.7, 12);
                c.oval2(3.4, 1.3, 10.6, 2.2, 3.5, P.furSlate[0], null, 0, 10);
                c.poly2([c.pt2(-4.8, 0.8, 22.0), c.pt2(-10.8, 0.8, 21.0), c.pt2(-11.4, 0.8, 24.0), c.pt2(-4.6, 0.8, 29.0), c.pt2(-3.0, 0.8, 27.8), c.pt2(-7.8, 0.8, 23.0), c.pt2(-4.2, 0.8, 19.6)], P.furSlate[1], P.edge, 0.7);
                c.poly2([c.pt2(4.8, 0.8, 21.0), c.pt2(8.6, 1.0, 15.4), c.pt2(6.4, 1.1, 13.6), c.pt2(1.5, 1.4, 15.0), c.pt2(0.9, 1.4, 17.0), c.pt2(5.2, 1.2, 16.5), c.pt2(3.6, 0.9, 19.0)], P.furSlate[0], P.edge, 0.7);
                [[0.0, 14.2], [-1.0, 12.7], [0.9, 12.4], [-0.7, 11.0], [1.0, 10.6], [0.0, 9.3]].forEach(fr => c.oval2(fr[0], 1.5, fr[1], 1.12, 1.08, P.orange[1], P.goldDeep, 0.45, 8));
                c.oval2(-0.5, 1.5, 15.5, 1.2, 0.65, P.foliage[1], null, 0, 6);
                c.oval2(0.0, 0.9, 25.8, 4.3, 4.4, P.bekantan[0], P.edge, 0.75, 14);
                c.oval2(0.0, 0.9, 28.8, 3.5, 1.8, P.furSlate[2], null, 0, 10);
                c.oval2(0.0, 1.0, 25.5, 3.0, 3.0, P.furLight[1], null, 0, 10);
                c.oval2(0.0, 1.1, 23.7, 1.45, 1.6, P.darkWall[2], P.edge, 0.4, 8);
                c.oval2(0.0, 1.2, 25.9, 2.0, 1.7, P.orange[1], P.goldDeep, 0.6, 10);
                c.oval2(-0.45, 1.25, 26.3, 0.75, 0.6, P.orange[0], null, 0, 6);
                c.oval2(-1.25, 1.15, 27.1, 0.46, 0.46, P.darkWall[2], null, 0, 6);
                c.oval2(1.25, 1.15, 27.1, 0.46, 0.46, P.darkWall[2], null, 0, 6);
            }
        },

        // #1 Pasar Terapung Siring Sungai Martapura (visual offset from #5 + leader line!)
        'pasar terapung siring sungai martapura': {
            height: 24,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-12, -10, 24, 19, 3, 0);
                c.box(-12, -10, 0, 24, 19, 1.4, P.river, { stroke: P.cyanDeep, sw: 0.6 });
                c.ripples(-9, -7, 8, -4, 1.5, P.riverFoam, 4);
                // Floating pontoon deck in front
                c.box(-10, -7.8, 1.4, 11.5, 6.2, 0.85, P.stone, { stroke: P.edge, sw: 0.6 });
                // Steel ramp linking pontoon to covered pavilion
                c.line3([[-2.0, -2.0, 2.3], [1.2, 2.2, 3.6]], P.steel[0], 2.2);
                // Covered Banjar gable pier on iconic orange-and-green pillars!
                c.stiltPosts(0.8, 0.8, 1.4, 8.8, 9.6, 6.8, 2, 1, P.orange[1]);
                c.box(0.8, 0.8, 1.4, 0.9, 0.9, 3.2, P.greenTrim, { stroke: P.edge, sw: 0.4 });
                c.box(9.5, 0.8, 1.4, 0.9, 0.9, 3.2, P.greenTrim, { stroke: P.edge, sw: 0.4 });
                c.box(0.6, 0.6, 3.2, 10.0, 7.2, 0.7, P.woodDark, { stroke: P.edge, sw: 0.55 });
                c.gableRoof(0.4, 0.4, 8.6, 10.4, 7.6, 4.6, 'u', P.shingle, { overhang: 0.9 });
                c.line3([[1.6, 4.2, 13.4], [9.6, 4.2, 13.4]], P.gold, 1.2);
                // Colorful umbrellas & moored jukung boats
                c.umbrella(-7.0, -3.5, 2.2, 3.2, 2.3, P.red, P.goldBright);
                c.umbrella(-3.2, -5.0, 2.2, 3.0, 2.2, P.cyan, P.white[0]);
                c.jukung(-5.8, -8.8, 1.4, 9.0, P.orange[1], P.cyan, P.foliage[0], P.autumn[0], 'u');
                c.jukung(4.6, -6.5, 1.4, 9.2, P.greenTrim[1], P.woodDark[1], P.autumn[0], P.red, 'u');
            }
        },

        // #7 Siring Nol Kilometer Banjarmasin (iconic interlocking orange/green/blue ring monument)
        'siring nol kilometer banjarmasin': {
            height: 29,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-13, -10, 26, 18, 3, 0);
                c.box(-13, -10, 0, 26, 18, 2.4, P.stone, { stroke: P.edge, sw: 0.7 });
                c.fence(-12.2, -9.2, 12.2, -9.2, 2.4, 1.8, 7, P.gold, P.steel[0]);
                // Three interlocking iconic colored arches/rings!
                const ring = (dx, dz, rad, col) => {
                    const pts = [];
                    for (let i = 0; i <= 18; i++) {
                        const a = (i / 18) * Math.PI * 1.4 - Math.PI * 0.2;
                        pts.push(c.pt2(dx + Math.cos(a) * rad, 0.5, dz + Math.sin(a) * rad));
                    }
                    c.line2(pts, col, 3.2);
                };
                ring(-3.2, 10.6, 7.6, P.orange[1]);
                ring(2.8, 14.2, 3.8, P.greenTrim[1]);
                ring(4.8, 7.8, 6.2, P.blueWall[1]);
                // White bold "0.KM" / "BANJARMASIN" base block letters
                c.box(-9.2, -2.6, 2.4, 18.4, 2.0, 4.4, P.white, { stroke: P.edge, sw: 0.65 });
                c.line3([[-8.0, -2.7, 5.2], [8.0, -2.7, 5.2]], P.cyan, 1.5);
                c.line3([[-8.5, -2.7, 3.3], [8.5, -2.7, 3.3]], P.gold, 1.2);
                c.tree(-10.5, 4.6, 2.4, 3.0, 3.2, P.foliageDeep);
                c.palm(10.5, 4.8, 2.4, 10.2);
            }
        },

        // #9 Museum Wasaka
        'museum wasaka': {
            height: 33,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-13, -12, 26, 22, 6, 0);
                c.box(-13, -13, 0, 26, 10, 1.4, P.river, { stroke: P.edgeSoft, sw: 0.55 });
                c.ripples(-10, -10, 10, -9, 1.5, P.riverFoam, 3);
                c.box(-13, -3, 0, 26, 14, 2.8, P.stone, { stroke: P.edge, sw: 0.7 });
                c.fence(-12.5, -2.8, 12.5, -2.8, 2.8, 1.7, 7, P.wood[1], P.woodDark[1]);
                c.palm(-10.8, 7.2, 2.8, 13.0);
                c.tree(10.5, 6.2, 2.8, 3.2, 4.0, P.foliageDeep);
                c.stiltPosts(-6.5, 0.5, 2.8, 6.2, 14.5, 8.8, 4, 2, P.woodDark[2]);
                c.box(-6.5, 0.5, 6.0, 14.5, 8.8, 5.6, P.darkWall, { stroke: P.edge, sw: 0.75 });
                c.box(-6.5, 0.3, 5.6, 14.5, 0.6, 1.4, P.greenWall, { stroke: P.edge, sw: 0.5 });
                c.windows(-5.2, 0.5, 7.4, 12.0, 1, 3, 2, 2.2, 'right', P.windowLit);
                const pB = c.pt(-8.2, -2.0, 10.4), pR = c.pt(9.6, -2.0, 10.4);
                const midB = c.pt(-7.0, 2.0, 16.8), midR = c.pt(8.2, 2.0, 16.8);
                const topB = c.pt(-4.6, 4.4, 25.8), topR = c.pt(5.6, 4.4, 25.8);
                const backL = c.pt(-7.8, 10.0, 11.2), backT = c.pt(9.0, 10.0, 11.2);
                c.poly2([midB, backL, backT, midR], P.shingleDark[2], P.edge, 0.7);
                c.poly2([topB, midB, midR, topR], P.shingleDark[2], P.edge, 0.7);
                c.poly2([pR, midR, topR, backT], P.darkWall[1], P.edge, 0.75);
                c.poly2([pB, midB, topB, backL], P.darkWall[2], P.edge, 0.75);
                c.poly2([pB, pR, midR, midB], P.shingle[1], P.edge, 0.8);
                c.poly2([midB, midR, topR, topB], P.shingle[0], P.edge, 0.85);
                c.line2([[pB[0] * 0.55 + midB[0] * 0.45, pB[1] * 0.55 + midB[1] * 0.45], [pR[0] * 0.55 + midR[0] * 0.45, pR[1] * 0.55 + midR[1] * 0.45]], P.contact, 0.55);
                c.line2([[midB[0] * 0.35 + topB[0] * 0.65, midB[1] * 0.35 + topB[1] * 0.65], [midR[0] * 0.35 + topR[0] * 0.65, midR[1] * 0.35 + topR[1] * 0.65]], P.white[0], 1.8);
                c.line2([[midB[0] * 0.52 + topB[0] * 0.48, midB[1] * 0.52 + topB[1] * 0.48], [midR[0] * 0.52 + topR[0] * 0.48, midR[1] * 0.52 + topR[1] * 0.48]], P.gold, 0.9);
                c.line2([topB, topR], P.gold, 1.3);
                c.stiltPosts(-8.8, -10.2, 1.2, 4.2, 11.0, 6.2, 3, 2, P.woodDark[2]);
                c.box(-8.8, -10.2, 4.0, 11.0, 6.2, 0.65, P.wood, { stroke: P.edge, sw: 0.65 });
                c.fence(-8.6, -10.0, 2.0, -10.0, 4.65, 1.4, 4, P.wood[1], P.woodDark[0]);
                c.stiltPosts(-8.6, -10.0, 4.65, 8.0, 10.6, 5.8, 2, 1, P.woodDark[0]);
                c.pyramidRoof(-9.0, -10.4, 7.8, 11.4, 6.6, 2.5, P.shingle, { overhang: 0.95, ribs: 1 });
                c.pyramidRoof(-6.4, -8.8, 10.1, 6.2, 3.4, 1.8, P.shingleDark, { overhang: 0.5 });
                c.line3([[2.6, -4.5, 2.8], [2.6, -4.5, 11.8]], P.white[0], 0.9);
                c.poly([[2.6, -4.5, 11.6], [4.8, -4.5, 11.6], [4.8, -4.5, 10.7], [2.6, -4.5, 10.7]], P.red, null, 0);
                c.poly([[2.6, -4.5, 10.7], [4.8, -4.5, 10.7], [4.8, -4.5, 9.8], [2.6, -4.5, 9.8]], P.white[0], null, 0);
            }
        },

        // #11 Kawasan Cagar Budaya Rumah Lanting (steep A-frame wooden house on floating pontoon!)
        'kawasan cagar budaya rumah lanting': {
            height: 25,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-13, -11, 26, 22, 2.6, 0);
                c.box(-13, -11, 0, 26, 22, 1.4, P.river, { stroke: P.edgeSoft, sw: 0.6 });
                c.ripples(-10, -8, 10, 7, 1.5, P.riverFoam, 4);
                // Pontoon raft & perimeter railing
                c.box(-7.5, -5.5, 1.4, 15.0, 11.0, 1.0, P.woodDark, { stroke: P.edge, sw: 0.65 });
                c.fence(-7.2, -5.2, 7.2, -5.2, 2.4, 1.8, 5, P.wood[0], P.woodDark[1]);
                c.fence(-7.2, -5.2, -7.2, 5.2, 2.4, 1.8, 4, P.wood[0], P.woodDark[1]);
                // Gangway plank linking left bank
                c.line3([[-12.2, -6.5, 1.6], [-4.5, -5.0, 2.6]], P.wood[0], 2.2);
                // Steep modern-traditional dark-shingled A-frame floating house
                c.aFrame(-5.0, -3.5, 2.4, 10.0, 7.2, 14.5, 'v', P.shingleDark, P.wood[0]);
                c.windows(-2.2, -3.55, 3.2, 4.4, 1, 2, 2, 4.6, 'right', P.windowDark);
                c.finial(0, 0.1, 16.9, 2.8, P.gold, P.edge);
            }
        },

        // #12 Kampung Arab dan Rumah Adat Banjar Sungai Kuin (blue-white Bubungan Tinggi + bridge!)
        'kampung arab dan rumah adat banjar sungai kuin': {
            height: 29,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-13, -11, 26, 22, 4, 0);
                c.box(-13, -11, 0, 26, 22, 1.6, P.grass, { stroke: P.edge, sw: 0.6 });
                // Foreground bridge with green-yellow-white balusters
                c.box(-5.5, -10.2, 1.6, 11.0, 6.4, 1.1, P.stone, { stroke: P.edge, sw: 0.6 });
                c.fence(-5.3, -9.8, -5.3, -4.2, 2.7, 1.8, 3, P.greenTrim[0], P.goldBright);
                c.fence(5.3, -9.8, 5.3, -4.2, 2.7, 1.8, 3, P.greenTrim[0], P.goldBright);
                c.oval(-5.3, -9.8, 4.8, 0.85, 0.85, P.goldBright, P.greenTrim[1], 0.45, 7);
                c.oval(5.3, -9.8, 4.8, 0.85, 0.85, P.goldBright, P.greenTrim[1], 0.45, 7);
                // Blue-and-white Banjar traditional house behind
                c.box(-8.0, -3.0, 1.6, 16.0, 10.5, 6.2, P.blueWall, { stroke: P.white[0], sw: 0.7 });
                c.windows(-6.6, -3.05, 3.0, 13.2, 1, 4, 2, 2.6, 'right', P.white[0]);
                // Sweeping hip + steep central Bubungan Tinggi ridge
                c.pyramidRoof(-8.8, -3.8, 7.8, 17.6, 12.1, 4.8, P.shingle, { overhang: 1.0, ribs: 2 });
                c.aFrame(-3.8, -1.5, 11.2, 7.6, 7.6, 11.2, 'u', P.shingleDark, P.white[1]);
                c.palm(-10.4, 6.0, 1.6, 10.8);
                c.palm(10.2, 6.0, 1.6, 10.2);
            }
        },

        // #17 Alaska Park Banjarbaru (bold crimson ornate curved Asian/Borneo gate!)
        'alaska park banjarmasin': null,
        'alaska park banjarbaru': {
            height: 27,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-13, -10, 26, 20, 4, 0);
                c.box(-13, -10, 0, 26, 20, 1.6, P.stone, { stroke: P.edge, sw: 0.65 });
                // Wing walls
                c.box(-11.5, -1.0, 1.6, 4.6, 4.2, 6.2, P.terracotta, { stroke: P.gold, sw: 0.6 });
                c.box(6.9, -1.0, 1.6, 4.6, 4.2, 6.2, P.terracotta, { stroke: P.gold, sw: 0.6 });
                // Main red palace gate pillars
                c.box(-7.0, -1.8, 1.6, 2.6, 5.2, 10.4, P.redRoof, { stroke: P.gold, sw: 0.7 });
                c.box(4.4, -1.8, 1.6, 2.6, 5.2, 10.4, P.redRoof, { stroke: P.gold, sw: 0.7 });
                c.box(-7.2, -1.8, 10.2, 14.4, 5.2, 2.4, P.redRoof, { stroke: P.gold, sw: 0.75 });
                // Curved upturned gold-trimmed gable roof
                c.poly2([c.pt(-9.2, -2.2, 12.2), c.pt(-4.8, 0.8, 16.0), c.pt(0, 0.8, 19.6), c.pt(4.8, 0.8, 16.0), c.pt(9.2, -2.2, 12.2)], P.redRoof[1], P.gold, 1.0);
                c.poly2([c.pt(-5.0, -1.8, 13.0), c.pt(0, -1.8, 15.8), c.pt(5.0, -1.8, 13.0)], P.gold, P.redDeep, 0.6);
                // Side flared eaves
                c.pyramidRoof(-12.2, -1.4, 7.6, 5.8, 5.0, 3.0, P.redRoof, { overhang: 0.5 });
                c.pyramidRoof(6.4, -1.4, 7.6, 5.8, 5.0, 3.0, P.redRoof, { overhang: 0.5 });
                // Tiny gold guardian statues flanking entrance
                c.oval(-4.2, -3.5, 3.2, 0.9, 1.5, P.goldBright, P.orange[2], 0.45, 7);
                c.oval(4.2, -3.5, 3.2, 0.9, 1.5, P.goldBright, P.orange[2], 0.45, 7);
            }
        },

        // #18 Kastel D Legenda (stone-grey crenellated gatehouse + twin pyramid turrets!)
        'kastel d legenda': {
            height: 30,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-13, -10, 26, 20, 6, 0);
                c.box(-13, -10, 0, 26, 20, 1.5, P.stoneDark, { stroke: P.edge, sw: 0.65 });
                // Inner fairytale spire peeking inside arch!
                c.box(-2.0, 4.5, 1.5, 4.0, 4.0, 12.5, P.cream, { stroke: P.edge, sw: 0.5 });
                c.pyramidRoof(-2.4, 4.1, 14.0, 4.8, 4.8, 6.2, P.redRoof, { overhang: 0.4 });
                // Left & right crenellated stone gatehouse wings
                c.box(-11.2, -3.2, 1.5, 7.2, 6.8, 12.0, P.stone, { stroke: P.edge, sw: 0.7 });
                c.box(4.0, -3.2, 1.5, 7.2, 6.8, 12.0, P.stone, { stroke: P.edge, sw: 0.7 });
                // Battlement crenels along top edges
                [-10.8, -8.2, -5.6, 4.4, 7.0, 9.6].forEach(u => c.box(u, -3.2, 13.5, 1.4, 1.4, 1.5, P.stone, { stroke: P.edge, sw: 0.5 }));
                // Central bridge banner ("D'LEGENDA")
                c.box(-4.4, -2.8, 9.2, 8.8, 5.8, 4.2, P.stone, { stroke: P.edge, sw: 0.7 });
                c.line3([[-3.6, -2.9, 11.4], [3.6, -2.9, 11.4]], P.goldBright, 2.2);
                // Dark central arched tunnel opening
                c.poly([[-3.2, -2.9, 1.5], [3.2, -2.9, 1.5], [3.2, -2.9, 7.2], [0, -2.9, 9.0], [-3.2, -2.9, 7.2]], P.caveDark, P.stoneDark[1], 0.6);
                // Twin brown pyramid-roofed turrets behind gate
                c.box(-9.2, 1.6, 12.0, 5.2, 5.0, 4.2, P.wood, { stroke: P.edge, sw: 0.6 });
                c.pyramidRoof(-9.5, 1.3, 16.2, 5.8, 5.6, 4.4, P.shingle, { overhang: 0.7, ribs: 1 });
                c.box(4.0, 1.6, 12.0, 5.2, 5.0, 4.2, P.wood, { stroke: P.edge, sw: 0.6 });
                c.pyramidRoof(3.7, 1.3, 16.2, 5.8, 5.6, 4.4, P.shingle, { overhang: 0.7, ribs: 1 });
            }
        },

        // #20 Alun Alun Lapangan Murjani (festive glowing plaza with colorful neon carts & umbrellas!)
        'alun alun lapangan murjani': {
            height: 22,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-13, -11, 26, 22, 3, 0);
                c.box(-13, -11, 0, 26, 22, 1.6, P.darkWall, { stroke: P.cyan, sw: 0.7 });
                c.box(-10.5, -8.5, 1.6, 21, 17, 0.4, P.stoneDark, { stroke: P.gold, sw: 0.5 });
                // Glowing neon festival arch
                c.archGate(-6.5, 3.0, 2.0, 13.0, 1.6, 8.8, P.darkWall, P.cyan);
                c.line3([[-5.5, 2.9, 10.2], [5.5, 2.9, 10.2]], P.pink, 1.5);
                // Three illuminated odong-odong glowing carts
                const carts = [[-5.6, -4.5, P.pink, P.cyan], [0.0, -3.5, P.cyan, P.goldBright], [5.6, -4.2, P.goldBright, P.pink]];
                carts.forEach(ct => {
                    c.box(ct[0] - 1.8, ct[1] - 1.2, 2.0, 3.6, 2.4, 2.2, [ct[2], ct[2], P.darkWall[1]], { stroke: ct[3], sw: 0.8 });
                    c.oval(ct[0], ct[1], 5.0, 1.6, 1.4, ct[3], ct[2], 0.65, 8);
                });
                c.umbrella(-8.2, 2.0, 2.0, 3.8, 2.4, P.orange[1], P.goldBright);
                c.umbrella(8.2, 2.0, 2.0, 3.8, 2.4, P.red, P.goldBright);
            }
        },

        // #21 Museum Lambung Mangkurat (brutalist curved white-cream Bubungan Tinggi + crimson walls!)
        'museum lambung mangkurat': {
            height: 40,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-13.5, -11, 27, 22, 6, 0);
                c.box(-13.5, -11, 0, 27, 22, 1.5, P.stoneDark, { stroke: P.edge, sw: 0.65 });
                // Green landscaped planter with orange zig-zag border
                c.box(-11.8, -9.2, 1.5, 23.6, 6.2, 1.0, P.terracotta, { stroke: P.edge, sw: 0.55 });
                c.box(-10.8, -8.2, 2.5, 21.6, 4.4, 0.5, P.grass, { stroke: null });
                // Tall cypresses flanking the iconic brutalist museum!
                c.pine(-10.8, 5.2, 1.5, 16.5, 2.3, P.pine);
                c.pine(10.6, 4.8, 1.5, 17.5, 2.4, P.pine);
                // Stilted open portico base
                c.box(-8.5, -2.5, 1.5, 17.0, 10.5, 2.0, P.terracotta, { stroke: P.edge, sw: 0.65 });
                c.stiltPosts(-7.5, -1.8, 3.5, 9.2, 15.0, 8.8, 4, 2, P.cream[1]);
                // Iconic front projecting crimson ribbed slab
                c.box(-8.8, -3.0, 8.6, 11.4, 5.2, 6.6, P.maroon, { stroke: P.cream[0], sw: 0.7 });
                // Sweeping curved cream concrete side fins!
                c.poly2([c.pt(-8.2, 2.2, 8.8), c.pt(-4.0, 2.2, 9.5), c.pt(0.2, 2.2, 14.5), c.pt(1.8, 2.2, 22.8), c.pt(1.8, 2.2, 8.8)], P.cream[0], P.edge, 0.75);
                // Towering soaring crimson Bubungan Tinggi upper wall
                c.box(-1.5, 1.8, 9.0, 9.6, 5.6, 22.8, P.maroon, { stroke: P.cream[0], sw: 0.8 });
                for (let z = 12; z <= 29; z += 4.2) c.line3([[-1.3, 1.75, z], [7.9, 1.75, z]], P.redDeep, 0.65);
                // Rear sweeping concrete buttress wing
                c.poly2([c.pt(8.1, 1.8, 31.8), c.pt(10.6, 3.5, 18.2), c.pt(12.2, 4.8, 9.0), c.pt(8.1, 1.8, 9.0)], P.cream[1], P.edge, 0.7);
            }
        },

        // #27 Pasar Terapung Lok Baintan
        'pasar terapung lok baintan': {
            height: 28,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-14.5, -13, 29, 25, 2.5, 0);
                c.box(-14.5, -13, 0, 29, 25, 1.6, P.river, { stroke: P.edgeSoft, sw: 0.65 });
                c.ripples(-12, -10, 11, -3, 1.75, P.riverFoam, 5);
                c.stiltPosts(-13, 5.5, 1.4, 4.4, 24, 5, 4, 1);
                c.box(-13, 5.5, 4.0, 24.5, 5.8, 0.9, P.woodDark, { stroke: P.edge, sw: 0.6 });
                c.stiltPosts(-12.2, 6.2, 1.5, 4.8, 8.6, 5.2, 2, 1);
                c.box(-12.2, 6.2, 4.8, 8.6, 5.2, 5.2, P.wood, { stroke: P.edge, sw: 0.7 });
                c.windows(-11.0, 6.2, 6.2, 6.0, 1, 2, 2, 2.0, 'right', P.windowDark);
                c.gableRoof(-12.2, 6.2, 10.0, 8.6, 5.2, 4.4, 'u', P.redRoof, { overhang: 0.9 });
                c.stiltPosts(-2.2, 6.6, 1.5, 4.8, 7.6, 4.8, 2, 1);
                c.box(-2.2, 6.6, 4.8, 7.6, 4.8, 4.6, P.woodDark, { stroke: P.edge, sw: 0.7 });
                c.gableRoof(-2.2, 6.6, 9.4, 7.6, 4.8, 4.2, 'u', P.shingle, { overhang: 0.8 });
                c.box(6.2, 6.6, 4.6, 5.0, 4.4, 4.2, P.cream, { stroke: P.edge, sw: 0.65 });
                c.gableRoof(6.2, 6.6, 8.8, 5.0, 4.4, 3.0, 'v', P.glass, { overhang: 0.6 });
                c.palm(11.6, 9.4, 4.5, 10.5);
                c.jukung(6.6, 2.2, 1.5, 10.2, P.greenTrim[1], P.woodDark[1], P.foliage[0], P.autumn[0], 'u');
                c.jukung(-4.2, 2.0, 1.5, 10.2, P.red, P.gold, P.foliage[0], P.cream[0], 'u');
                c.jukung(1.8, -1.6, 1.5, 11.0, P.cyan, P.orange[1], P.autumn[0], P.autumn[0], 'u');
                c.jukung(-8.0, -2.8, 1.5, 10.4, P.redRoof[1], P.wood[0], P.foliage[0], P.red, 'v');
                c.jukung(-1.0, -6.5, 1.5, 11.8, P.cyanBright, P.red, P.foliage[0], P.orange[0], 'u');
                c.jukung(8.2, -7.0, 1.5, 10.0, P.orange[1], P.cyan, P.autumn[1], P.cream[0], 'u');
                c.oval(-10.0, 5.0, 8.8, 0.7, 0.7, P.gold, P.orange[1], 0.5, 8);
            }
        },

        // #28 Bukit Matang Kaladan (REVISED: tiered green hills + winding lake/river channel + gardu pandang!)
        'bukit matang kaladan': {
            height: 27,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-14.5, -12.5, 29, 25, 3.2, 0);
                // Turquoise Riam Kanan reservoir base tray
                c.box(-14.5, -12.5, 0, 29, 25, 2.1, P.lake, { stroke: P.cyanDeep, sw: 0.75 });
                // Winding bright river/lake channel carving between the terraced hills
                c.poly([
                    [-11.5, -10.0, 2.22], [-4.5, -3.5, 2.22], [-1.0, 2.5, 2.22],
                    [5.5, 10.5, 2.22], [9.5, 8.2, 2.22], [2.5, 0.8, 2.22],
                    [-1.5, -5.5, 2.22], [-6.5, -10.5, 2.22]
                ], P.lake[0], P.cyanBright, 0.55);
                c.ripples(-6, -6, 6, 6, 2.3, P.riverFoam, 4);

                // Tier 3 (back-most Meratus ridge range)
                c.oval(-8.5, 8.6, 5.2, 8.4, 6.0, P.foliageDeep[2], P.edgeSoft, 0.55, 16);
                c.oval(-0.5, 9.4, 4.4, 6.4, 4.8, P.foliageDeep[1], P.edgeSoft, 0.5, 14);
                c.oval(7.2, 8.2, 5.8, 8.4, 6.4, P.foliageDeep[2], P.edgeSoft, 0.55, 16);

                // Tier 2 (mid-ground stepped green hill terraces flanking the winding river)
                c.oval(-8.2, 3.8, 4.2, 6.8, 4.4, P.foliageDeep[1], P.edge, 0.5, 14);
                c.oval(-8.8, 3.6, 6.4, 4.8, 2.8, P.foliage[1], null, 0, 12);
                // Forested "Raja Ampat" reservoir islets inside channel
                c.disc(-3.0, 3.0, 2.38, 3.6, 1.9, P.foliageDeep[1], P.cyanDeep, 0.55, 12);
                c.oval(-3.0, 3.0, 4.0, 2.6, 1.8, P.foliage[0], null, 0, 10);
                c.disc(3.6, 1.2, 2.38, 3.4, 1.8, P.foliageDeep[1], P.cyanDeep, 0.55, 12);
                c.oval(3.6, 1.2, 3.9, 2.4, 1.6, P.foliage[1], null, 0, 10);

                // Tier 1 (right terraced hill with iconic golden-ochre cleared slope!)
                c.oval(7.6, -5.8, 3.8, 7.2, 4.4, P.grass[1], P.edge, 0.55, 16);
                c.oval(8.2, -5.4, 6.6, 5.4, 3.2, P.foliage[1], P.edgeSoft, 0.45, 14);
                c.oval(8.6, -5.0, 8.6, 3.8, 2.2, P.grass[0], null, 0, 12);
                c.oval(6.4, -6.2, 5.8, 3.0, 1.8, P.hillCleared[1], P.hillCleared[2], 0.5, 10);

                // Tier 1 (left stepped summit hill carrying the gardu pandang!)
                c.oval(-8.4, -5.8, 3.8, 7.0, 4.2, P.foliage[2], P.edge, 0.55, 16);
                c.oval(-8.8, -5.4, 6.8, 5.4, 3.2, P.foliage[1], P.edgeSoft, 0.45, 14);
                c.oval(-9.2, -5.0, 9.2, 3.8, 2.1, P.foliage[0], null, 0, 12);

                // Iconic small hilltop viewing gazebo (gardu pandang!) overlooking the winding channel
                c.gazebo(-9.2, -5.2, 10.2, 4.4, 3.6, 3.2, P.shingle, P.woodDark[0]);
                c.fence(-11.4, -7.0, -7.0, -7.0, 10.2, 1.2, 3, P.gold, P.woodDark[0]);

                // Scattered lush tree tufts hugging terraces
                c.tree(-11.8, 3.8, 5.8, 0.5, 1.9, P.foliage);
                c.tree(11.4, -3.5, 7.2, 0.5, 2.0, P.foliageDeep);
                c.tree(4.4, -7.8, 3.6, 0.5, 1.6, P.grass);
                c.tree(-2.0, 10.2, 6.8, 0.5, 2.0, P.foliage);
            }
        },

        // #35 Bukit Manggindang (sweeping stepped lime-green savannah ridge hills!)
        'bukit manggindang': {
            height: 23,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-13, -11, 26, 22, 3, 0);
                c.box(-13, -11, 0, 26, 22, 1.6, P.savannah, { stroke: P.edge, sw: 0.65 });
                // Sweeping layered savannah ridge terraces
                c.oval(-6.5, 6.0, 4.2, 8.2, 5.0, P.foliageDeep[1], P.edgeSoft, 0.5, 16);
                c.oval(6.0, 5.8, 4.6, 8.4, 5.2, P.foliageDeep[1], P.edgeSoft, 0.5, 16);
                c.oval(-4.2, 0.8, 5.8, 9.2, 5.6, P.savannah[1], P.edge, 0.55, 16);
                c.oval(4.4, -2.2, 5.2, 8.4, 4.8, P.savannah[0], P.edgeSoft, 0.45, 16);
                c.oval(-1.2, -5.0, 3.8, 7.6, 3.6, P.grass[0], null, 0, 14);
                // Winding footpath & tiny summit lookout post
                c.line3([[-5.8, -7.2, 2.8], [-1.0, -3.5, 6.2], [2.4, -0.5, 8.6], [0.8, 2.2, 10.2]], P.sandWarm[0], 1.15, [2, 2]);
                c.gazebo(0.8, 2.0, 9.8, 3.4, 2.8, 2.4, P.wood);
            }
        },

        // #40 Air Terjun Haratai Loksado (kept per user confirmation: sheer cliff + white arched bridge!)
        'air terjun haratai loksado': {
            height: 45,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-14, -12, 28, 22, 10, 0);
                c.box(-13, -12, 0, 26, 18, 2.0, P.cliff, { stroke: P.edge, sw: 0.7 });
                c.disc(0, -4.5, 2.1, 10.6, 5.2, P.pool[1], P.cyan, 0.75, 18);
                c.disc(0, -3.6, 2.2, 5.8, 2.8, P.pool[0], null, 0, 12);
                c.box(-12.5, 2.0, 2.0, 25.0, 8.8, 25.5, P.cliff, { stroke: P.edge, sw: 0.75 });
                c.box(-13.2, -0.4, 2.0, 9.6, 8.4, 22.0, P.cliffMoss, { stroke: P.edge, sw: 0.7 });
                c.box(-11.4, 2.4, 22.0, 7.8, 6.4, 8.0, P.cliff, { stroke: P.edge, sw: 0.65 });
                c.poly([[-12.2, 3.0, 29.8], [-8.0, 4.5, 33.4], [-3.8, 3.0, 29.2]], P.cliffMoss[1], P.edge, 0.6);
                c.box(3.8, -0.2, 2.0, 9.6, 8.2, 23.6, P.cliff, { stroke: P.edge, sw: 0.7 });
                c.box(3.4, 2.6, 23.6, 7.8, 6.2, 7.2, P.cliffMoss, { stroke: P.edge, sw: 0.65 });
                c.poly([[3.6, 3.0, 30.6], [7.8, 4.6, 34.2], [11.6, 3.0, 29.8]], P.cliff[1], P.edge, 0.6);
                c.line3([[-6.8, -0.4, 22.0], [-7.2, -0.4, 4.0]], P.contact, 1.0);
                c.line3([[7.0, -0.2, 23.0], [7.4, -0.2, 4.0]], P.contact, 1.0);
                c.oval(-8.0, 5.2, 32.8, 4.8, 2.6, P.foliageDeep[1], P.contact, 0.5, 10);
                c.oval(8.0, 5.2, 33.4, 4.8, 2.5, P.foliage[1], P.contact, 0.5, 10);
                c.poly([[-3.0, 1.8, 2.0], [3.0, 1.8, 2.0], [3.0, 1.8, 29.5], [-3.0, 1.8, 29.5]], P.cyanDeep, null, 0);
                c.poly([[-2.1, 1.7, 2.0], [2.1, 1.7, 2.0], [1.7, 1.7, 30.8], [-1.7, 1.7, 30.8]], P.pool[0], P.cyanBright, 0.55);
                c.poly([[-0.95, 1.6, 2.0], [0.95, 1.6, 2.0], [0.7, 1.6, 30.8], [-0.7, 1.6, 30.8]], P.white[0], null, 0);
                c.line3([[2.6, 1.65, 22.0], [3.1, 1.65, 4.0]], P.riverFoam, 1.1);
                c.oval(0, 0.4, 3.0, 4.2, 1.8, P.white[0], P.cyanBright, 0.5, 12);
                c.oval(-2.2, -0.4, 2.4, 2.2, 1.1, P.pool[0], null, 0, 8);
                c.oval(2.3, -0.4, 2.4, 2.2, 1.1, P.pool[0], null, 0, 8);
                const bx0 = -1.7 * ISO_X;
                const archPts = [], topDeck = [];
                for (let i = 0; i <= 10; i++) {
                    const t = i / 10, x = bx0 - 7.8 + t * 15.6;
                    archPts.push(c.pt2(x, -0.5, 6.2 + Math.sin(t * Math.PI) * 3.4));
                    topDeck.push(c.pt2(x, -0.5, 10.6));
                }
                c.poly2(topDeck.concat(archPts.slice().reverse()), P.white[1], P.edge, 0.7);
                c.line2([c.pt2(bx0 - 8.1, -0.5, 12.1), c.pt2(bx0 + 8.1, -0.5, 12.1)], P.white[0], 1.15);
                c.line2([c.pt2(bx0 - 8.1, -0.5, 10.7), c.pt2(bx0 + 8.1, -0.5, 10.7)], P.white[0], 1.0);
                for (let i = 0; i <= 7; i++) {
                    const x = bx0 - 7.6 + (i / 7) * 15.2;
                    c.line2([c.pt2(x, -0.5, 10.7), c.pt2(x, -0.5, 12.1)], P.stone[0], 0.7);
                }
                c.tree(-10.5, -2.5, 2.0, 5.2, 4.4, P.autumn);
                c.tree(-8.2, -5.2, 2.0, 3.6, 3.4, P.foliage);
                c.tree(10.2, -2.0, 2.0, 6.0, 4.5, P.autumn);
                c.tree(8.4, -5.4, 2.0, 3.2, 3.2, P.foliageDeep);
            }
        },

        // #41 Benteng Madang (cylindrical terracotta brick watchtower fort + ruin walls!)
        'benteng madang': {
            height: 25,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-12, -10, 24, 20, 4, 0);
                c.box(-12, -10, 0, 24, 20, 1.5, P.grass, { stroke: P.edge, sw: 0.65 });
                // Ruined brick perimeter base blocks
                c.box(-8.5, -6.5, 1.5, 7.0, 2.4, 2.4, P.terracotta, { stroke: P.edge, sw: 0.6 });
                c.box(3.0, -5.8, 1.5, 6.0, 2.4, 2.8, P.stoneDark, { stroke: P.edge, sw: 0.6 });
                // Main stepped cylindrical brick watchtower fort
                c.cylinder(0, 0, 1.5, 6.6, 3.8, 6.8, P.terracotta, P.edge, 16);
                c.cylinder(0, 0, 8.3, 4.8, 2.8, 6.2, P.terracotta, P.edge, 16);
                // Dark square doorway
                c.box(-1.2, -3.5, 1.5, 2.4, 1.2, 4.4, P.caveDark, { stroke: P.gold, sw: 0.5 });
                c.tree(-8.8, 5.2, 1.5, 3.8, 3.6, P.foliageDeep);
                c.tree(8.8, 4.6, 1.5, 3.4, 3.4, P.foliage);
            }
        },

        // #42 Wisata Air Panas Tanuhi (steaming turquoise hot-spring pool + maroon Bubungan Tinggi lodges!)
        'wisata air panas tanuhi': {
            height: 27,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-13, -11, 26, 22, 4, 0);
                c.box(-13, -11, 0, 26, 22, 1.6, P.foliageDeep, { stroke: P.edge, sw: 0.65 });
                c.box(-11.0, -9.0, 1.6, 22.0, 10.6, 0.5, P.pool, { stroke: P.cyanBright, sw: 0.65 });
                c.ripples(-8, -5, 8, -2, 2.2, P.white[0], 4);
                // Maroon Bubungan Tinggi mountain resort lodges behind pool
                [-6.8, 1.8].forEach(u => {
                    c.box(u, 3.0, 1.6, 5.8, 4.8, 4.2, P.cream, { stroke: P.edge, sw: 0.6 });
                    c.aFrame(u, 3.0, 5.8, 5.8, 4.8, 8.8, 'v', P.maroon, P.cream[1]);
                });
                c.tree(-10.4, 6.8, 1.6, 3.0, 3.0, P.foliage);
                c.tree(10.2, 6.8, 1.6, 3.2, 3.2, P.foliage);
            }
        },

        // #48 Candi Agung
        'candi agung': {
            height: 29,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-13.5, -12, 27, 24, 3.2, 0);
                c.box(-13.5, -12, 0, 27, 24, 1.5, P.stone, { stroke: P.edge, sw: 0.7 });
                c.box(-13.5, -12, 1.5, 10.5, 1.4, 1.2, P.foliageDeep, { stroke: P.contact, sw: 0.45 });
                c.box(4.0, -12, 1.5, 9.5, 1.4, 1.2, P.foliageDeep, { stroke: P.contact, sw: 0.45 });
                c.tree(10.6, 8.2, 1.5, 4.0, 4.6, P.foliageDeep);
                c.tree(-10.8, 7.6, 1.5, 3.6, 4.2, P.foliage);
                c.box(-7.8, -4.8, 1.5, 18.0, 15.0, 1.15, P.stoneDark, { stroke: P.stone[0], sw: 0.75 });
                c.box(-6.9, -3.9, 2.65, 16.2, 13.2, 1.15, P.stoneDark, { stroke: P.stone[0], sw: 0.75 });
                c.box(-6.0, -3.0, 3.8, 14.4, 11.4, 1.15, P.stoneDark, { stroke: P.cream[1], sw: 0.75 });
                c.box(-4.8, -1.8, 4.8, 12.0, 9.0, 4.0, P.darkWall, { stroke: P.edge, sw: 0.5 });
                c.stiltPosts(-5.6, -2.6, 4.8, 8.8, 13.6, 10.6, 4, 3, P.woodDark[0]);
                c.pyramidRoof(-5.8, -2.8, 8.5, 14.0, 11.0, 7.2, P.shingle, { overhang: 1.8, ribs: 3 });
                c.pyramidRoof(-1.0, 0.8, 13.8, 4.4, 3.8, 5.2, P.shingleDark, { overhang: 0.5, ribs: 1 });
                c.finial(1.2, 2.7, 19.0, 3.2, P.gold, P.edge);
                c.box(-11.8, -8.2, 1.5, 6.4, 6.2, 0.9, P.stoneDark, { stroke: P.edge, sw: 0.6 });
                c.fence(-11.5, -7.9, -5.7, -7.9, 2.4, 1.4, 3, P.greenTrim[0], P.gold);
                c.stiltPosts(-11.5, -7.9, 2.4, 6.2, 5.8, 5.6, 2, 2, P.woodDark[0]);
                c.pyramidRoof(-11.7, -8.1, 6.0, 6.2, 6.0, 3.5, P.shingle, { overhang: 0.8, ribs: 1 });
                c.line3([[1.2, -9.2, 1.5], [1.2, -9.2, 7.2]], P.greenTrim[1], 1.1);
                c.oval(0.4, -9.2, 7.5, 0.7, 0.7, P.goldBright, P.goldDeep, 0.45, 8);
                c.oval(2.0, -9.2, 7.5, 0.7, 0.7, P.goldBright, P.goldDeep, 0.45, 8);
            }
        },

        // #55 Riam Kinarum (concrete weir dam + blue-railed bridge + spilling white cascade!)
        'riam kinarum': {
            height: 23,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-13, -11, 26, 22, 4, 0);
                c.box(-13, -11, 0, 26, 22, 1.5, P.emeraldWater, { stroke: P.cyanDeep, sw: 0.6 });
                // Concrete sloped spillway dam
                c.box(-11.5, -2.5, 1.5, 23, 5.5, 6.2, P.stone, { stroke: P.edge, sw: 0.7 });
                c.poly([[-8.5, -2.6, 7.7], [8.5, -2.6, 7.7], [8.5, -6.2, 1.6], [-8.5, -6.2, 1.6]], P.pool[0], P.white[0], 0.5);
                c.line3([[-4.0, -2.6, 7.4], [-4.0, -6.2, 1.8]], P.white[0], 1.6);
                c.line3([[3.2, -2.6, 7.4], [3.2, -6.2, 1.8]], P.white[0], 1.6);
                c.oval(-0.4, -6.6, 2.2, 8.2, 1.5, P.white[0], P.cyanBright, 0.4, 12);
                // Blue-railed bridge deck over dam + blue shelter booth
                c.box(-11.8, -1.8, 7.7, 23.6, 3.0, 0.9, P.white, { stroke: P.blueWall[1], sw: 0.6 });
                c.fence(-11.6, -1.7, 11.6, -1.7, 8.6, 1.5, 8, P.blueWall[0], P.blueWall[1]);
                c.box(-2.4, 1.0, 8.6, 4.8, 3.0, 2.8, P.blueWall, { stroke: P.white[0], sw: 0.55 });
                c.tree(-9.8, 7.2, 1.5, 3.2, 3.6, P.foliageDeep);
                c.tree(9.6, 7.0, 1.5, 3.4, 3.4, P.foliage);
            }
        },

        // #56 Kawasan Wisata Liang Tapah (glowing turquoise cave pool + wooden jetty!)
        'kawasan wisata liang tapah': {
            height: 27,
            draw: ctx => drawCave(ctx, { glowPool: ctx.P.pool, rockMat: ctx.P.cream, jetty: true })
        },

        // #57 Taman Bunga Poska (row of rainbow mini-cottage facades + flowerbed walkway!)
        'taman bunga poska': {
            height: 22,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-13, -11, 26, 22, 3, 0);
                c.box(-13, -11, 0, 26, 22, 1.5, P.grass, { stroke: P.edge, sw: 0.65 });
                // White picket walkway down the center
                c.box(-2.0, -10.5, 1.5, 4.0, 12.2, 0.4, P.sand, { stroke: P.edge, sw: 0.45 });
                c.fence(-2.1, -10.2, -2.1, 1.4, 1.9, 1.2, 4, P.white[0], P.white[1]);
                c.fence(2.1, -10.2, 2.1, 1.4, 1.9, 1.2, 4, P.white[0], P.white[1]);
                // Row of pastel rainbow Dutch-style mini cottages
                const cols = [P.pink, P.autumn, P.glass, P.violet, P.lime, P.redRoof];
                for (let i = 0; i < 6; i++) {
                    const u = -10.8 + i * 3.7;
                    c.box(u, 2.6, 1.5, 3.3, 3.0, 5.4 + (i % 2) * 1.4, cols[i], { stroke: P.white[0], sw: 0.5 });
                    c.gableRoof(u, 2.6, 6.9 + (i % 2) * 1.4, 3.3, 3.0, 2.6, 'v', cols[(i + 2) % 6], { overhang: 0.25 });
                }
                // Colorful flower beds left & right
                [[-7.8, -5.0, P.red], [-5.2, -7.2, P.goldBright], [5.4, -6.5, P.pink], [8.2, -4.2, P.orange[1]]].forEach(fl => {
                    c.oval(fl[0], fl[1], 2.2, 2.0, 1.2, fl[2], P.foliageDeep[1], 0.4, 8);
                });
            }
        },

        // #60 Pantai Takisung (golden beach + bold teal-orange sign + colorful umbrellas!)
        'pantai takisung': {
            height: 21,
            draw: ctx => drawBeach(ctx, {
                seed: 'takisung', sandMat: ctx.P.sandWarm, umbrellas: true,
                sign: { count: 7, colors: [ctx.P.orange[1], ctx.P.greenWall[1]] }
            })
        },

        // #62 Bukit Rimpi (Teletubbies lime hills + tiny brown cow!)
        'bukit rimpi': {
            height: 20,
            draw: ctx => drawHill(ctx, { seed: 'rimpi', hillMat: ctx.P.savannah, cow: true, bare: true })
        },

        // #67 Taman Labirin Pelaihari (iconic green hedge maze + row of cypresses!)
        'taman labirin pelaihari': {
            height: 23,
            draw: ctx => drawPark(ctx, { maze: true, trees: false, pines: true })
        },

        // #69 Pantai Angsana (turquoise coral sea + long straight dark wooden jetty!)
        'pantai angsana': {
            height: 20,
            draw: ctx => drawBeach(ctx, { seed: 'angsana', seaMat: ctx.P.emeraldWater, jetty: true })
        },

        // #75 Situs Makam Raja Pagatan (ornate turquoise double-arched ceremonial gateway!)
        'situs makam raja pagatan': {
            height: 27,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-12, -10, 24, 20, 4, 0);
                c.box(-12, -10, 0, 24, 20, 1.5, P.stone, { stroke: P.edge, sw: 0.65 });
                c.fence(-11.2, -2.0, 11.2, -2.0, 1.5, 2.2, 6, P.darkWall[0], P.greenTrim[0]);
                // Ornate twin-arched turquoise gate
                c.box(-8.5, -1.5, 1.5, 2.4, 3.2, 11.8, P.greenWall, { stroke: P.gold, sw: 0.7 });
                c.box(-1.2, -1.5, 1.5, 2.4, 3.2, 11.8, P.greenWall, { stroke: P.gold, sw: 0.7 });
                c.box(6.1, -1.5, 1.5, 2.4, 3.2, 11.8, P.greenWall, { stroke: P.gold, sw: 0.7 });
                c.box(-8.8, -1.8, 10.6, 17.6, 3.8, 3.8, P.greenWall, { stroke: P.gold, sw: 0.8 });
                c.line3([[-8.2, -1.9, 13.0], [8.2, -1.9, 13.0]], P.white[0], 1.5);
                // Twin pointed arch trim inside openings
                c.poly([[-6.1, -1.5, 8.2], [-3.65, -1.5, 10.6], [-1.2, -1.5, 8.2]], P.greenTrim[0], P.gold, 0.7);
                c.poly([[1.2, -1.5, 8.2], [3.65, -1.5, 10.6], [6.1, -1.5, 8.2]], P.greenTrim[0], P.gold, 0.7);
                c.palm(-9.8, 5.2, 1.5, 10.2);
                c.tree(9.6, 5.2, 1.5, 3.0, 3.2, P.foliageDeep);
            }
        },

        // #77 Pulau Samber Gelap (white lattice lighthouse + curved white sandbar + turquoise reef lagoon!)
        'pulau samber gelap': {
            height: 41,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-14, -12, 28, 24, 3, 0);
                c.box(-14, -12, 0, 28, 24, 1.5, P.sea, { stroke: P.cyanDeep, sw: 0.65 });
                c.disc(-1.5, -1.0, 1.62, 11.8, 6.8, P.pool[0], P.cyanBright, 0.6, 20);
                // Curved white sandbar island
                c.disc(0.5, 1.0, 1.75, 8.4, 4.4, P.white, P.sand[1], 0.55, 16);
                c.stiltPosts(-8.2, 3.8, 1.5, 2.8, 5.4, 2.2, 2, 1, P.woodDark[1]);
                c.box(-8.2, 3.8, 2.6, 5.4, 1.8, 0.45, P.wood, { stroke: P.edge, sw: 0.5 });
                // Signature white lattice lighthouse tower!
                const tL = c.pt(-1.8, 0.0, 1.8), tR = c.pt(2.8, 0.0, 1.8);
                const tB = c.pt(0.5, 3.6, 1.8);
                const topL = c.pt(-0.9, 0.5, 23.0), topR = c.pt(1.9, 0.5, 23.0), topB = c.pt(0.5, 2.4, 23.0);
                c.line2([tL, topL], P.white[0], 1.5);
                c.line2([tR, topR], P.white[1], 1.5);
                c.line2([tB, topB], P.steel[0], 1.1);
                for (let f = 0.2; f < 1; f += 0.22) {
                    const p1 = [tL[0] + (topL[0] - tL[0]) * f, tL[1] + (topL[1] - tL[1]) * f];
                    const p2 = [tR[0] + (topR[0] - tR[0]) * f, tR[1] + (topR[1] - tR[1]) * f];
                    c.line2([p1, p2], P.white[0], 0.9);
                }
                c.cylinder(0.5, 1.2, 22.8, 3.2, 1.9, 1.2, P.white, P.cyan, 12);
                c.cylinder(0.5, 1.2, 24.0, 2.6, 1.5, 3.6, P.glass, P.cyan, 12);
                c.pyramidRoof(-2.4, -1.6, 27.6, 5.8, 5.6, 3.0, P.white, { overhang: 0.6 });
                c.finial(0.5, 1.2, 30.6, 4.0, P.goldBright, P.cyan);
                c.palm(-4.8, -1.5, 1.8, 9.6);
                c.palm(5.8, 0.2, 1.8, 9.2);
                c.palm(4.2, 3.2, 1.8, 8.8);
            }
        },

        // #78 Pantai Gedambaan Sarang Tiung (beach + lime-green lifeguard tower + cemara treeline!)
        'pantai gedambaan sarang tiung': {
            height: 23,
            draw: ctx => drawBeach(ctx, { seed: 'gedambaan', lifeguard: true, cemara: true, headland: true })
        },

        // #80 Goa Lowo (golden-lit karst cavern with elevated winding wooden cave walkway!)
        'goa lowo': {
            height: 26,
            draw: ctx => drawCave(ctx, { warm: true, rockMat: ctx.P.cream })
        },

        // ------------------------------------------------------------------
        // B. REMAINING 50 DESTINATIONS (every single one matches its photo!)
        // ------------------------------------------------------------------
        'wisata susur sungai martapura': {
            height: 20,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-13, -11, 26, 22, 2.5, 0);
                c.box(-13, -11, 0, 26, 22, 1.5, P.river, { stroke: P.cyanDeep, sw: 0.6 });
                c.ripples(-10, -7, 10, 4, 1.62, P.riverFoam, 4);
                c.box(-13, 5.5, 1.5, 26, 5.5, 1.4, P.stone, { stroke: P.edge, sw: 0.55 });
                c.fence(-12.5, 5.7, 12.5, 5.7, 2.9, 1.4, 7, P.red, P.white[0]);
                c.klotok(0, -2.5, 1.55, 18.0, P.cyanBright, P.blueWall[1], 'u');
                c.umbrella(-5.0, 7.6, 2.9, 3.0, 2.2, P.white[0], P.cyan);
                c.tree(8.5, 8.2, 2.9, 2.8, 3.0, P.foliageDeep);
            }
        },
        'pasar terapung kuin': {
            height: 22,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-13, -11, 26, 22, 2.4, 0);
                c.box(-13, -11, 0, 26, 22, 1.5, P.river, { stroke: P.edgeSoft, sw: 0.6 });
                c.ripples(-10, -8, 10, 8, 1.6, P.riverFoam, 4);
                c.jukung(-6.0, 4.2, 1.5, 10.5, P.woodDark[0], P.orange[1], P.foliage[0], P.cream[0], 'v');
                c.jukung(2.2, 5.0, 1.5, 10.2, P.shingle[1], P.red, P.lime[0], P.autumn[0], 'v');
                c.jukung(-3.0, -0.5, 1.5, 11.2, P.wood[0], P.cyan, P.foliage[0], P.red, 'v');
                c.jukung(5.5, -1.5, 1.5, 10.8, P.woodDark[1], P.gold, P.autumn[1], P.cream[0], 'v');
                c.jukung(-7.8, -5.8, 1.5, 9.8, P.shingleDark[0], P.pink, P.foliage[0], P.autumn[0], 'u');
                c.jukung(1.2, -6.5, 1.5, 10.8, P.wood[1], P.orange[1], P.lime[0], P.cyanBright, 'u');
            }
        },
        'hutan kota rth kamboja': {
            height: 21,
            draw: ctx => drawPark(ctx, { path: true, palm: true, treeMat: ctx.P.foliage })
        },
        'trans studio mini duta mall': {
            height: 25,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-12.5, -10.5, 25, 21, 5, 0);
                c.box(-12.5, -10.5, 0, 25, 21, 1.6, P.stoneDark, { stroke: P.cyan, sw: 0.7 });
                c.box(-9.2, -3.8, 1.6, 18.4, 11.2, 10.6, P.white, { stroke: P.blueWall[0], sw: 0.75 });
                c.windows(-7.8, -3.85, 3.0, 15.6, 2, 5, 3.8, 2.4, 'right', P.cyanBright);
                c.box(-9.6, -4.2, 12.2, 19.2, 12.0, 1.6, P.blueWall, { stroke: P.goldBright, sw: 0.7 });
                c.box(-5.6, -3.5, 13.8, 11.2, 3.2, 3.8, P.red, { stroke: P.white[0], sw: 0.65 });
                // Colorful arcade balloon arch
                const aCols = [P.cyanBright, P.white[0], P.blueWall[0], P.goldBright];
                for (let i = 0; i <= 8; i++) {
                    const a = (i / 8) * Math.PI;
                    c.oval2(Math.cos(a) * 6.5, -4.5, 3.5 + Math.sin(a) * 6.5, 0.95, 0.95, aCols[i % 4], P.edge, 0.35, 7);
                }
            }
        },
        'danau seran': {
            height: 20,
            draw: ctx => drawLake(ctx, { waterMat: ctx.P.emeraldWater, floatingSign: { count: 7, colors: [ctx.P.blueWall[1], ctx.P.white[0]] }, boat: true })
        },
        'hutan pinus mentaos': {
            height: 24,
            draw: ctx => drawPark(ctx, { pines: true, umbrellas: true, rainbowPath: true, trees: false, lawnMat: ctx.P.sandWarm })
        },
        'kebun raya banua': {
            height: 22,
            draw: ctx => drawPark(ctx, { sign: { count: 6, colors: [ctx.P.woodDark[0], ctx.P.gold] }, path: true })
        },
        'amanah borneo park': {
            height: 27,
            draw: function (c) {
                const P = c.P;
                c.shadowDisc(0, 0, 0, 12, 7);
                c.cylinder(0, 0, 0, 11.5, 6.6, 2.2, P.blueWall, P.goldBright, 18);
                c.cylinder(0, 0, 2.2, 8.8, 5.0, 1.4, P.grass, P.gold, 16);
                // Giant boulder carrying bright green-red "A" sculpture!
                c.oval(0, 0, 7.6, 5.2, 4.4, P.cliff[1], P.edge, 0.7, 12);
                c.poly2([c.pt2(-3.2, 0.5, 11.2), c.pt2(0, 0.5, 19.6), c.pt2(3.2, 0.5, 11.2)], P.greenTrim[0], P.red, 1.5);
                c.line2([c.pt2(-2.0, 0.5, 14.2), c.pt2(2.0, 0.5, 14.2)], P.red, 2.2);
                c.palm(-9.2, 3.8, 2.0, 9.2);
            }
        },
        'taman van der pijl': {
            height: 21,
            draw: function (c) {
                const P = c.P;
                drawPark(c, { sign: { count: 6, colors: [P.darkWall[1], P.greenTrim[0], P.goldBright, P.orange[1]] }, trees: true });
                c.oval(-6.2, -2.5, 7.8, 2.2, 2.2, P.red, P.goldBright, 0.5, 7);
            }
        },
        'bukit kiram park': {
            height: 22,
            draw: ctx => drawHill(ctx, { seed: 'kiram', hillMat: ctx.P.foliage, sign: { count: 5, colors: [ctx.P.white[0], ctx.P.white[1]] }, gazebo: true })
        },
        'kampung purun': {
            height: 21,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-12, -10, 24, 20, 4, 0);
                c.box(-12, -10, 0, 24, 20, 1.5, P.grass, { stroke: P.edge, sw: 0.65 });
                c.stiltPosts(-7.5, -2.5, 1.5, 4.2, 15.0, 9.0, 3, 2, P.woodDark[1]);
                c.box(-7.5, -2.5, 4.0, 15.0, 9.0, 5.2, P.wood, { stroke: P.edge, sw: 0.7 });
                c.gableRoof(-7.5, -2.5, 9.2, 15.0, 9.0, 5.2, 'u', P.shingle, { overhang: 0.85 });
                // Woven green purun bags & mats displayed in front!
                [[-4.8, -6.2], [-1.8, -6.8], [1.4, -6.2], [4.5, -6.6]].forEach((b, i) => {
                    c.box(b[0] - 0.9, b[1] - 0.7, 1.5, 1.8, 1.4, 2.0, i % 2 ? P.lime : P.sandWarm, { stroke: P.woodDark[1], sw: 0.45 });
                });
                c.palm(-9.8, 5.6, 1.5, 9.8);
            }
        },
        'air terjun janda beranak tiga desa kiram': {
            height: 25,
            draw: ctx => drawWaterfall(ctx, { seed: 'janda', tiers: 2, streams: 3, cascade: true, height: 18 })
        },
        'taman hutan raya sultan adam mandiangin': {
            height: 24,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-13, -11, 26, 22, 4, 0);
                c.box(-13, -11, 0, 26, 22, 1.5, P.foliageDeep, { stroke: P.edge, sw: 0.65 });
                // Road running straight through grand timber geosite arch
                c.box(-3.6, -11.0, 1.55, 7.2, 22.0, 0.25, P.stoneDark, { stroke: null });
                c.archGate(-6.8, -1.5, 1.6, 13.6, 2.2, 9.6, P.wood, P.gold);
                c.line3([[-5.8, -1.6, 11.4], [5.8, -1.6, 11.4]], P.red, 1.3);
                c.tree(-9.8, -2.5, 1.5, 4.2, 3.8, P.foliage);
                c.tree(9.8, -2.5, 1.5, 4.6, 4.0, P.foliageDeep);
                c.tree(-9.2, 5.8, 1.5, 3.8, 3.6, P.foliageDeep);
                c.tree(9.0, 5.8, 1.5, 3.8, 3.6, P.foliage);
            }
        },
        'taman wisata waterboom pesona modern': {
            height: 25,
            draw: ctx => drawWaterpark(ctx, { tubes: true, slideA: ctx.P.goldBright, slideB: ctx.P.cyan, slideC: ctx.P.pink })
        },
        'pulau sirang riam kanan': {
            height: 20,
            draw: ctx => drawLake(ctx, { waterMat: ctx.P.lake, bankMat: ctx.P.lake, islet: true })
        },
        'pulau sewangi pulau bakut': {
            height: 21,
            draw: ctx => drawRiver(ctx, { islandForest: true, boardwalk: true, monkeys: true })
        },
        'pulau kaget': {
            height: 21,
            draw: ctx => drawRiver(ctx, { islandForest: true, monkeys: true, waterMat: ctx.P.emeraldWater })
        },
        'pulau kembang': {
            height: 22,
            draw: ctx => drawRiver(ctx, { islandForest: true, boardwalk: true, arch: true, monkeys: true })
        },
        'jejangkit ecopark': {
            height: 24,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-13, -10, 26, 20, 4, 0);
                c.box(-13, -10, 0, 26, 20, 1.5, P.sand, { stroke: P.edge, sw: 0.65 });
                c.box(-7.5, -1.5, 1.5, 15.0, 8.2, 5.0, P.white, { stroke: P.edge, sw: 0.7 });
                c.aFrame(-4.2, -1.8, 6.2, 8.4, 8.6, 10.2, 'v', P.shingleDark, P.white[0]);
                c.signBlocks(-6.8, -6.0, 1.6, 7, 1.3, 2.8, [P.goldBright, P.lime[0]]);
                c.tree(10.0, 4.8, 1.5, 3.0, 3.0, P.foliage);
            }
        },
        'marabahan taman kota': {
            height: 21,
            draw: function (c) {
                const P = c.P;
                drawPark(c, { sign: { count: 7, colors: [P.orange[1], P.pink, P.cyan, P.goldBright, P.lime[0]] }, gazebo: true, roofMat: P.redRoof });
            }
        },
        'air terjun lanjung bapayung': {
            height: 28,
            draw: ctx => drawWaterfall(ctx, { seed: 'lanjung', tiers: 2, streams: 3, conifers: true, height: 21, poolMat: ctx.P.emeraldWater })
        },
        'giping waterfall': {
            height: 27,
            draw: ctx => drawWaterfall(ctx, { seed: 'giping', tiers: 2, streams: 2, cascade: true, height: 20, cliffMat: ctx.P.cliffDark })
        },
        'wisata goa bramban piani tapin': {
            height: 25,
            draw: ctx => drawCave(ctx, { rockMat: ctx.P.cliff })
        },
        'bukit piani': {
            height: 22,
            draw: ctx => drawHill(ctx, { seed: 'piani', hillMat: ctx.P.foliageDeep, sunset: true, bare: true })
        },
        'riam hanai waterfall': {
            height: 24,
            draw: ctx => drawWaterfall(ctx, { seed: 'hanai', tiers: 2, streams: 1, cascade: true, height: 17, wide: true })
        },
        'bukit batu langara': {
            height: 26,
            draw: ctx => drawHill(ctx, { seed: 'langara', hillMat: ctx.P.foliage, river: true, sharpPeak: true })
        },
        'goa limbuhang haliau': {
            height: 26,
            draw: ctx => drawCave(ctx, { glowPool: ctx.P.emeraldWater, raft: true, rockMat: ctx.P.cliffDark })
        },
        'riam bajandik': {
            height: 21,
            draw: ctx => drawRiver(ctx, { rainbowGazebos: true, boulders: true })
        },
        'manggasang': {
            height: 19,
            draw: ctx => drawRiver(ctx, { tubing: true, boulders: true })
        },
        'danau biru tabur kelua': {
            height: 20,
            draw: ctx => drawLake(ctx, { waterMat: ctx.P.emeraldWater, bankMat: ctx.P.sandWarm, gazebos: true })
        },
        'jasmine waterboom amuntai': {
            height: 25,
            draw: ctx => drawWaterpark(ctx, { slideA: ctx.P.greenTrim[0], slideB: ctx.P.goldBright, slideC: ctx.P.red, towerRoof: ctx.P.blueWall })
        },
        'taman hijau balangan': {
            height: 20,
            draw: ctx => drawPark(ctx, { rainbowPath: true, gazebo: true })
        },
        'wisata sungai maranting': {
            height: 19,
            draw: ctx => drawRiver(ctx, { boulders: true, waterMat: ctx.P.emeraldWater })
        },
        'air terjun tayak': {
            height: 24,
            draw: ctx => drawWaterfall(ctx, { seed: 'tayak', tiers: 2, streams: 2, cascade: true, wide: true, height: 16 })
        },
        'puncak hauk': {
            height: 26,
            draw: ctx => drawHill(ctx, { seed: 'hauk', hillMat: ctx.P.savannah, sharpPeak: true, bare: true })
        },
        'danau tanjung puri indah': {
            height: 20,
            draw: ctx => drawLake(ctx, { waterMat: ctx.P.river, lilypads: true, aFrameRow: true })
        },
        'wisata puncak karamo': {
            height: 22,
            draw: ctx => drawHill(ctx, { seed: 'karamo', hillMat: ctx.P.foliage, deck: true, sign: { count: 5, colors: [ctx.P.orange[1], ctx.P.red] } })
        },
        'pantai batakan baru': {
            height: 21,
            draw: ctx => drawBeach(ctx, { seed: 'batakan', sun: true, sandMat: ctx.P.sandWarm })
        },
        'pantai swarangan': {
            height: 21,
            draw: ctx => drawBeach(ctx, { seed: 'swarangan', cemara: true })
        },
        'pantai turki': {
            height: 21,
            draw: ctx => drawBeach(ctx, { seed: 'turki', gazebos: true, cemara: true })
        },
        'bukit birah': {
            height: 22,
            draw: ctx => drawHill(ctx, { seed: 'birah', hillMat: ctx.P.savannah, boulders: true, bare: true })
        },
        'air terjun bajuin': {
            height: 29,
            draw: ctx => drawWaterfall(ctx, { seed: 'bajuin', tiers: 2, streams: 2, height: 22, rail: true })
        },
        'rth kijang mas pelaihari': {
            height: 20,
            draw: ctx => drawPark(ctx, { sign: { count: 7, colors: [ctx.P.greenTrim[0], ctx.P.woodDark[0], ctx.P.white[0]] }, path: true })
        },
        'gua liang bangkai': {
            height: 26,
            draw: ctx => drawCave(ctx, { twinArch: true, flowers: true, rockMat: ctx.P.cliff })
        },
        'pantai pagatan': {
            height: 20,
            draw: ctx => drawBeach(ctx, { seed: 'pagatan', steppingStones: true })
        },
        'pantai rindu alam': {
            height: 21,
            draw: ctx => drawBeach(ctx, { seed: 'rindualam', headland: true, seaMat: ctx.P.emeraldWater })
        },
        'taman edukasi batulicin': {
            height: 23,
            draw: function (c) {
                const P = c.P;
                c.shadowBox(-13, -10, 26, 20, 3, 0);
                c.box(-13, -10, 0, 26, 20, 1.5, P.sand, { stroke: P.edge, sw: 0.65 });
                // White tensile canopy behind
                c.pyramidRoof(-11.0, 2.5, 4.8, 10.0, 5.5, 3.8, P.white, { overhang: 0.3 });
                // Iconic giant green/red "W" sculpture monument!
                c.poly2([
                    c.pt2(0.0, -2.5, 11.2), c.pt2(1.6, -2.5, 2.0), c.pt2(3.6, -2.5, 8.0),
                    c.pt2(5.6, -2.5, 2.0), c.pt2(7.2, -2.5, 11.2), c.pt2(6.0, -2.5, 11.2),
                    c.pt2(5.1, -2.5, 5.2), c.pt2(3.6, -2.5, 10.2), c.pt2(2.1, -2.5, 5.2), c.pt2(1.2, -2.5, 11.2)
                ], P.lime[1], P.red, 0.75);
                c.signBlocks(-9.2, -5.5, 1.6, 4, 1.5, 2.6, [P.blueWall[1], P.goldBright, P.red, P.greenTrim[0]]);
            }
        },
        'batulicin water park': {
            height: 24,
            draw: ctx => drawWaterpark(ctx, { mushroom: true, slideA: ctx.P.white[0], slideB: ctx.P.goldBright, slideC: ctx.P.cyan, towerRoof: ctx.P.orange })
        },
        'pantai teluk tamiang': {
            height: 21,
            draw: ctx => drawBeach(ctx, { seed: 'tamiang', boats: true, seaMat: ctx.P.emeraldWater, sandMat: ctx.P.white })
        },
        'ekowisata hutan meranti': {
            height: 22,
            draw: ctx => drawPark(ctx, { deer: true, treeMat: ctx.P.foliageDeep, lawnMat: ctx.P.foliage })
        }
    };

    // Clean up unused placeholder key
    delete REGISTRY['alaska park banjarmasin'];

    // ===== SUBORDINATE 3-TIER PENGINAPAN BUILDERS (always calmer than wisata!) =====
    const INAP_HEIGHT = {
        inap_pad: 2.5,
        inap_cozy: 12,
        inap_mid: 16,
        inap_high: 23
    };

    function classifyInap(feature) {
        if (!feature) return 'inap_mid';
        const b = parseFloat(String(feature.get('bintang_hotel') || '').trim());
        const cat = String(feature.get('kategori') || '').trim().toLowerCase();
        if (/homestay|guesthouse|guest|hostel|villa/.test(cat)) return 'inap_cozy';
        if (!isNaN(b) && b >= 3) return 'inap_high';
        if (/resort/.test(cat)) return 'inap_mid';
        if (!isNaN(b) && b >= 1) return 'inap_mid';
        return 'inap_cozy';
    }

    function drawInap(c, key) {
        const P = c.P;
        if (key === 'inap_pad') {
            // Super subordinate low ground pad used in SEMUA TITIK mode (zoom < 16)
            c.disc(0, 0, 0.2, 4.8, 2.9, P.isLight ? 'rgba(225,29,72,0.22)' : 'rgba(255,42,95,0.28)', P.red, 1.0, 12);
            c.disc(0, 0, 0.35, 2.1, 1.25, P.red, null, 0, 8);
            return;
        }
        if (key === 'inap_cozy') {
            c.box(-4.8, -3.6, 0, 9.6, 7.2, 5.2, P.wall, { shadow: true, stroke: P.edge, sw: 0.7 });
            c.gableRoof(-4.8, -3.6, 5.2, 9.6, 7.2, 4.2, 'u', P.redRoof, { overhang: 0.6 });
            c.windows(-3.2, -3.65, 1.4, 6.4, 1, 2, 2, 1.8, 'right', P.gold);
            return;
        }
        if (key === 'inap_mid') {
            c.box(-5.2, -4.0, 0, 10.4, 8.0, 11.5, P.wall, { shadow: true, stroke: P.edge, sw: 0.75 });
            c.poly([[-5.2, -4.0, 11.5], [-5.2, 4.0, 11.5], [5.2, 4.0, 11.5], [5.2, -4.0, 11.5]], P.redSoft, P.red, 0.9);
            c.box(-4.0, -4.4, 3.2, 8.0, 0.7, 0.9, P.red, { stroke: null });
            c.windows(-3.8, -4.05, 5.4, 7.6, 2, 2, 2.8, 1.5, 'right', P.gold);
            return;
        }
        // inap_high (3★–4★ Hotel)
        c.box(-5.6, -4.4, 0, 11.2, 8.8, 17.5, P.wall, { shadow: true, stroke: P.edge, sw: 0.8 });
        c.poly([[-5.6, -4.4, 17.5], [-5.6, 4.4, 17.5], [5.6, 4.4, 17.5], [5.6, -4.4, 17.5]], P.redSoft, P.red, 0.95);
        c.box(-3.8, -3.0, 17.5, 7.6, 6.0, 3.4, P.wall, { stroke: P.gold, sw: 0.75 });
        c.poly([[-3.8, -3.0, 20.9], [-3.8, 3.0, 20.9], [3.8, 3.0, 20.9], [3.8, -3.0, 20.9]], P.red, P.gold, 0.9);
        c.windows(-3.8, -4.45, 3.0, 7.6, 3, 2, 4.6, 1.9, 'right', P.gold);
    }

    // ===== FALLBACK CATEGORY DIORAMA (safety net for any unknown future GeoJSON rows) =====
    function drawFallbackWisata(c, key) {
        const P = c.P;
        if (key === 'religi') {
            c.box(-7, -7, 0, 14, 14, 10, P.greenWall, { shadow: true, sw: 0.8 });
            c.pyramidRoof(-7.5, -7.5, 10, 15, 15, 10, P.shingle, { overhang: 0.8, ribs: 2 });
            c.finial(0, 0, 20, 5, P.gold, P.cyan);
        } else if (key === 'budaya') {
            c.box(-7, -6, 0, 14, 12, 8, P.wood, { shadow: true, sw: 0.8 });
            c.pyramidRoof(-7.5, -6.5, 8, 15, 13, 8, P.shingle, { overhang: 0.8, ribs: 2 });
        } else {
            drawPark(c, { gazebo: true });
        }
    }

    // ===== PUBLIC API =====
    function getKeyOf(feature, kind, opts) {
        if (!feature) return null;
        if (kind === 'inap') {
            if (opts && opts.subordinatePad) return 'inap_pad';
            return classifyInap(feature);
        }
        const nm = normalizeKey(feature.get('nama_tempat'));
        if (REGISTRY[nm]) return nm;
        const cat = String(feature.get('kategori') || '').trim().toLowerCase();
        if (/religi|masjid|makam|gereja|pura/.test(cat)) return 'religi';
        if (/sejarah|budaya|museum|pasar|kampung/.test(cat)) return 'budaya';
        if (/alam/.test(cat)) return 'alam_generic';
        return 'wisata_generic';
    }

    function getBuildingHeight(featureOrKey, kind, opts) {
        const key = typeof featureOrKey === 'string' ? featureOrKey : getKeyOf(featureOrKey, kind, opts);
        if (!key) return 0;
        if (REGISTRY[key]) return REGISTRY[key].height;
        if (INAP_HEIGHT[key] != null) return INAP_HEIGHT[key];
        return 22;
    }

    function renderLandmark(key, env, featureOrName) {
        const off = key.startsWith('inap_') ? null : VISUAL_OFFSET[key] || null;
        const ctx = createContext(env, off);
        if (REGISTRY[key]) {
            REGISTRY[key].draw(ctx);
        } else if (key.startsWith('inap_')) {
            drawInap(ctx, key);
        } else {
            drawFallbackWisata(ctx, key);
        }
        return ctx.styles;
    }

    global.BanuaLandmarks = {
        VERSION: '1.0.0-all-80',
        REGISTRY: REGISTRY,
        VISUAL_OFFSET: VISUAL_OFFSET,
        INAP_HEIGHT: INAP_HEIGHT,
        normalizeKey: normalizeKey,
        getPalette: getPalette,
        getKeyOf: getKeyOf,
        getVisualOffset: getVisualOffset,
        getBuildingHeight: getBuildingHeight,
        renderLandmark: renderLandmark,
        hasBespoke: name => !!REGISTRY[normalizeKey(name)],
        listBespoke: () => Object.keys(REGISTRY)
    };
})(window);
