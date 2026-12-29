/**
 * Jelajah Banua — Bespoke Photo-Accurate Model: Pasar Terapung Siring Sungai Martapura
 * Reference Photo: images/Pasar Terapung Siring Sungai Martapura.jpg
 *
 * VISUAL SPEC (from real photograph):
 * - Silhouette: Modern Banjarmasin Siring waterfront tourism pier — a grey stone
 *   promenade connected by a dark steel-railed gangway bridge to an interlocking
 *   peach/orange modular floating cube pontoon dock on the left, paired with the iconic
 *   Banjar gable-roofed floating/stilt pavilion on the right.
 * - Palette:
 *   - River: warm golden-olive-brown Sungai Martapura (#634f30 / #3f321e).
 *   - Signature columns: terracotta-orange upper shaft (#ba6445) + deep emerald-green
 *     lower band (#216a4b) with subtle bronze/gold ring collars.
 *   - Pavilion roof: dark espresso-brown sirap gable roof (#3c2b24) with stepped lower
 *     eave skirt, crisp white carved Banjar fascia trim (lisplang), upturned gable horn
 *     finials (layang-layang), and steel rooftop signage frame reading "PASAR TERAPUNG".
 *   - Floating pontoon dock: interlocking muted peach-sand (#c8a894) & muted terracotta
 *     (#b47a5e) modular cubes sitting flush on the river.
 *   - Promenade & gangway: cool light grey stone pavers (#959fa9) with dark charcoal
 *     tubular steel railings (#242b33).
 * - Iconic Features:
 *   1. Twin tall orange-green ceremonial portal columns on the left pontoon connected by
 *      a dark metal truss frame at the top.
 *   2. Modular floating cube dock brimming with produce baskets & moored wooden jukung boats.
 *   3. Dark steel-railed gangway bridge linking Siring promenade to the floating dock.
 *   4. Large Banjar gable pavilion with white lisplang trim & orange-green columns.
 *   5. Crisp CanvasTexture rooftop sign bar mounted on the pavilion ridge.
 *   6. Colorful market umbrellas along the far-right rear bank.
 * - Proportions & Grounding: Promenade slab at rear-right edge (z <= -1.25); river flush
 *   at y = -0.04; floating cube dock at y = 0.04; all objects inside plinth radius (4.78).
 */

import {
    PLINTH_DECK_R,
    createCourtyardTileTexture,
    createSemiShape,
    normalizeUvForShape,
    createWaterMaterial,
    buildJukungBoat,
    setShadowFlags
} from '../materials.js?v=1';

function createSignTexture(THREE, text) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle dark backing bar for high legibility against both Dark and Light stage themes
    ctx.fillStyle = 'rgba(20, 28, 38, 0.86)';
    ctx.fillRect(10, 12, 492, 72);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 12, 492, 72);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 40px "Arial Narrow", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function buildOrangeGreenColumn(THREE, height, radius, orangeMat, greenMat, goldMat) {
    const g = new THREE.Group();
    const lowerH = height * 0.48;
    const upperH = height * 0.52;

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.04, lowerH, 12), greenMat);
    lower.position.y = lowerH * 0.5;
    setShadowFlags(lower, true, true);
    g.add(lower);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.12, radius * 1.12, 0.06, 12), goldMat);
    collar.position.y = lowerH;
    g.add(collar);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.96, radius, upperH, 12), orangeMat);
    upper.position.y = lowerH + upperH * 0.5;
    setShadowFlags(upper, true, true);
    g.add(upper);

    return g;
}

function buildUmbrella(THREE, poleMat, canopyColor, yBase = 0) {
    const g = new THREE.Group();
    g.position.y = yBase;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.85, 6), poleMat);
    pole.position.y = 0.425;
    g.add(pole);
    const canopyMat = new THREE.MeshStandardMaterial({
        color: canopyColor, roughness: 0.78, metalness: 0.02, side: THREE.DoubleSide
    });
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.22, 8), canopyMat);
    canopy.position.y = 0.86;
    setShadowFlags(canopy, true, true);
    g.add(canopy);
    return g;
}

export function buildModel(ctx) {
    const { THREE, palette, textures } = ctx;

    const group = new THREE.Group();
    group.name = 'bespoke-pasar-terapung-siring';

    const paverTex = createCourtyardTileTexture(THREE, '#9ba3ab', '#869099', 'rgba(30,41,59,0.24)');
    const mats = {
        promenade: new THREE.MeshStandardMaterial({
            map: paverTex, roughness: 0.80, metalness: 0.04, bumpMap: textures.bumpTex, bumpScale: 0.012
        }),
        curb: new THREE.MeshStandardMaterial({ color: 0x6f7882, roughness: 0.84, metalness: 0.06 }),
        steelDark: new THREE.MeshStandardMaterial({ color: 0x242c34, roughness: 0.42, metalness: 0.72 }),
        orangeCol: new THREE.MeshStandardMaterial({ color: 0xba6546, roughness: 0.68, metalness: 0.08 }),
        greenCol: new THREE.MeshStandardMaterial({ color: 0x216b4c, roughness: 0.68, metalness: 0.08 }),
        goldRing: new THREE.MeshStandardMaterial({ color: 0xb78e42, roughness: 0.40, metalness: 0.62 }),
        cubePeach: new THREE.MeshStandardMaterial({ color: 0xc8a793, roughness: 0.76, metalness: 0.04 }),
        cubeTerra: new THREE.MeshStandardMaterial({ color: 0xb07558, roughness: 0.78, metalness: 0.04 }),
        sirapRoof: new THREE.MeshStandardMaterial({
            color: 0x3f2d25, roughness: 0.82, metalness: 0.06, bumpMap: textures.bumpTex, bumpScale: 0.022
        }),
        lisplang: new THREE.MeshStandardMaterial({ color: 0xdce3e8, roughness: 0.62, metalness: 0.06 }),
        woodDeck: new THREE.MeshStandardMaterial({ color: 0x7a6553, roughness: 0.82, metalness: 0.04 }),
        hullDark: new THREE.MeshStandardMaterial({ color: 0x4f3b2c, roughness: 0.80, metalness: 0.05 }),
        hullTeal: new THREE.MeshStandardMaterial({ color: 0x3c5f68, roughness: 0.78, metalness: 0.06 }),
        trimDark: new THREE.MeshStandardMaterial({ color: 0x2d2118, roughness: 0.88 }),
        basketMat: new THREE.MeshStandardMaterial({ color: 0x9b8058, roughness: 0.88 }),
        produceGreen: new THREE.MeshStandardMaterial({ color: 0x4a7a42, roughness: 0.82 }),
        produceOrange: new THREE.MeshStandardMaterial({ color: 0xbe7a3c, roughness: 0.76 }),
        produceYellow: new THREE.MeshStandardMaterial({ color: 0xc2a148, roughness: 0.78 }),
        tangguiMat: new THREE.MeshStandardMaterial({ color: 0xb79663, roughness: 0.88 }),
        skinMat: new THREE.MeshStandardMaterial({ color: 0x8e664b, roughness: 0.78 }),
        shirtMat: new THREE.MeshStandardMaterial({ color: 0x9e4b56, roughness: 0.82 })
    };

    const QUAY_Z = -1.65;

    // 1. Golden-olive-brown Sungai Martapura river + rear grey stone Siring promenade
    const backInfo = createSemiShape(THREE, PLINTH_DECK_R, QUAY_Z, false);
    const deckGeom = new THREE.ExtrudeGeometry(backInfo.shape, {
        depth: 0.34, bevelEnabled: false, curveSegments: 40
    });
    normalizeUvForShape(THREE, deckGeom, PLINTH_DECK_R);
    deckGeom.rotateX(-Math.PI / 2);
    const deckMesh = new THREE.Mesh(deckGeom, mats.promenade);
    deckMesh.position.y = -0.16;
    deckMesh.receiveShadow = true;
    group.add(deckMesh);

    const quayCurb = new THREE.Mesh(
        new THREE.BoxGeometry(backInfo.halfChord * 2 + 0.04, 0.28, 0.20),
        mats.curb
    );
    quayCurb.position.set(0, 0.04, QUAY_Z);
    setShadowFlags(quayCurb, true, true);
    group.add(quayCurb);

    const riverInfo = createSemiShape(THREE, PLINTH_DECK_R, QUAY_Z, true);
    const bedGeom = new THREE.ShapeGeometry(riverInfo.shape, 36);
    bedGeom.rotateX(-Math.PI / 2);
    const bed = new THREE.Mesh(
        bedGeom,
        new THREE.MeshStandardMaterial({ color: 0x261d10, roughness: 0.94 })
    );
    bed.position.y = -0.17;
    bed.receiveShadow = true;
    group.add(bed);

    const riverWaterMat = createWaterMaterial(THREE, palette, {
        deepColor: 0x3d311c,
        shallowColor: 0x6c5834,
        fresnelColor: 0xa69369,
        shoreZ: QUAY_Z,
        shoreStrength: 0.16,
        rippleScale: 3.6,
        opacity: 0.96
    });
    const riverGeom = new THREE.ShapeGeometry(riverInfo.shape, 36);
    riverGeom.rotateX(-Math.PI / 2);
    const river = new THREE.Mesh(riverGeom, riverWaterMat);
    river.position.y = -0.04;
    group.add(river);

    // 2. Left Floating Modular Cube Pontoon Dock (signature peach/terracotta interlocking grid!)
    const dockGroup = new THREE.Group();
    dockGroup.position.set(-1.55, 0.02, 0.45);
    group.add(dockGroup);

    const cols = 6;
    const rows = 4;
    const cubeSize = 0.44;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const isEdgeAccent = (r === rows - 1 && (c === 1 || c === 4)) || (c === 0 && r === 1);
            const cube = new THREE.Mesh(
                new THREE.BoxGeometry(cubeSize - 0.025, 0.18, cubeSize - 0.025),
                isEdgeAccent ? mats.cubeTerra : mats.cubePeach
            );
            cube.position.set(
                (c - (cols - 1) * 0.5) * cubeSize,
                0.04,
                (r - (rows - 1) * 0.5) * cubeSize
            );
            setShadowFlags(cube, true, true);
            dockGroup.add(cube);
        }
    }

    // Small fruit/vegetable baskets sitting right on the floating cube pontoon
    [
        [-0.78, 0.18, 0.35, mats.produceGreen],
        [-0.36, 0.18, 0.48, mats.produceOrange],
        [0.42, 0.18, 0.42, mats.produceYellow]
    ].forEach(([bx, by, bz, pMat]) => {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.10, 8), mats.basketMat);
        b.position.set(bx, by, bz);
        setShadowFlags(b, true, true);
        dockGroup.add(b);
        const f = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), pMat);
        f.scale.set(1, 0.55, 1);
        f.position.set(bx, by + 0.06, bz);
        dockGroup.add(f);
    });

    // Twin iconic orange-green ceremonial portal columns on floating dock
    const pLeft = buildOrangeGreenColumn(THREE, 2.02, 0.13, mats.orangeCol, mats.greenCol, mats.goldRing);
    pLeft.position.set(-0.55, 0.12, -0.32);
    dockGroup.add(pLeft);

    const pRight = buildOrangeGreenColumn(THREE, 2.02, 0.13, mats.orangeCol, mats.greenCol, mats.goldRing);
    pRight.position.set(0.15, 0.12, -0.32);
    dockGroup.add(pRight);

    // Dark steel crossbar truss connecting twin portal columns near top
    const trussBarA = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.07, 0.07), mats.steelDark);
    trussBarA.position.set(-0.20, 1.98, -0.32);
    dockGroup.add(trussBarA);
    const trussBarB = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.06), mats.steelDark);
    trussBarB.position.set(-0.20, 1.72, -0.32);
    dockGroup.add(trussBarB);
    const diag = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.78, 0.05), mats.steelDark);
    diag.position.set(-0.20, 1.85, -0.32);
    diag.rotation.z = 1.24;
    dockGroup.add(diag);

    // 3. Dark Steel-Railed Gangway Bridge connecting Promenade to Pontoon Dock
    const gangway = new THREE.Group();
    gangway.position.set(-0.52, 0.14, -0.92);
    gangway.rotation.y = 0.24;
    group.add(gangway);

    const rampDeck = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.09, 1.68), mats.curb);
    rampDeck.rotation.x = 0.05;
    setShadowFlags(rampDeck, true, true);
    gangway.add(rampDeck);

    [-0.42, 0.42].forEach(rx => {
        [0.24, 0.48].forEach(ry => {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.04, 1.68), mats.steelDark);
            rail.position.set(rx, ry, 0);
            rail.rotation.x = 0.05;
            gangway.add(rail);
        });
        [-0.76, 0, 0.76].forEach(rz => {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.50, 0.05), mats.steelDark);
            post.position.set(rx, 0.25, rz);
            gangway.add(post);
        });
    });

    // 4. Right Hero Banjar Pavilion ("PASAR TERAPUNG BANJARMASIN")
    const pavilion = new THREE.Group();
    pavilion.position.set(1.62, 0, -0.22);
    pavilion.rotation.y = -0.10;
    group.add(pavilion);

    // Low wooden stilt deck above river water
    const pavDeck = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.14, 2.25), mats.woodDeck);
    pavDeck.position.y = 0.26;
    setShadowFlags(pavDeck, true, true);
    pavilion.add(pavDeck);

    // Stilt support pilings into water bed
    [-1.42, 0, 1.42].forEach(sx => {
        [-0.92, 0.92].forEach(sz => {
            const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.44, 7), mats.trimDark);
            stilt.position.set(sx, 0.04, sz);
            pavilion.add(stilt);
        });
    });

    // 6 signature tall terracotta-orange & emerald-green columns supporting the pavilion roof
    [-1.32, 0, 1.32].forEach(cx => {
        [-0.86, 0.86].forEach(cz => {
            const col = buildOrangeGreenColumn(THREE, 1.56, 0.10, mats.orangeCol, mats.greenCol, mats.goldRing);
            col.position.set(cx, 0.32, cz);
            pavilion.add(col);
        });
    });

    // Dark steel safety railing between pavilion columns along front
    const pavRail = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.05, 0.05), mats.steelDark);
    pavRail.position.set(0, 0.72, 0.86);
    pavilion.add(pavRail);
    const pavRailLow = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.04, 0.04), mats.steelDark);
    pavRailLow.position.set(0, 0.50, 0.86);
    pavilion.add(pavRailLow);

    // Stepped Banjar dark espresso sirap gable roof
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-1.38, 0);
    gableShape.lineTo(0, 1.15);
    gableShape.lineTo(1.38, 0);
    gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 3.68, bevelEnabled: false });
    gableGeo.translate(0, 0, -1.84);
    gableGeo.rotateY(Math.PI / 2);
    const mainRoof = new THREE.Mesh(gableGeo, mats.sirapRoof);
    mainRoof.position.y = 1.88;
    setShadowFlags(mainRoof, true, true);
    pavilion.add(mainRoof);

    // Stepped lower skirt eaves projecting subtly outward
    const skirtGeo = new THREE.BoxGeometry(3.86, 0.12, 2.98);
    const skirt = new THREE.Mesh(skirtGeo, mats.sirapRoof);
    skirt.position.y = 1.82;
    setShadowFlags(skirt, true, true);
    pavilion.add(skirt);

    // Crisp white carved Banjar lisplang fascia boards on both gable peaks
    [-1.84, 1.84].forEach(gx => {
        [-1, 1].forEach(dir => {
            const slope = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 1.84), mats.lisplang);
            slope.position.set(gx, 2.45, dir * 0.70);
            slope.rotation.x = dir * 0.70;
            pavilion.add(slope);
        });
        // Upturned gable horn finials (layang-layang)
        [-0.14, 0.14].forEach(hz => {
            const horn = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.34, 4), mats.lisplang);
            horn.position.set(gx, 3.16, hz);
            horn.rotation.x = hz < 0 ? -0.45 : 0.45;
            pavilion.add(horn);
        });
    });

    // Signature rooftop signage plaque mounted along pavilion ridge
    const signTex = createSignTexture(THREE, 'PASAR TERAPUNG');
    const signMat = new THREE.MeshStandardMaterial({
        map: signTex, roughness: 0.48, metalness: 0.25, side: THREE.DoubleSide
    });
    const signBoard = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 0.44), signMat);
    signBoard.position.set(0, 3.30, 0.04);
    pavilion.add(signBoard);
    const signBack = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.46, 0.04), mats.steelDark);
    signBack.position.set(0, 3.30, 0.0);
    pavilion.add(signBack);

    // 5. Colorful market umbrellas along the open far-right bank (clearly visible in 3/4 & top-down)
    group.add(buildUmbrella(THREE, mats.steelDark, 0xd4a438, 0.22).translateX(1.75).translateZ(-2.65));
    group.add(buildUmbrella(THREE, mats.steelDark, 0x2f7d9e, 0.22).translateX(3.38).translateZ(-1.95));
    group.add(buildUmbrella(THREE, mats.steelDark, 0xb84644, 0.22).translateX(2.68).translateZ(-2.45));

    // 6. Slender dark wooden jukung boats moored cleanly beside floating pontoon & front water
    const floatingBoats = [];
    const b1 = buildJukungBoat(THREE, mats.hullDark, mats.trimDark, {
        length: 2.28, width: 0.48, depth: 0.21,
        vendor: true, shirtMat: mats.shirtMat, hatMat: mats.tangguiMat,
        skinMat: mats.skinMat, basketMat: mats.basketMat,
        produce: [{ mat: mats.produceOrange }, { mat: mats.produceGreen }]
    });
    b1.position.set(-1.35, -0.02, 2.22);
    b1.rotation.y = 0.22;
    group.add(b1);
    floatingBoats.push({ mesh: b1, baseY: -0.02, phase: 0.2 });

    const b2 = buildJukungBoat(THREE, mats.hullTeal, mats.trimDark, {
        length: 2.02, width: 0.46, depth: 0.20,
        vendor: true, shirtMat: mats.greenCol, hatMat: mats.tangguiMat,
        skinMat: mats.skinMat, basketMat: mats.basketMat,
        produce: [{ mat: mats.produceYellow }, { mat: mats.produceGreen }]
    });
    b2.position.set(1.22, -0.02, 2.42);
    b2.rotation.y = -0.26;
    group.add(b2);
    floatingBoats.push({ mesh: b2, baseY: -0.02, phase: 2.1 });

    const b3 = buildJukungBoat(THREE, mats.hullDark, mats.trimDark, {
        length: 1.88, width: 0.44, depth: 0.19,
        produce: [{ mat: mats.produceGreen }]
    });
    b3.position.set(-3.36, -0.02, 0.85);
    b3.rotation.y = 1.28;
    group.add(b3);
    floatingBoats.push({ mesh: b3, baseY: -0.02, phase: 3.8 });

    return {
        group,
        customDeck: true,
        camera: {
            target: [0, 0.85, -0.15],
            distanceScale: 1.12
        },
        update: elapsed => {
            riverWaterMat.uniforms.uTime.value = elapsed;
            dockGroup.position.y = 0.02 + Math.sin(elapsed * 0.95) * 0.012;
            floatingBoats.forEach(b => {
                b.mesh.position.y = b.baseY + Math.sin(elapsed * 1.15 + b.phase) * 0.015;
                b.mesh.rotation.z = Math.sin(elapsed * 0.85 + b.phase) * 0.011;
            });
        },
        setTheme: nextPalette => {
            riverWaterMat.uniforms.uFogColor.value.setHex(nextPalette.bg);
            riverWaterMat.uniforms.uFogDensity.value = nextPalette.fogDensity;
            riverWaterMat.uniforms.uSunColor.value.setHex(nextPalette.waterSun);
        }
    };
}
