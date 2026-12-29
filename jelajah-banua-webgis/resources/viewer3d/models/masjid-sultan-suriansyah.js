/**
 * Jelajah Banua — Bespoke Photo-Accurate Model: Masjid Bersejarah Sultan Suriansyah
 * Reference Photo: images/Masjid Bersejarah Sultan Suriansyah.jpg
 *
 * VISUAL SPEC (from real photograph):
 * - Silhouette: Iconic Banjar heritage mosque with 3-tier steeply pitched dark-brown
 *   ironwood shingle (sirap) tajug roof crowned by a tall ornate mustaka spire; a smaller
 *   forward-right 2-tier annex pavilion; flanked symmetrically by two tall slender corner
 *   pavilion towers (left & right) with sharp pyramidal sirap roofs and finials.
 * - Palette: Deep heritage emerald-green timber walls (#1d664c) & turquoise-green valance
 *   eaves (#2b9672), pale sage-cream pointed verandah arches (#b8cbb8), dark weathered
 *   sirap shingle roofs (#473a32), cool slate-grey concrete river embankment (#7c8999)
 *   with vertical dark drainage slots, green & gold ornamental spear fence, and warm
 *   amber-brown Sungai Kuin water (#6f4c24 / #4b3318).
 * - Iconic Features:
 *   1. Foreground Sungai Kuin river with a long slender passing wooden boat + moored
 *      red/blue covered river boat on the left.
 *   2. Concrete embankment wall with evenly spaced dark vertical drainage slits.
 *   3. Emerald-green posts & rails with gold vertical pickets along the quay fence.
 *   4. Arched open front verandah beneath bright turquoise-green scalloped eaves valance.
 *   5. Recessed clerestory lattice bands between the 3 stacked sirap roof tiers.
 *   6. Tall slender silver-pewter mustaka finials with lotus rings on main roof & towers.
 *   7. Tall slender pinang/betel palms framing left, center-right, and far right.
 * - Proportions & Grounding: Quay cut at z = 1.50; river water flush at y = -0.04;
 *   embankment top at y = 0.08; mosque base & courtyard seated flush at y = 0.08;
 *   all geometry contained within plinth inner radius (4.78).
 */

import {
    PLINTH_DECK_R,
    createCourtyardTileTexture,
    paintCourtyardTileCanvas,
    createSemiShape,
    normalizeUvForShape,
    createWaterMaterial,
    buildCoconutPalm,
    buildTropicalTree,
    buildJukungBoat,
    setShadowFlags
} from '../materials.js?v=1';

function makeHipRoofGeo(THREE, radius, height, scaleX = 1, scaleZ = 1) {
    // Rotate geometry BEFORE non-uniform scaling to prevent tilted/skewed pyramids
    const geo = new THREE.ConeGeometry(radius, height, 4);
    geo.rotateY(Math.PI / 4);
    if (scaleX !== 1 || scaleZ !== 1) geo.scale(scaleX, 1, scaleZ);
    return geo;
}

function buildMustakaSpire(THREE, matMetal, matDark, scale = 1.0, addSpeakers = false) {
    const g = new THREE.Group();
    const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018 * scale, 0.042 * scale, 1.05 * scale, 8),
        matMetal
    );
    stem.position.y = 0.52 * scale;
    setShadowFlags(stem, true, false);
    g.add(stem);

    // Ornate tiered lotus/flared rings echoing the photo silhouette
    [
        [0.14, 0.125, 0.055],
        [0.32, 0.095, 0.045],
        [0.50, 0.070, 0.038],
        [0.68, 0.045, 0.030]
    ].forEach(([yf, r, h]) => {
        const ring = new THREE.Mesh(
            new THREE.CylinderGeometry(r * 0.65 * scale, r * scale, h * scale, 8),
            matMetal
        );
        ring.position.y = yf * scale;
        g.add(ring);
    });

    const tip = new THREE.Mesh(
        new THREE.ConeGeometry(0.022 * scale, 0.28 * scale, 6),
        matMetal
    );
    tip.position.y = 1.16 * scale;
    g.add(tip);

    if (addSpeakers) {
        [-1, 1].forEach(dir => {
            const horn = new THREE.Mesh(
                new THREE.ConeGeometry(0.065 * scale, 0.14 * scale, 8, 1, true),
                matMetal
            );
            horn.position.set(dir * 0.11 * scale, 0.38 * scale, 0.04 * scale);
            horn.rotation.z = -dir * 1.15;
            horn.material = matDark;
            g.add(horn);
        });
    }
    return g;
}

function buildCornerTower(THREE, mats, heightScale = 1.0) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.92, 0.96), mats.wallGreen);
    base.position.y = 0.46;
    setShadowFlags(base, true, true);
    g.add(base);

    // Dark recessed arched window band on tower body
    const winBand = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.18, 1.0), mats.wallDark);
    winBand.position.y = 0.80;
    g.add(winBand);

    // Decorative green-teal eaves trim
    const eave = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.07, 1.18), mats.valanceTeal);
    eave.position.y = 0.94;
    setShadowFlags(eave, true, true);
    g.add(eave);

    // Tall sharp dark sirap pyramidal roof (rotated geometry before any scale)
    const roofH = 1.62 * heightScale;
    const roofGeo = makeHipRoofGeo(THREE, 0.96, roofH, 1, 1);
    const roof = new THREE.Mesh(roofGeo, mats.sirap);
    roof.position.y = 0.96 + roofH * 0.5;
    setShadowFlags(roof, true, true);
    g.add(roof);

    // Clean flat dark overhanging skirt trim (prevents overlapping double-cone shadow seam)
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 1.42), mats.sirapDark);
    skirt.position.y = 0.99;
    setShadowFlags(skirt, true, true);
    g.add(skirt);

    const spire = buildMustakaSpire(THREE, mats.mustaka, mats.speaker, 0.62, true);
    spire.position.y = 0.96 + roofH - 0.04;
    g.add(spire);
    return g;
}

export function buildModel(ctx) {
    const { THREE, palette, materials, textures } = ctx;

    const group = new THREE.Group();
    group.name = 'bespoke-masjid-sultan-suriansyah';

    const tileTex = createCourtyardTileTexture(THREE, '#56645b', '#47544c', 'rgba(15, 25, 20, 0.22)');
    const mats = {
        courtyard: new THREE.MeshStandardMaterial({
            map: tileTex, roughness: 0.84, metalness: 0.04, bumpMap: textures.bumpTex, bumpScale: 0.012
        }),
        embankment: new THREE.MeshStandardMaterial({
            color: 0x7c8a99, roughness: 0.84, metalness: 0.06, bumpMap: textures.bumpTex, bumpScale: 0.016
        }),
        embankmentCap: new THREE.MeshStandardMaterial({
            color: 0x9aa6b4, roughness: 0.78, metalness: 0.06
        }),
        drainSlot: new THREE.MeshStandardMaterial({
            color: 0x1b232c, roughness: 0.92, metalness: 0.05
        }),
        wallGreen: new THREE.MeshStandardMaterial({
            color: 0x1e664b, roughness: 0.74, metalness: 0.06, bumpMap: textures.bumpTex, bumpScale: 0.012
        }),
        wallDark: new THREE.MeshStandardMaterial({
            color: 0x143e30, roughness: 0.84, metalness: 0.06
        }),
        valanceTeal: new THREE.MeshStandardMaterial({
            color: 0x26926f, roughness: 0.68, metalness: 0.08
        }),
        archCream: new THREE.MeshStandardMaterial({
            color: 0xaabfa9, roughness: 0.78, metalness: 0.04
        }),
        sirap: new THREE.MeshStandardMaterial({
            color: 0x473930, roughness: 0.82, metalness: 0.06, bumpMap: textures.bumpTex, bumpScale: 0.022
        }),
        sirapDark: new THREE.MeshStandardMaterial({
            color: 0x352922, roughness: 0.86, metalness: 0.05
        }),
        fenceGreen: new THREE.MeshStandardMaterial({
            color: 0x1b6d4e, roughness: 0.52, metalness: 0.35
        }),
        fenceGold: new THREE.MeshStandardMaterial({
            color: 0xbe9a43, roughness: 0.38, metalness: 0.68
        }),
        mustaka: new THREE.MeshStandardMaterial({
            color: 0xbac4cf, roughness: 0.34, metalness: 0.76
        }),
        speaker: new THREE.MeshStandardMaterial({
            color: 0xd0d7de, roughness: 0.42, metalness: 0.35, side: THREE.DoubleSide
        }),
        woodBoat: new THREE.MeshStandardMaterial({
            color: 0x5c422f, roughness: 0.78, metalness: 0.05
        }),
        boatBlue: new THREE.MeshStandardMaterial({
            color: 0x295f86, roughness: 0.64, metalness: 0.08
        }),
        boatRed: new THREE.MeshStandardMaterial({
            color: 0x9b3e37, roughness: 0.68, metalness: 0.06
        }),
        trimDark: new THREE.MeshStandardMaterial({
            color: 0x2c2019, roughness: 0.88
        }),
        palmTrunk: new THREE.MeshStandardMaterial({
            color: 0x6b5c4d, roughness: 0.90
        }),
        palmLeaf: new THREE.MeshStandardMaterial({
            color: 0x356c3b, roughness: 0.80, side: THREE.DoubleSide
        }),
        foliageA: new THREE.MeshStandardMaterial({
            color: 0x376d39, roughness: 0.86
        }),
        foliageB: new THREE.MeshStandardMaterial({
            color: 0x27502d, roughness: 0.90
        }),
        shirtA: new THREE.MeshStandardMaterial({ color: 0x64788c, roughness: 0.85 }),
        shirtB: new THREE.MeshStandardMaterial({ color: 0x3f2d28, roughness: 0.85 })
    };

    const QUAY_Z = 1.48;

    // 1. Courtyard Deck + Concrete Embankment Wall + Amber Sungai Kuin River
    const backInfo = createSemiShape(THREE, PLINTH_DECK_R, QUAY_Z, false);
    const deckGeom = new THREE.ExtrudeGeometry(backInfo.shape, {
        depth: 0.24, bevelEnabled: false, curveSegments: 40
    });
    normalizeUvForShape(THREE, deckGeom, PLINTH_DECK_R);
    deckGeom.rotateX(-Math.PI / 2);
    const deckMesh = new THREE.Mesh(deckGeom, mats.courtyard);
    deckMesh.position.y = -0.16;
    deckMesh.receiveShadow = true;
    group.add(deckMesh);

    const wallSpan = backInfo.halfChord * 2 + 0.04;
    const embankmentWall = new THREE.Mesh(
        new THREE.BoxGeometry(wallSpan, 0.34, 0.24),
        mats.embankment
    );
    embankmentWall.position.set(0, -0.02, QUAY_Z);
    setShadowFlags(embankmentWall, true, true);
    group.add(embankmentWall);

    const wallCap = new THREE.Mesh(
        new THREE.BoxGeometry(wallSpan + 0.04, 0.06, 0.30),
        mats.embankmentCap
    );
    wallCap.position.set(0, 0.16, QUAY_Z);
    setShadowFlags(wallCap, true, true);
    group.add(wallCap);

    // Iconic vertical dark drainage slits across embankment front face
    const slitCount = 15;
    for (let i = 0; i < slitCount; i++) {
        const sx = -wallSpan * 0.44 + (i / (slitCount - 1)) * wallSpan * 0.88;
        const slit = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.04), mats.drainSlot);
        slit.position.set(sx, -0.02, QUAY_Z + 0.12);
        group.add(slit);
    }

    // River bed + warm amber-brown Sungai Kuin GLSL water
    const riverInfo = createSemiShape(THREE, PLINTH_DECK_R, QUAY_Z, true);
    const bedGeom = new THREE.ShapeGeometry(riverInfo.shape, 36);
    bedGeom.rotateX(-Math.PI / 2);
    const bed = new THREE.Mesh(
        bedGeom,
        new THREE.MeshStandardMaterial({ color: 0x2e2112, roughness: 0.94 })
    );
    bed.position.y = -0.17;
    bed.receiveShadow = true;
    group.add(bed);

    const riverWaterMat = createWaterMaterial(THREE, palette, {
        deepColor: 0x4b3316,
        shallowColor: 0x7b5626,
        fresnelColor: 0xab8c58,
        shoreZ: QUAY_Z,
        shoreStrength: 0.16,
        rippleScale: 3.4,
        opacity: 0.96
    });
    const riverGeom = new THREE.ShapeGeometry(riverInfo.shape, 36);
    riverGeom.rotateX(-Math.PI / 2);
    const river = new THREE.Mesh(riverGeom, riverWaterMat);
    river.position.y = -0.04;
    group.add(river);

    // 2. Iconic Green & Gold Ornamental Iron Fence along embankment top
    const fenceGroup = new THREE.Group();
    fenceGroup.position.set(0, 0.19, QUAY_Z - 0.02);
    group.add(fenceGroup);

    const fSpan = wallSpan - 0.42;
    const postCount = 9;
    for (let i = 0; i < postCount; i++) {
        const px = -fSpan * 0.5 + (i / (postCount - 1)) * fSpan;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.50, 0.11), mats.fenceGreen);
        post.position.set(px, 0.25, 0);
        setShadowFlags(post, true, true);
        fenceGroup.add(post);

        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 6), mats.fenceGold);
        cap.position.set(px, 0.54, 0);
        fenceGroup.add(cap);
    }
    // Horizontal green rails
    [0.10, 0.40].forEach(ry => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(fSpan, 0.045, 0.045), mats.fenceGreen);
        rail.position.set(0, ry, 0);
        setShadowFlags(rail, true, false);
        fenceGroup.add(rail);
    });
    // Vertical gold spear pickets between posts
    const picketTotal = 44;
    for (let i = 0; i < picketTotal; i++) {
        const gx = -fSpan * 0.5 + ((i + 0.5) / picketTotal) * fSpan;
        const picket = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.44, 5), mats.fenceGold);
        picket.position.set(gx, 0.26, 0);
        fenceGroup.add(picket);
    }

    // 3. Main Mosque Complex (seated flush at y = 0.08)
    const mosque = new THREE.Group();
    mosque.position.set(-0.22, 0.08, -1.10);
    group.add(mosque);

    // Low concrete plinth base beneath prayer hall
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.18, 2.75), mats.embankmentCap);
    plinth.position.y = 0.09;
    setShadowFlags(plinth, true, true);
    mosque.add(plinth);

    // Ground floor green prayer hall core
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.96, 2.30), mats.wallGreen);
    body.position.set(0, 0.66, -0.05);
    setShadowFlags(body, true, true);
    mosque.add(body);

    // Front open arched verandah (serambi)
    const serambiDepth = 0.58;
    const serambiZ = 1.15;
    [-1.22, -0.61, 0, 0.61, 1.22].forEach(px => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.78, 0.095), mats.archCream);
        pillar.position.set(px, 0.56, serambiZ + serambiDepth * 0.4);
        setShadowFlags(pillar, true, true);
        mosque.add(pillar);
    });
    // Pointed cream-sage arch panels behind front eaves
    [-0.915, -0.305, 0.305, 0.915].forEach(ax => {
        const archFill = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.22, 0.06), mats.archCream);
        archFill.position.set(ax, 0.80, serambiZ + serambiDepth * 0.36);
        mosque.add(archFill);
        const shadowRecess = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.08), mats.wallDark);
        shadowRecess.position.set(ax, 0.44, serambiZ + 0.04);
        mosque.add(shadowRecess);
    });

    // Bright turquoise-emerald corrugated valance awning along front verandah
    const valance = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.20, 0.08), mats.valanceTeal);
    valance.position.set(0, 0.86, serambiZ + serambiDepth * 0.46);
    setShadowFlags(valance, true, true);
    mosque.add(valance);

    // Side valance eaves wrapping prayer hall
    [-1.72, 1.72].forEach(sx => {
        const sideVal = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 2.72), mats.valanceTeal);
        sideVal.position.set(sx, 0.86, 0.12);
        mosque.add(sideVal);
    });

    // TIER 1: Wide low hipped sirap skirt roof
    const tier1Geo = makeHipRoofGeo(THREE, 2.58, 0.72, 1.12, 0.94);
    const tier1 = new THREE.Mesh(tier1Geo, mats.sirap);
    tier1.position.set(0, 1.32, 0.02);
    setShadowFlags(tier1, true, true);
    mosque.add(tier1);

    // Clerestory Band 1 (emerald green timber with small recessed lattice windows)
    const band1 = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.30, 1.88), mats.wallGreen);
    band1.position.set(0, 1.62, -0.02);
    setShadowFlags(band1, true, true);
    mosque.add(band1);
    for (let i = -3; i <= 3; i++) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 1.92), mats.wallDark);
        w.position.set(i * 0.28, 1.62, -0.02);
        mosque.add(w);
    }

    // TIER 2: Middle hipped sirap roof
    const tier2Geo = makeHipRoofGeo(THREE, 2.02, 0.62, 1.10, 0.92);
    const tier2 = new THREE.Mesh(tier2Geo, mats.sirapDark);
    tier2.position.set(0, 1.98, -0.02);
    setShadowFlags(tier2, true, true);
    mosque.add(tier2);

    // Clerestory Band 2 (upper emerald band directly supporting grand tajug)
    const band2 = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.28, 1.24), mats.wallGreen);
    band2.position.set(0, 2.26, -0.02);
    setShadowFlags(band2, true, true);
    mosque.add(band2);
    for (let i = -2; i <= 2; i++) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 1.28), mats.wallDark);
        w.position.set(i * 0.24, 2.26, -0.02);
        mosque.add(w);
    }

    // TIER 3: Dramatically tall, sharply peaked dark sirap tajug pyramid (rotated BEFORE scale!)
    const tier3Geo = makeHipRoofGeo(THREE, 1.56, 1.98, 1.06, 0.94);
    const tier3 = new THREE.Mesh(tier3Geo, mats.sirap);
    tier3.position.set(0, 3.30, -0.02);
    setShadowFlags(tier3, true, true);
    mosque.add(tier3);

    // Ornate tall metallic mustaka spire at apex of main tajug
    const mainSpire = buildMustakaSpire(THREE, mats.mustaka, mats.speaker, 1.0, false);
    mainSpire.position.set(0, 4.24, -0.02);
    mosque.add(mainSpire);

    // 4. Forward-Right Annex Pavilion (serambi/mihrab projection visible in photo!)
    const annex = new THREE.Group();
    annex.position.set(1.28, 0.08, -0.05);
    group.add(annex);

    const annexBody = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.88, 1.24), mats.wallGreen);
    annexBody.position.y = 0.44;
    setShadowFlags(annexBody, true, true);
    annex.add(annexBody);

    const annexVal = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.18, 1.38), mats.valanceTeal);
    annexVal.position.y = 0.86;
    setShadowFlags(annexVal, true, true);
    annex.add(annexVal);

    const annexRoofGeo = makeHipRoofGeo(THREE, 1.24, 0.64, 1.08, 0.92);
    const annexRoof = new THREE.Mesh(annexRoofGeo, mats.sirap);
    annexRoof.position.y = 1.22;
    setShadowFlags(annexRoof, true, true);
    annex.add(annexRoof);

    const annexSpire = buildMustakaSpire(THREE, mats.mustaka, mats.speaker, 0.48, true);
    annexSpire.position.y = 1.50;
    annex.add(annexSpire);

    // 5. Flanking Twin Corner Pavilion Towers (distinct left & right towers in photo!)
    const leftTower = buildCornerTower(THREE, mats, 0.96);
    leftTower.position.set(-2.62, 0.08, -0.45);
    group.add(leftTower);

    const rightTower = buildCornerTower(THREE, mats, 0.94);
    rightTower.position.set(2.85, 0.08, -0.82);
    group.add(rightTower);

    // 6. Slender Pinang Palms & Lush Trees framing mosque (zero roof clipping)
    const palmPositions = [
        [-3.48, 0.08, 0.35, 2.75, 0.24, 0.2],
        [1.38, 0.08, -2.18, 3.25, 0.18, -0.3],
        [3.78, 0.08, 0.15, 2.48, 0.28, 0.8],
        [-1.85, 0.08, -2.75, 2.65, -0.22, 1.6]
    ];
    palmPositions.forEach(([px, py, pz, h, lean, ry]) => {
        const p = buildCoconutPalm(THREE, mats.palmTrunk, mats.palmLeaf, null, h, lean);
        p.position.set(px, py, pz);
        p.rotation.y = ry;
        p.scale.setScalar(0.84);
        group.add(p);
    });

    const treePositions = [
        [-3.45, 0.08, -1.65, 0.92, 14],
        [3.48, 0.08, -1.85, 0.88, 29]
    ];
    treePositions.forEach(([tx, ty, tz, sc, seed]) => {
        const t = buildTropicalTree(THREE, mats.palmTrunk, mats.foliageA, mats.foliageB, sc, seed);
        t.position.set(tx, ty, tz);
        group.add(t);
    });

    // 7. Foreground Sungai Kuin Boats (hero passing slender boat + moored blue/red boat)
    const passingBoat = buildJukungBoat(THREE, mats.woodBoat, mats.trimDark, {
        length: 3.35,
        width: 0.44,
        depth: 0.20,
        vendor: false
    });
    passingBoat.position.set(0.35, -0.02, 2.58);
    passingBoat.rotation.y = 0.03;
    group.add(passingBoat);

    // Two small seated passengers in the passing wooden boat
    [
        { x: 0.42, mat: mats.shirtB },
        { x: 0.82, mat: mats.shirtA }
    ].forEach(p => {
        const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.24, 7), p.mat);
        torso.position.set(p.x, 0.26, 2.58);
        setShadowFlags(torso, true, false);
        group.add(torso);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.058, 7, 6), mats.palmTrunk);
        head.position.set(p.x, 0.42, 2.58);
        group.add(head);
    });

    // Moored colorful blue & red covered riverboat on the left near embankment
    const mooredBoat = buildJukungBoat(THREE, mats.boatRed, mats.boatBlue, {
        length: 1.55,
        width: 0.48,
        depth: 0.22
    });
    mooredBoat.position.set(-1.95, -0.02, 1.98);
    mooredBoat.rotation.y = 0.08;
    group.add(mooredBoat);

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.34, 0.42), mats.boatBlue);
    canopy.position.set(-1.95, 0.34, 1.98);
    canopy.rotation.y = 0.08;
    setShadowFlags(canopy, true, true);
    group.add(canopy);

    const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.46), mats.sirapDark);
    canopyRoof.position.set(-1.95, 0.52, 1.98);
    canopyRoof.rotation.y = 0.08;
    group.add(canopyRoof);

    return {
        group,
        customDeck: true,
        camera: {
            target: [0, 1.15, -0.15],
            distanceScale: 1.10
        },
        update: elapsed => {
            riverWaterMat.uniforms.uTime.value = elapsed;
            passingBoat.position.y = -0.02 + Math.sin(elapsed * 1.4) * 0.012;
            mooredBoat.position.y = -0.02 + Math.sin(elapsed * 1.1 + 1.4) * 0.010;
        },
        setTheme: nextPalette => {
            if (tileTex.userData && tileTex.userData.canvas) {
                const isLight = nextPalette.bg > 0x808080;
                paintCourtyardTileCanvas(
                    tileTex.userData.canvas,
                    isLight ? '#728277' : '#56645b',
                    isLight ? '#5f6e64' : '#47544c',
                    'rgba(15, 25, 20, 0.22)'
                );
                tileTex.needsUpdate = true;
            }
            riverWaterMat.uniforms.uFogColor.value.setHex(nextPalette.bg);
            riverWaterMat.uniforms.uFogDensity.value = nextPalette.fogDensity;
            riverWaterMat.uniforms.uSunColor.value.setHex(nextPalette.waterSun);
        }
    };
}
