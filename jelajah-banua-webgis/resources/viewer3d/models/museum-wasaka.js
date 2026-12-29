/**
 * Jelajah Banua — Bespoke Photo-Accurate Model: Museum Wasaka
 * Reference Photo: images/Museum Wasaka.jpg
 *
 * VISUAL SPEC (from real photograph):
 * - Silhouette: Iconic traditional Banjar Bubungan Tinggi dark ironwood (ulin) stilt house
 *   standing behind a wide wooden riverside boardwalk and a prominent square stilt river
 *   gazebo jutting directly over the calm olive-brown Sungai Martapura.
 * - Palette:
 *   - Main museum body: weathered dark olive-charcoal ulin timber (#36382f) elevated on
 *     rows of dark wooden stilts (#2c2924), with heritage emerald-green porch trim &
 *     front railing (#206a50).
 *   - Steep roof (Bubungan Tinggi): dark charcoal weathered sirap shingles (#2e2f2d)
 *     sweeping down into an elongated front skirt (sindang langit), bearing crisp white
 *     text reading "MUSEUM / WAJA SAMPAI KAPUTING" right on the upper slope.
 *   - River gazebo: dark weathered wooden deck on stilts, X-braced rustic railings,
 *     2-tier dark brown sirap hipped roof with crisp white fascia ridge trim.
 *   - River: warm muddy olive-brown Sungai Martapura (#4e472b / #332e1c).
 * - Iconic Features:
 *   1. Soaring steep Bubungan Tinggi gable roof with "MUSEUM WAJA SAMPAI KAPUTING" text.
 *   2. Flanking low side wing roofs (anjung) on left & right of main hall.
 *   3. Emerald-green painted verandah railing tucked under long sweeping front eaves.
 *   4. Square stilt river gazebo in the foreground with X-braced railings & stepped hip roof.
 *   5. Red-and-white Indonesian flag on a tall slender pole between gazebo and museum.
 *   6. Weathered riverside wooden boardwalk with X-pattern railing linking the bank.
 * - Proportions & Grounding: Quay at z = 0.25; river water flush at y = -0.04; gazebo
 *   pilings plunged into river bed (y = -0.17); museum seated flush at y = 0.08.
 */

import {
    PLINTH_DECK_R,
    createWoodTexture,
    createSemiShape,
    normalizeUvForShape,
    createWaterMaterial,
    buildCoconutPalm,
    buildTropicalTree,
    setShadowFlags
} from '../materials.js?v=1';

function createRoofSignTexture(THREE) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 256);
    ctx.fillStyle = '#e5e9ee';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 58px Arial, sans-serif';
    ctx.fillText('MUSEUM', 256, 86);
    ctx.font = '800 34px Arial, sans-serif';
    ctx.fillText('WAJA SAMPAI KAPUTING', 256, 152);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeHipRoofGeo(THREE, radius, height, scaleX = 1, scaleZ = 1) {
    // Rotate 4-sided ConeGeometry on geometry BEFORE non-uniform scale
    const geo = new THREE.ConeGeometry(radius, height, 4);
    geo.rotateY(Math.PI / 4);
    if (scaleX !== 1 || scaleZ !== 1) geo.scale(scaleX, 1, scaleZ);
    return geo;
}

export function buildModel(ctx) {
    const { THREE, palette, textures } = ctx;
    const group = new THREE.Group();
    group.name = 'bespoke-museum-wasaka';

    const woodTex = createWoodTexture(THREE, '#5c5348', '#3c342d');
    const mats = {
        bank: new THREE.MeshStandardMaterial({
            color: 0x3b4d34, roughness: 0.92, metalness: 0.02, bumpMap: textures.bumpTex, bumpScale: 0.016
        }),
        boardwalk: new THREE.MeshStandardMaterial({
            map: woodTex, roughness: 0.86, metalness: 0.03
        }),
        ulinDark: new THREE.MeshStandardMaterial({
            color: 0x36382f, roughness: 0.86, metalness: 0.04, bumpMap: textures.bumpTex, bumpScale: 0.016
        }),
        ulinStilt: new THREE.MeshStandardMaterial({
            color: 0x2a2722, roughness: 0.92, metalness: 0.02
        }),
        sirapDark: new THREE.MeshStandardMaterial({
            color: 0x2e2f2d, roughness: 0.84, metalness: 0.05, bumpMap: textures.bumpTex, bumpScale: 0.022
        }),
        sirapBrown: new THREE.MeshStandardMaterial({
            color: 0x423832, roughness: 0.84, metalness: 0.05
        }),
        trimGreen: new THREE.MeshStandardMaterial({
            color: 0x216b51, roughness: 0.68, metalness: 0.08
        }),
        trimWhite: new THREE.MeshStandardMaterial({
            color: 0xdce2e8, roughness: 0.60, metalness: 0.05
        }),
        flagRed: new THREE.MeshStandardMaterial({ color: 0xb83834, roughness: 0.78, side: THREE.DoubleSide }),
        flagWhite: new THREE.MeshStandardMaterial({ color: 0xebeff2, roughness: 0.78, side: THREE.DoubleSide }),
        steel: new THREE.MeshStandardMaterial({ color: 0x9aa4ae, roughness: 0.42, metalness: 0.65 }),
        foliageA: new THREE.MeshStandardMaterial({ color: 0x315c34, roughness: 0.88 }),
        foliageB: new THREE.MeshStandardMaterial({ color: 0x224427, roughness: 0.92 }),
        palmLeaf: new THREE.MeshStandardMaterial({ color: 0x386a3a, roughness: 0.80, side: THREE.DoubleSide })
    };

    const QUAY_Z = 0.25;

    // 1. Lush riverbank back half + muddy olive-brown Sungai Martapura front half
    const backInfo = createSemiShape(THREE, PLINTH_DECK_R, QUAY_Z, false);
    const bankGeom = new THREE.ExtrudeGeometry(backInfo.shape, {
        depth: 0.24, bevelEnabled: false, curveSegments: 40
    });
    normalizeUvForShape(THREE, bankGeom, PLINTH_DECK_R);
    bankGeom.rotateX(-Math.PI / 2);
    const bankMesh = new THREE.Mesh(bankGeom, mats.bank);
    bankMesh.position.y = -0.16;
    bankMesh.receiveShadow = true;
    group.add(bankMesh);

    const riverInfo = createSemiShape(THREE, PLINTH_DECK_R, QUAY_Z, true);
    const bedGeom = new THREE.ShapeGeometry(riverInfo.shape, 36);
    bedGeom.rotateX(-Math.PI / 2);
    const bed = new THREE.Mesh(bedGeom, new THREE.MeshStandardMaterial({ color: 0x222014, roughness: 0.95 }));
    bed.position.y = -0.17;
    group.add(bed);

    const riverWaterMat = createWaterMaterial(THREE, palette, {
        deepColor: 0x332e1b,
        shallowColor: 0x5d5331,
        fresnelColor: 0x9ca47e,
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

    // 2. Weathered Wooden Riverside Boardwalk with X-braced timber railings
    const bwSpan = backInfo.halfChord * 2 - 0.16;
    const boardwalk = new THREE.Mesh(new THREE.BoxGeometry(bwSpan, 0.10, 0.68), mats.boardwalk);
    boardwalk.position.set(0, 0.18, QUAY_Z - 0.10);
    setShadowFlags(boardwalk, true, true);
    group.add(boardwalk);

    // Boardwalk pilings into shore/river edge
    for (let i = 0; i < 9; i++) {
        const px = -bwSpan * 0.46 + (i / 8) * bwSpan * 0.92;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.058, 0.62, 6), mats.ulinStilt);
        post.position.set(px, 0.14, QUAY_Z + 0.18);
        group.add(post);
    }
    const bwRailTop = new THREE.Mesh(new THREE.BoxGeometry(bwSpan - 0.30, 0.045, 0.045), mats.boardwalk);
    bwRailTop.position.set(0, 0.46, QUAY_Z + 0.18);
    group.add(bwRailTop);

    // 3. Hero Museum Wasaka Building (Bubungan Tinggi — positioned back-right matching photo!)
    const museum = new THREE.Group();
    museum.position.set(1.05, 0.08, -1.65);
    museum.rotation.y = -0.14;
    group.add(museum);

    // Dense ironwood stilts supporting elevated museum floor
    [-1.12, -0.38, 0.38, 1.12].forEach(sx => {
        [-0.95, 0, 0.95].forEach(sz => {
            const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.56, 6), mats.ulinStilt);
            stilt.position.set(sx, 0.28, sz);
            setShadowFlags(stilt, true, true);
            museum.add(stilt);
        });
    });

    // Main dark olive-charcoal elevated timber hall
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.96, 2.25), mats.ulinDark);
    body.position.set(0, 0.98, -0.05);
    setShadowFlags(body, true, true);
    museum.add(body);

    // Emerald-green painted verandah railing & carved porch trim along front
    const greenPorch = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.34, 0.08), mats.trimGreen);
    greenPorch.position.set(0, 0.72, 1.10);
    museum.add(greenPorch);

    // Soaring steep Bubungan Tinggi gable roof profile with elongated sweeping front skirt!
    const sideProfile = new THREE.Shape();
    sideProfile.moveTo(-1.18, 0.0);    // rear eave
    sideProfile.lineTo(0.0, 2.15);     // soaring tall peak
    sideProfile.lineTo(1.62, -0.34);   // elongated sweeping front overhang (sindang langit)
    sideProfile.lineTo(1.52, -0.40);
    sideProfile.lineTo(-0.04, 1.98);
    sideProfile.lineTo(-1.08, -0.06);
    sideProfile.closePath();

    const roofGeo = new THREE.ExtrudeGeometry(sideProfile, { depth: 2.12, bevelEnabled: false });
    roofGeo.translate(0, 0, -1.06);
    roofGeo.rotateY(Math.PI / 2);
    const highRoof = new THREE.Mesh(roofGeo, mats.sirapDark);
    highRoof.position.set(0, 1.46, 0.02);
    setShadowFlags(highRoof, true, true);
    museum.add(highRoof);

    // Solid dark gable wedge fill behind roof so sides look closed & authentic
    const wedgeShape = new THREE.Shape();
    wedgeShape.moveTo(-1.12, 0);
    wedgeShape.lineTo(0, 2.02);
    wedgeShape.lineTo(1.22, 0);
    wedgeShape.closePath();
    const wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, { depth: 1.96, bevelEnabled: false });
    wedgeGeo.translate(0, 0, -0.98);
    wedgeGeo.rotateY(Math.PI / 2);
    const wedge = new THREE.Mesh(wedgeGeo, mats.ulinDark);
    wedge.position.set(0, 1.44, -0.02);
    museum.add(wedge);

    // Flanking lower side wing roofs (anjung)
    [-1.42, 1.42].forEach(wx => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.12, 2.05), mats.sirapBrown);
        wing.position.set(wx, 1.38, -0.05);
        wing.rotation.z = wx < 0 ? 0.34 : -0.34;
        setShadowFlags(wing, true, true);
        museum.add(wing);
    });

    // Crisp white "MUSEUM / WAJA SAMPAI KAPUTING" plaque flush on upper steep roof slope!
    const signTex = createRoofSignTexture(THREE);
    const signMat = new THREE.MeshStandardMaterial({
        map: signTex, transparent: true, alphaTest: 0.12, roughness: 0.55
    });
    const slopeAngle = Math.atan2(1.62 - 0.0, 2.15 - (-0.34));
    const signPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.88), signMat);
    signPlane.position.set(0, 2.74, 0.62);
    signPlane.rotation.x = -slopeAngle;
    museum.add(signPlane);

    // 4. Foreground Square Stilt River Gazebo (major visual hero in photo!)
    const gazebo = new THREE.Group();
    gazebo.position.set(-0.68, 0, 1.55);
    group.add(gazebo);

    const gzW = 2.38;
    const gzD = 1.92;
    const gzDeck = new THREE.Mesh(new THREE.BoxGeometry(gzW, 0.12, gzD), mats.boardwalk);
    gzDeck.position.y = 0.34;
    setShadowFlags(gzDeck, true, true);
    gazebo.add(gzDeck);

    // Dense stilts plunged into muddy river bed
    [-1.02, -0.34, 0.34, 1.02].forEach(px => {
        [-0.80, 0.80].forEach(pz => {
            const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.68, 6), mats.ulinStilt);
            p.position.set(px, 0.06, pz);
            setShadowFlags(p, true, true);
            gazebo.add(p);
        });
    });

    // Roof support columns + rustic perimeter railings
    [-1.04, 0, 1.04].forEach(cx => {
        [-0.82, 0.82].forEach(cz => {
            const col = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.08, 0.08), mats.ulinStilt);
            col.position.set(cx, 0.90, cz);
            setShadowFlags(col, true, true);
            gazebo.add(col);
        });
    });
    [[0, 0.82, gzW - 0.16, 0.05], [0, -0.82, gzW - 0.16, 0.05], [-1.04, 0, 0.05, gzD - 0.16], [1.04, 0, 0.05, gzD - 0.16]].forEach(([rx, rz, rw, rd]) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.05, rd), mats.boardwalk);
        rail.position.set(rx, 0.66, rz);
        gazebo.add(rail);
    });

    // 2-tier dark brown sirap hipped roof with white ridge trim (rotated geometry BEFORE scale!)
    const gzRoof1Geo = makeHipRoofGeo(THREE, 1.72, 0.62, 1.18, 0.94);
    const gzRoof1 = new THREE.Mesh(gzRoof1Geo, mats.sirapBrown);
    gzRoof1.position.y = 1.62;
    setShadowFlags(gzRoof1, true, true);
    gazebo.add(gzRoof1);

    const gzRoof2Geo = makeHipRoofGeo(THREE, 0.92, 0.36, 1.24, 0.88);
    const gzRoof2 = new THREE.Mesh(gzRoof2Geo, mats.sirapDark);
    gzRoof2.position.y = 1.98;
    setShadowFlags(gzRoof2, true, true);
    gazebo.add(gzRoof2);

    const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.05, 0.06), mats.trimWhite);
    ridgeCap.position.y = 2.16;
    gazebo.add(ridgeCap);

    // 5. Tall Flagpole with Red-and-White Indonesian Flag (right behind gazebo)
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 2.35, 6), mats.steel);
    pole.position.set(-0.62, 1.25, -0.15);
    group.add(pole);
    const fRed = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.16), mats.flagRed);
    fRed.position.set(-0.34, 2.28, -0.15);
    group.add(fRed);
    const fWhite = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.16), mats.flagWhite);
    fWhite.position.set(-0.34, 2.12, -0.15);
    group.add(fWhite);

    // 6. Lush trees & slender palms framing back bank just like photo
    [
        [-2.75, 0.08, -1.65, 1.05, 13],
        [-1.35, 0.08, -2.55, 0.92, 27],
        [3.15, 0.08, -1.75, 0.98, 41]
    ].forEach(([tx, ty, tz, sc, sd]) => {
        const t = buildTropicalTree(THREE, mats.ulinStilt, mats.foliageA, mats.foliageB, sc, sd);
        t.position.set(tx, ty, tz);
        group.add(t);
    });

    const palm = buildCoconutPalm(THREE, mats.ulinStilt, mats.palmLeaf, null, 2.85, 0.32);
    palm.position.set(2.55, 0.08, -2.55);
    palm.scale.setScalar(0.84);
    group.add(palm);

    return {
        group,
        customDeck: true,
        camera: {
            target: [0, 1.05, -0.15],
            distanceScale: 1.12
        },
        update: elapsed => {
            riverWaterMat.uniforms.uTime.value = elapsed;
            const wave = Math.sin(elapsed * 2.4) * 0.08;
            fRed.rotation.y = wave;
            fWhite.rotation.y = wave;
        },
        setTheme: nextPalette => {
            riverWaterMat.uniforms.uFogColor.value.setHex(nextPalette.bg);
            riverWaterMat.uniforms.uFogDensity.value = nextPalette.fogDensity;
            riverWaterMat.uniforms.uSunColor.value.setHex(nextPalette.waterSun);
        }
    };
}
