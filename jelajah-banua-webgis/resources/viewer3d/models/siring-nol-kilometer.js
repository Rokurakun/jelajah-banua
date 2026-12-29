/**
 * Jelajah Banua — Bespoke Photo-Accurate Model: Siring Nol Kilometer Banjarmasin
 * Reference Photo: images/Siring Nol Kilometer Banjarmasin.jpg
 *
 * VISUAL SPEC (from real photograph):
 * - Silhouette: Iconic riverfront landmark monument along the Siring stone promenade —
 *   three bold interlocking circular arches framing large monumental white 3D lettering
 *   ("BANJARMASIN"), elevated "0.KM", and stacked "TAMAN / SIRING", anchored by flowing
 *   blue-and-green wave ribbons along the base and flanked by airy tropical shade trees.
 * - Palette:
 *   - Giant left arch ring: warm terracotta-orange (#c95f36).
 *   - Upper-right floating ring: deep emerald-green (#226444).
 *   - Lower-right arch ring: deep cobalt-navy blue (#21417a).
 *   - Inner boat silhouette motif inside left orange ring: warm ochre-yellow hull with
 *     blue trim (#d2b43b / #214e8a).
 *   - Main lettering: crisp matte monument white ("BANJARMASIN", "0.KM") + dark warm
 *     steel-brown ("TAMAN SIRING") supported by thin steel lattice scaffolding behind.
 *   - Plaza: warm light-grey tiled Siring walkway & low concrete steps in front, metal
 *     riverfront fence directly behind, and a calm strip of Sungai Martapura beyond.
 * - Iconic Features:
 *   1. Three interlocking colored monument ring arches (orange, green, navy blue).
 *   2. Stylized yellow jukung/boat motif mounted inside the upper-left orange ring.
 *   3. Crisp bold "BANJARMASIN" + "0.KM" + "TAMAN SIRING" signage plaques (CanvasTexture).
 *   4. Flowing curved cobalt-blue and emerald-green base wave ribbons.
 *   5. Siring stepped promenade + rear riverfront railing + narrow river channel.
 * - Proportions & Grounding: Promenade occupies front 70% of plinth; rear river cut at
 *   z = -1.95; monument seated flush on raised plinth slab (y = 0.14); fits inside r = 4.78.
 */

import {
    PLINTH_DECK_R,
    createCourtyardTileTexture,
    createSemiShape,
    normalizeUvForShape,
    createWaterMaterial,
    buildTropicalTree,
    setShadowFlags
} from '../materials.js?v=1';

function createTextPlaqueTexture(THREE, lines, width = 1024, height = 220, bgColor = null) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, width, height);
    if (bgColor) {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, width, height);
    }
    lines.forEach(l => {
        ctx.font = l.font;
        ctx.fillStyle = l.color;
        ctx.textAlign = l.align || 'center';
        ctx.textBaseline = 'middle';
        if (l.stroke) {
            ctx.lineWidth = l.strokeWidth || 6;
            ctx.strokeStyle = l.stroke;
            ctx.strokeText(l.text, l.x, l.y);
        }
        ctx.fillText(l.text, l.x, l.y);
    });
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

export function buildModel(ctx) {
    const { THREE, palette, textures } = ctx;
    const group = new THREE.Group();
    group.name = 'bespoke-siring-nol-kilometer';

    const tileTex = createCourtyardTileTexture(THREE, '#c3bfb5', '#aba79e', 'rgba(40,40,40,0.18)');
    const mats = {
        plaza: new THREE.MeshStandardMaterial({
            map: tileTex, roughness: 0.80, metalness: 0.04, bumpMap: textures.bumpTex, bumpScale: 0.012
        }),
        step: new THREE.MeshStandardMaterial({ color: 0x9ea2a6, roughness: 0.84 }),
        curb: new THREE.MeshStandardMaterial({ color: 0x767c82, roughness: 0.86 }),
        ringOrange: new THREE.MeshStandardMaterial({ color: 0xc95f36, roughness: 0.48, metalness: 0.16 }),
        ringGreen: new THREE.MeshStandardMaterial({ color: 0x226444, roughness: 0.50, metalness: 0.16 }),
        ringBlue: new THREE.MeshStandardMaterial({ color: 0x21417a, roughness: 0.48, metalness: 0.18 }),
        boatYellow: new THREE.MeshStandardMaterial({ color: 0xd1b33a, roughness: 0.52, metalness: 0.12 }),
        boatBlue: new THREE.MeshStandardMaterial({ color: 0x1e4c86, roughness: 0.54, metalness: 0.14 }),
        whiteLetter: new THREE.MeshStandardMaterial({ color: 0xebeff2, roughness: 0.44, metalness: 0.08 }),
        steel: new THREE.MeshStandardMaterial({ color: 0x626b73, roughness: 0.44, metalness: 0.62 }),
        trunk: new THREE.MeshStandardMaterial({ color: 0x5c4c3d, roughness: 0.90 }),
        foliageA: new THREE.MeshStandardMaterial({ color: 0x3b6e3f, roughness: 0.86 }),
        foliageB: new THREE.MeshStandardMaterial({ color: 0x2b5431, roughness: 0.90 })
    };

    const QUAY_Z = -1.75;

    // 1. Siring stepped promenade plaza (front) + narrow Sungai Martapura strip (rear)
    const frontInfo = createSemiShape(THREE, PLINTH_DECK_R, QUAY_Z, true);
    const deckGeom = new THREE.ExtrudeGeometry(frontInfo.shape, {
        depth: 0.24, bevelEnabled: false, curveSegments: 40
    });
    normalizeUvForShape(THREE, deckGeom, PLINTH_DECK_R);
    deckGeom.rotateX(-Math.PI / 2);
    const deckMesh = new THREE.Mesh(deckGeom, mats.plaza);
    deckMesh.position.y = -0.16;
    deckMesh.receiveShadow = true;
    group.add(deckMesh);

    const rearInfo = createSemiShape(THREE, PLINTH_DECK_R, QUAY_Z, false);
    const bedGeom = new THREE.ShapeGeometry(rearInfo.shape, 36);
    bedGeom.rotateX(-Math.PI / 2);
    const bed = new THREE.Mesh(bedGeom, new THREE.MeshStandardMaterial({ color: 0x1e2220, roughness: 0.94 }));
    bed.position.y = -0.17;
    group.add(bed);

    const riverWaterMat = createWaterMaterial(THREE, palette, {
        deepColor: 0x28343a,
        shallowColor: 0x576158,
        fresnelColor: 0xd9b37c,
        shoreZ: QUAY_Z,
        shoreStrength: 0.14,
        rippleScale: 3.8,
        opacity: 0.96
    });
    const riverGeom = new THREE.ShapeGeometry(rearInfo.shape, 36);
    riverGeom.rotateX(-Math.PI / 2);
    const river = new THREE.Mesh(riverGeom, riverWaterMat);
    river.position.y = -0.04;
    group.add(river);

    // Subtle front Siring plaza step curb (matching lower edge of photo)
    const frontStep = new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.10, 0.52), mats.step);
    frontStep.position.set(0, 0.05, 1.88);
    setShadowFlags(frontStep, true, true);
    group.add(frontStep);

    // Rear quay railing spanning behind the monument
    const railSpan = rearInfo.halfChord * 2 - 0.36;
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(railSpan, 0.05, 0.05), mats.curb);
    topRail.position.set(0, 0.54, QUAY_Z + 0.08);
    group.add(topRail);
    const midRail = new THREE.Mesh(new THREE.BoxGeometry(railSpan, 0.035, 0.04), mats.curb);
    midRail.position.set(0, 0.34, QUAY_Z + 0.08);
    group.add(midRail);
    for (let i = 0; i < 14; i++) {
        const px = -railSpan * 0.5 + (i / 13) * railSpan;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.50, 0.055), mats.curb);
        post.position.set(px, 0.32, QUAY_Z + 0.08);
        group.add(post);
    }

    // 2. Monumental Interlocking Arch Rings & Signage Complex
    const monument = new THREE.Group();
    monument.position.set(0, 0.08, -0.35);
    group.add(monument);

    // Raised low monument pedestal plinth bar
    const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(6.15, 0.18, 0.88), mats.curb);
    basePlinth.position.y = 0.09;
    setShadowFlags(basePlinth, true, true);
    monument.add(basePlinth);

    // Ring 1 (LEFT GIANT): Bold Terracotta-Orange Arch
    const orangeRing = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.16, 12, 36, Math.PI * 1.18), mats.ringOrange);
    orangeRing.position.set(-0.98, 1.48, -0.22);
    orangeRing.rotation.z = -0.28;
    setShadowFlags(orangeRing, true, true);
    monument.add(orangeRing);

    // Stylized Yellow Jukung/Perahu motif mounted inside upper left orange ring!
    const boatMotif = new THREE.Group();
    boatMotif.position.set(-1.12, 2.38, -0.10);
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.14, 0.12), mats.boatYellow);
    boatMotif.add(hull);
    [-0.92, 0.92].forEach((bx, idx) => {
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.36, 4), mats.boatYellow);
        tip.position.set(bx, 0.08, 0);
        tip.rotation.z = idx === 0 ? 1.1 : -1.1;
        boatMotif.add(tip);
    });
    const canopyMotif = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.12, 0.14), mats.boatBlue);
    canopyMotif.position.set(-0.18, 0.14, 0);
    boatMotif.add(canopyMotif);
    monument.add(boatMotif);

    // Ring 2 (UPPER RIGHT): Bold Emerald-Green Circle
    const greenRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.12, 10, 24), mats.ringGreen);
    greenRing.position.set(0.82, 2.75, -0.28);
    setShadowFlags(greenRing, true, true);
    monument.add(greenRing);

    // Ring 3 (LOWER RIGHT): Bold Deep Cobalt-Navy Blue Arch
    const blueRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.15, 12, 32, Math.PI * 1.15), mats.ringBlue);
    blueRing.position.set(1.52, 1.02, -0.22);
    blueRing.rotation.z = -0.22;
    setShadowFlags(blueRing, true, true);
    monument.add(blueRing);

    // Thin vertical steel support frame struts behind signage
    [-2.45, -1.55, -0.55, 0.45, 1.45, 2.45].forEach(sx => {
        const h = sx < 0.2 ? 2.15 : 1.55;
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, h, 5), mats.steel);
        strut.position.set(sx, 0.18 + h * 0.5, -0.06);
        monument.add(strut);
    });

    // Main bold white "BANJARMASIN" plaque (double-sided crisp CanvasTexture)
    const banjarTex = createTextPlaqueTexture(THREE, [
        {
            text: 'BANJARMASIN',
            font: '900 132px Arial, sans-serif',
            color: '#f1f5f9',
            stroke: 'rgba(15, 23, 42, 0.22)',
            strokeWidth: 6,
            x: 512, y: 112
        }
    ], 1024, 200);
    const banjarMat = new THREE.MeshStandardMaterial({
        map: banjarTex, transparent: true, alphaTest: 0.18, roughness: 0.42, metalness: 0.08, side: THREE.DoubleSide
    });
    const banjarMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.85, 1.14), banjarMat);
    banjarMesh.position.set(0, 0.86, 0.18);
    setShadowFlags(banjarMesh, true, true);
    monument.add(banjarMesh);

    // Upper "0.KM" bold white lettering plaque
    const zeroKmTex = createTextPlaqueTexture(THREE, [
        {
            text: '0.KM',
            font: '900 148px Arial, sans-serif',
            color: '#f1f5f9',
            stroke: 'rgba(15, 23, 42, 0.24)',
            strokeWidth: 6,
            x: 256, y: 108
        }
    ], 512, 200);
    const zeroKmMat = new THREE.MeshStandardMaterial({
        map: zeroKmTex, transparent: true, alphaTest: 0.18, roughness: 0.42, metalness: 0.08, side: THREE.DoubleSide
    });
    const zeroKmMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 0.84), zeroKmMat);
    zeroKmMesh.position.set(-0.22, 1.72, 0.16);
    setShadowFlags(zeroKmMesh, true, true);
    monument.add(zeroKmMesh);

    // Stacked "TAMAN / SIRING" plaque on the left
    const tamanTex = createTextPlaqueTexture(THREE, [
        { text: 'TAMAN', font: '900 66px Arial, sans-serif', color: '#f1f5f9', stroke: '#2c2621', strokeWidth: 7, x: 160, y: 66 },
        { text: 'SIRING', font: '900 66px Arial, sans-serif', color: '#f1f5f9', stroke: '#2c2621', strokeWidth: 7, x: 160, y: 138 }
    ], 320, 200);
    const tamanMat = new THREE.MeshStandardMaterial({
        map: tamanTex, transparent: true, alphaTest: 0.18, roughness: 0.50, metalness: 0.12, side: THREE.DoubleSide
    });
    const tamanMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.82), tamanMat);
    tamanMesh.position.set(-1.92, 1.72, 0.16);
    monument.add(tamanMesh);

    // Flowing curved blue & green base wave ribbons hugging the bottom of BANJARMASIN
    const waveCurveA = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.75, 0.40, 0.28),
        new THREE.Vector3(-1.35, 0.28, 0.30),
        new THREE.Vector3(0.05, 0.42, 0.28),
        new THREE.Vector3(1.55, 0.26, 0.30),
        new THREE.Vector3(2.85, 0.38, 0.28)
    ]);
    const waveBlue = new THREE.Mesh(new THREE.TubeGeometry(waveCurveA, 28, 0.065, 8, false), mats.ringBlue);
    setShadowFlags(waveBlue, true, true);
    monument.add(waveBlue);

    const waveCurveB = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.55, 0.26, 0.32),
        new THREE.Vector3(-0.95, 0.36, 0.33),
        new THREE.Vector3(0.55, 0.24, 0.32),
        new THREE.Vector3(2.15, 0.34, 0.33)
    ]);
    const waveGreen = new THREE.Mesh(new THREE.TubeGeometry(waveCurveB, 28, 0.055, 8, false), mats.ringGreen);
    monument.add(waveGreen);

    // 3. Framing tropical shade trees at outer plaza edges (clear sightline to rings!)
    const tL = buildTropicalTree(THREE, mats.trunk, mats.foliageA, mats.foliageB, 1.05, 7);
    tL.position.set(-3.45, 0.08, -0.82);
    group.add(tL);

    const tR = buildTropicalTree(THREE, mats.trunk, mats.foliageB, mats.foliageA, 0.96, 19);
    tR.position.set(3.48, 0.08, -0.78);
    group.add(tR);

    return {
        group,
        customDeck: true,
        camera: {
            target: [0, 1.08, -0.25],
            distanceScale: 1.08
        },
        update: elapsed => {
            riverWaterMat.uniforms.uTime.value = elapsed;
        },
        setTheme: nextPalette => {
            riverWaterMat.uniforms.uFogColor.value.setHex(nextPalette.bg);
            riverWaterMat.uniforms.uFogDensity.value = nextPalette.fogDensity;
            riverWaterMat.uniforms.uSunColor.value.setHex(nextPalette.waterSun);
        }
    };
}
