/**
 * Jelajah Banua — Bespoke Photo-Accurate Model: Menara Pandang Banjarmasin
 * Reference Photo: images/Menara Pandang Banjarmasin.jpg
 *
 * VISUAL SPEC (from real photograph):
 * - Silhouette: Iconic 4-story horizontal white-and-dark-green riverfront observation hall
 *   anchored by twin symmetrical tall square viewing towers (left & right), linked by an
 *   open rooftop viewing terrace with glass/metal balustrades.
 * - Palette:
 *   - Structure: crisp matte architectural white slabs & columns (#dde2e7), deep heritage
 *     dark-green/charcoal recessed window bays (#1e3830 / #1d262b), bold tangerine-orange
 *     vertical tower corner fins & upward-flaring dragon-wing ornaments (#d86a1c).
 *   - Tower lanterns: cool translucent cyan-slate faceted glass cubes (#7caab8) capped by
 *     dark charcoal flat hipped roofs (#3a3f46) with orange soffits and gleaming silver
 *     lattice steel spires (#c8d2dc).
 *   - Riverfront: cool light grey concrete Siring embankment with signature terracotta-red
 *     railing (#b84a36); dark amber-slate Sungai Martapura water (#3e423e / #252b2d).
 *   - Boats: colorful motorized tourist klotok boats moored along the quay (turquoise-green
 *     and yellow-red-blue painted roofs).
 * - Iconic Features:
 *   1. Twin tall striped orange-and-charcoal louvered towers framing the 4-story white hall.
 *   2. Faceted glass viewing lanterns embraced by 4 flaring orange Banjar wings per tower.
 *   3. Twin silver lattice steel spires rising cleanly above both tower caps.
 *   4. Continuous horizontal white balcony decks with dark window grids across 3 upper levels.
 *   5. Red Siring embankment fence + colorful moored tourist klotok boats.
 * - Proportions & Grounding: Quay at z = 1.62; building seated flush at y = 0.08;
 *   all boats flush on waterline (y = -0.02); fits cleanly within plinth inner radius (4.78).
 */

import {
    PLINTH_DECK_R,
    createCourtyardTileTexture,
    createSemiShape,
    normalizeUvForShape,
    createWaterMaterial,
    buildCoconutPalm,
    buildTropicalTree,
    buildJukungBoat,
    setShadowFlags
} from '../materials.js?v=1';

function buildLatticeSpire(THREE, matSteel) {
    const g = new THREE.Group();
    const h = 1.28;
    // 4 tapered corner struts forming authentic open steel lattice mast
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, h, 5), matSteel);
        strut.position.set(sx * 0.12, h * 0.5, sz * 0.12);
        strut.rotation.z = sx * 0.14;
        strut.rotation.x = -sz * 0.14;
        g.add(strut);
    });
    // Horizontal collar rings stepping smaller toward apex
    [0.18, 0.44, 0.72, 0.96].forEach((yf, idx) => {
        const r = 0.24 - idx * 0.045;
        const ring = new THREE.Mesh(new THREE.BoxGeometry(r * 2, 0.025, r * 2), matSteel);
        ring.position.y = yf;
        g.add(ring);
    });
    const needle = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.34, 6), matSteel);
    needle.position.y = h + 0.12;
    g.add(needle);
    return g;
}

function buildTower(THREE, mats) {
    const g = new THREE.Group();

    // Vertical tower core shaft (white frame + dark charcoal recessed glass)
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.02, 2.75, 1.02), mats.darkGlass);
    shaft.position.y = 1.375;
    setShadowFlags(shaft, true, true);
    g.add(shaft);

    // Bold tangerine-orange vertical corner fins/panels on front & outer faces
    [
        [-0.44, 0.44], [0.44, 0.44], [-0.44, -0.44], [0.44, -0.44]
    ].forEach(([cx, cz]) => {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.76, 0.18), mats.orange);
        fin.position.set(cx, 1.38, cz);
        setShadowFlags(fin, true, true);
        g.add(fin);
    });

    // Horizontal white louver bands creating Menara Pandang's striped tower rhythm
    for (let i = 0; i < 8; i++) {
        const y = 0.26 + i * 0.32;
        const band = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.055, 1.10), mats.white);
        band.position.y = y;
        setShadowFlags(band, true, true);
        g.add(band);
    }

    // Upper white collar cube below glass viewing lantern
    const collar = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.36, 1.12), mats.white);
    collar.position.y = 2.90;
    setShadowFlags(collar, true, true);
    g.add(collar);

    // Faceted translucent glass viewing lantern (flared upward shape)
    const lanternGeo = new THREE.CylinderGeometry(0.76, 0.48, 0.62, 8);
    lanternGeo.rotateY(Math.PI / 8);
    const lantern = new THREE.Mesh(lanternGeo, mats.lanternGlass);
    lantern.position.y = 3.38;
    setShadowFlags(lantern, true, true);
    g.add(lantern);

    // 4 Dramatic upward-flaring carved orange Banjar wings (sayap/naga) at diagonal corners
    [0, 1, 2, 3].forEach(i => {
        const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const wingGroup = new THREE.Group();
        wingGroup.position.y = 3.04;
        wingGroup.rotation.y = ang;

        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 0.18), mats.orange);
        arm.position.set(0.68, 0.36, 0);
        arm.rotation.z = -0.68;
        setShadowFlags(arm, true, true);
        wingGroup.add(arm);

        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 4), mats.orange);
        tip.position.set(1.04, 0.68, 0);
        tip.rotation.z = -1.05;
        wingGroup.add(tip);

        g.add(wingGroup);
    });

    // Dark flat hipped cap roof (rotate 4-sided ConeGeometry BEFORE scaling!)
    const capGeo = new THREE.ConeGeometry(0.96, 0.42, 4);
    capGeo.rotateY(Math.PI / 4);
    const cap = new THREE.Mesh(capGeo, mats.roofDark);
    cap.position.y = 3.90;
    setShadowFlags(cap, true, true);
    g.add(cap);

    // Orange eaves soffit under cap
    const soffit = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.06, 1.36), mats.orange);
    soffit.position.y = 3.70;
    g.add(soffit);

    // Gleaming open silver lattice steel spire
    const spire = buildLatticeSpire(THREE, mats.steel);
    spire.position.y = 4.02;
    g.add(spire);

    return g;
}

function buildKlotokBoat(THREE, hullMat, roofMat, stripeMat, trimDark, length = 2.05) {
    const g = buildJukungBoat(THREE, hullMat, trimDark, { length, width: 0.48, depth: 0.20 });
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(length * 0.62, 0.24, 0.40), stripeMat);
    cabin.position.y = 0.28;
    setShadowFlags(cabin, true, true);
    g.add(cabin);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(length * 0.66, 0.06, 0.44), roofMat);
    roof.position.y = 0.42;
    setShadowFlags(roof, true, true);
    g.add(roof);
    return g;
}

export function buildModel(ctx) {
    const { THREE, palette, textures } = ctx;
    const group = new THREE.Group();
    group.name = 'bespoke-menara-pandang-banjarmasin';

    const paverTex = createCourtyardTileTexture(THREE, '#9da6af', '#88929b', 'rgba(30,41,59,0.22)');
    const mats = {
        promenade: new THREE.MeshStandardMaterial({
            map: paverTex, roughness: 0.82, metalness: 0.04, bumpMap: textures.bumpTex, bumpScale: 0.012
        }),
        curb: new THREE.MeshStandardMaterial({ color: 0x7d858e, roughness: 0.84 }),
        white: new THREE.MeshStandardMaterial({
            color: 0xdce2e8, roughness: 0.58, metalness: 0.06, bumpMap: textures.bumpTex, bumpScale: 0.008
        }),
        greenTrim: new THREE.MeshStandardMaterial({ color: 0x225440, roughness: 0.70, metalness: 0.08 }),
        darkGlass: new THREE.MeshStandardMaterial({ color: 0x1e2c33, roughness: 0.34, metalness: 0.48 }),
        lanternGlass: new THREE.MeshStandardMaterial({
            color: 0x7eb2bf, roughness: 0.18, metalness: 0.35, transparent: true, opacity: 0.78
        }),
        orange: new THREE.MeshStandardMaterial({ color: 0xd86b1d, roughness: 0.52, metalness: 0.12 }),
        roofDark: new THREE.MeshStandardMaterial({ color: 0x3b3f47, roughness: 0.68, metalness: 0.24 }),
        steel: new THREE.MeshStandardMaterial({ color: 0xcad4de, roughness: 0.30, metalness: 0.78 }),
        fenceRed: new THREE.MeshStandardMaterial({ color: 0xb84a36, roughness: 0.62, metalness: 0.22 }),
        goldAccent: new THREE.MeshStandardMaterial({ color: 0xd4a438, roughness: 0.42, metalness: 0.52 }),
        hullBlue: new THREE.MeshStandardMaterial({ color: 0x2c6f96, roughness: 0.66 }),
        hullGreen: new THREE.MeshStandardMaterial({ color: 0x2a8878, roughness: 0.66 }),
        roofYellow: new THREE.MeshStandardMaterial({ color: 0xd6b038, roughness: 0.66 }),
        roofRed: new THREE.MeshStandardMaterial({ color: 0xb43f38, roughness: 0.68 }),
        trimDark: new THREE.MeshStandardMaterial({ color: 0x24201c, roughness: 0.88 }),
        trunk: new THREE.MeshStandardMaterial({ color: 0x695a4c, roughness: 0.88 }),
        foliageA: new THREE.MeshStandardMaterial({ color: 0x316638, roughness: 0.86 }),
        foliageB: new THREE.MeshStandardMaterial({ color: 0x224b2c, roughness: 0.90 }),
        palmLeaf: new THREE.MeshStandardMaterial({ color: 0x366d3e, roughness: 0.80, side: THREE.DoubleSide })
    };

    const QUAY_Z = 1.62;

    // 1. Siring concrete promenade + dark amber-slate Sungai Martapura river
    const backInfo = createSemiShape(THREE, PLINTH_DECK_R, QUAY_Z, false);
    const deckGeom = new THREE.ExtrudeGeometry(backInfo.shape, {
        depth: 0.24, bevelEnabled: false, curveSegments: 40
    });
    normalizeUvForShape(THREE, deckGeom, PLINTH_DECK_R);
    deckGeom.rotateX(-Math.PI / 2);
    const deckMesh = new THREE.Mesh(deckGeom, mats.promenade);
    deckMesh.position.y = -0.16;
    deckMesh.receiveShadow = true;
    group.add(deckMesh);

    const wallSpan = backInfo.halfChord * 2 + 0.04;
    const curb = new THREE.Mesh(new THREE.BoxGeometry(wallSpan, 0.28, 0.22), mats.curb);
    curb.position.set(0, -0.02, QUAY_Z);
    setShadowFlags(curb, true, true);
    group.add(curb);

    // Signature terracotta-red Siring railing along quay edge
    const railSpan = wallSpan - 0.36;
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(railSpan, 0.05, 0.05), mats.fenceRed);
    topRail.position.set(0, 0.44, QUAY_Z);
    group.add(topRail);
    const midRail = new THREE.Mesh(new THREE.BoxGeometry(railSpan, 0.035, 0.04), mats.fenceRed);
    midRail.position.set(0, 0.28, QUAY_Z);
    group.add(midRail);
    for (let i = 0; i < 12; i++) {
        const rx = -railSpan * 0.5 + (i / 11) * railSpan;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.06), mats.fenceRed);
        post.position.set(rx, 0.28, QUAY_Z);
        group.add(post);
    }

    const riverInfo = createSemiShape(THREE, PLINTH_DECK_R, QUAY_Z, true);
    const bedGeom = new THREE.ShapeGeometry(riverInfo.shape, 36);
    bedGeom.rotateX(-Math.PI / 2);
    const bed = new THREE.Mesh(bedGeom, new THREE.MeshStandardMaterial({ color: 0x181d1d, roughness: 0.94 }));
    bed.position.y = -0.17;
    bed.receiveShadow = true;
    group.add(bed);

    const riverWaterMat = createWaterMaterial(THREE, palette, {
        deepColor: 0x262d2f,
        shallowColor: 0x4b4c42,
        fresnelColor: 0xb59668,
        shoreZ: QUAY_Z,
        shoreStrength: 0.14,
        rippleScale: 3.9,
        opacity: 0.96
    });
    const riverGeom = new THREE.ShapeGeometry(riverInfo.shape, 36);
    riverGeom.rotateX(-Math.PI / 2);
    const river = new THREE.Mesh(riverGeom, riverWaterMat);
    river.position.y = -0.04;
    group.add(river);

    // 2. Hero Menara Pandang Building Complex (seated flush at y = 0.08)
    const complex = new THREE.Group();
    complex.position.set(0, 0.08, -0.58);
    group.add(complex);

    // Ground floor colonnade & main 4-story connecting hall
    const hallW = 3.25;
    const hallD = 1.62;
    const hallCore = new THREE.Mesh(new THREE.BoxGeometry(hallW, 2.02, hallD - 0.18), mats.darkGlass);
    hallCore.position.y = 1.01;
    setShadowFlags(hallCore, true, true);
    complex.add(hallCore);

    // Ground floor white colonnade pillars + emerald fascia
    const gColCount = 6;
    for (let i = 0; i < gColCount; i++) {
        const px = -hallW * 0.44 + (i / (gColCount - 1)) * hallW * 0.88;
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.62, 0.11), mats.white);
        p.position.set(px, 0.31, hallD * 0.46);
        setShadowFlags(p, true, true);
        complex.add(p);
    }

    // 3 continuous horizontal white balcony slabs + railings + vertical window mullions
    [0.64, 1.24, 1.84].forEach((sy, idx) => {
        const slab = new THREE.Mesh(new THREE.BoxGeometry(hallW + 0.18, 0.10, hallD + 0.14), mats.white);
        slab.position.y = sy;
        setShadowFlags(slab, true, true);
        complex.add(slab);

        // Thin balcony safety rail
        const bRail = new THREE.Mesh(new THREE.BoxGeometry(hallW + 0.14, 0.035, 0.04), idx === 2 ? mats.steel : mats.greenTrim);
        bRail.position.set(0, sy + 0.20, hallD * 0.54);
        complex.add(bRail);

        // White vertical mullions along front facade
        if (idx < 2) {
            for (let m = -4; m <= 4; m++) {
                const mull = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.52, 0.04), mats.white);
                mull.position.set(m * 0.34, sy + 0.30, hallD * 0.42);
                complex.add(mull);
            }
        }
    });

    // Subtle yellow roof-deck signage accent ("#AyoKeBanjarmasin")
    const signStrip = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 0.06), mats.goldAccent);
    signStrip.position.set(0, 2.08, hallD * 0.54);
    complex.add(signStrip);

    // Twin symmetrical iconic towers flanking the hall!
    const leftTower = buildTower(THREE, mats);
    leftTower.position.set(-1.92, 0, 0.0);
    leftTower.scale.setScalar(0.86);
    complex.add(leftTower);

    const rightTower = buildTower(THREE, mats);
    rightTower.position.set(1.92, 0, 0.0);
    rightTower.scale.setScalar(0.84);
    complex.add(rightTower);

    // 3. Flanking lush palms & trees along rear Siring promenade
    const p1 = buildCoconutPalm(THREE, mats.trunk, mats.palmLeaf, null, 2.35, 0.28);
    p1.position.set(3.25, 0.08, -0.35);
    p1.scale.setScalar(0.78);
    group.add(p1);

    const tL = buildTropicalTree(THREE, mats.trunk, mats.foliageA, mats.foliageB, 0.84, 17);
    tL.position.set(-3.35, 0.08, -0.45);
    group.add(tL);

    const tR = buildTropicalTree(THREE, mats.trunk, mats.foliageB, mats.foliageA, 0.78, 31);
    tR.position.set(3.45, 0.08, 0.45);
    group.add(tR);

    // 4. Colorful moored tourist klotok boats along front Sungai Martapura embankment
    const b1 = buildKlotokBoat(THREE, mats.hullBlue, mats.roofYellow, mats.roofRed, mats.trimDark, 2.08);
    b1.position.set(-1.35, -0.02, 2.38);
    b1.rotation.y = 0.04;
    group.add(b1);

    const b2 = buildKlotokBoat(THREE, mats.hullGreen, mats.hullBlue, mats.hullGreen, mats.trimDark, 1.96);
    b2.position.set(1.18, -0.02, 2.46);
    b2.rotation.y = -0.05;
    group.add(b2);

    return {
        group,
        customDeck: true,
        camera: {
            target: [0, 1.45, -0.15],
            distanceScale: 1.18
        },
        update: elapsed => {
            riverWaterMat.uniforms.uTime.value = elapsed;
            b1.position.y = -0.02 + Math.sin(elapsed * 1.2) * 0.012;
            b2.position.y = -0.02 + Math.sin(elapsed * 1.1 + 1.5) * 0.012;
        },
        setTheme: nextPalette => {
            riverWaterMat.uniforms.uFogColor.value.setHex(nextPalette.bg);
            riverWaterMat.uniforms.uFogDensity.value = nextPalette.fogDensity;
            riverWaterMat.uniforms.uSunColor.value.setHex(nextPalette.waterSun);
        }
    };
}
