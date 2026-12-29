/**
 * Jelajah Banua — Bespoke Photo-Accurate Model: Kawasan Cagar Budaya Rumah Lanting
 * Reference Photo: images/Kawasan Cagar Budaya Rumah Lanting.webp
 *
 * VISUAL SPEC (from real photograph):
 * - Silhouette: Striking modern-heritage steep A-frame floating house (Rumah Lanting)
 *   resting squarely on a wide weathered timber floating pontoon deck with horizontal
 *   perimeter wooden railings, connected to a foreground dock stub via an angled wooden
 *   gangway plank ramp.
 * - Palette:
 *   - Roof: dark slate-charcoal shingled A-frame slopes (#2f3134) with stepped rear section
 *     and crisp horizontal shingle courses.
 *   - Front gable facade: weathered natural grey-tan vertical timber planks (#7e7062),
 *     dark-framed central double glass doors, diagonal louvered flank triangles, upper
 *     diamond X-lattice loft window sheltered under a tiny flat dark awning overhang.
 *   - Floating pontoon & railings: aged driftwood-taupe timber deck (#6d6258) resting over
 *     dark buoyancy logs/drums along the waterline.
 *   - River: warm muddy golden-brown Sungai Martapura (#69502d / #3e2e18).
 * - Iconic Features:
 *   1. Twin-stepped steep A-frame dark shingled roof with tiny ridge finial needle.
 *   2. Front timber gable with double glass doors + diamond X-lattice loft window + awning.
 *   3. Wide weathered floating pontoon deck with open horizontal timber railings.
 *   4. Angled wooden gangway plank ramp connecting front-left dock stub onto pontoon.
 *   5. Subtle pale mooring post at front-left edge + moored dark klotok tucked back-left.
 * - Proportions & Grounding: Full open river inside plinth inner radius (4.78); pontoon
 *   flush on waterline (y = 0.04); dock stub on front-left pilings into bed (y = -0.17).
 */

import {
    PLINTH_DECK_R,
    createWoodTexture,
    createWaterMaterial,
    buildJukungBoat,
    setShadowFlags
} from '../materials.js?v=1';

function buildSteepAFrameSlope(THREE, baseHalfW, height, length, thickness, matSlope, matWall, zOffset = 0, ribMat = null) {
    const g = new THREE.Group();
    g.position.z = zOffset;

    // Closed inner timber prism
    const tri = new THREE.Shape();
    tri.moveTo(-baseHalfW, 0);
    tri.lineTo(0, height);
    tri.lineTo(baseHalfW, 0);
    tri.closePath();

    const coreGeo = new THREE.ExtrudeGeometry(tri, { depth: length, bevelEnabled: false });
    coreGeo.translate(0, 0, -length * 0.5);
    const core = new THREE.Mesh(coreGeo, matWall);
    setShadowFlags(core, true, true);
    g.add(core);

    // Thick dark shingled outer roof slabs flanking left & right slopes
    const slopeLen = Math.hypot(baseHalfW, height) + 0.14;
    const slopeAngle = Math.atan2(height, baseHalfW);
    [-1, 1].forEach(dir => {
        const slab = new THREE.Mesh(
            new THREE.BoxGeometry(slopeLen, thickness, length + 0.22),
            matSlope
        );
        slab.position.set(dir * baseHalfW * 0.5, height * 0.5 + 0.02, 0);
        slab.rotation.z = -dir * slopeAngle;
        setShadowFlags(slab, true, true);
        g.add(slab);

        // Subtle horizontal shingle ridge ribs for authentic tiled roof texture
        const courses = 7;
        for (let i = 1; i <= courses; i++) {
            const t = i / (courses + 1);
            const rib = new THREE.Mesh(
                new THREE.BoxGeometry(0.065, 0.045, length + 0.24),
                ribMat || matSlope
            );
            const x = dir * (baseHalfW * (1 - t));
            const y = height * t + thickness * 0.62;
            rib.position.set(x, y, 0);
            rib.rotation.z = -dir * slopeAngle;
            g.add(rib);
        }
    });

    return g;
}

export function buildModel(ctx) {
    const { THREE, palette, textures } = ctx;
    const group = new THREE.Group();
    group.name = 'bespoke-rumah-lanting';

    const plankTex = createWoodTexture(THREE, '#7c6e60', '#54493f');
    const deckTex = createWoodTexture(THREE, '#6b6056', '#463e37');
    const mats = {
        facadeWood: new THREE.MeshStandardMaterial({
            map: plankTex, roughness: 0.84, metalness: 0.03
        }),
        deckWood: new THREE.MeshStandardMaterial({
            map: deckTex, roughness: 0.88, metalness: 0.03
        }),
        railWood: new THREE.MeshStandardMaterial({
            color: 0x5c5147, roughness: 0.90, metalness: 0.02
        }),
        roofSlate: new THREE.MeshStandardMaterial({
            color: 0x2f3134, roughness: 0.78, metalness: 0.14, bumpMap: textures.bumpTex, bumpScale: 0.022
        }),
        roofRib: new THREE.MeshStandardMaterial({
            color: 0x45494e, roughness: 0.74, metalness: 0.16
        }),
        trimDark: new THREE.MeshStandardMaterial({
            color: 0x1e2022, roughness: 0.84, metalness: 0.10
        }),
        doorGlass: new THREE.MeshStandardMaterial({
            color: 0x2b363d, roughness: 0.28, metalness: 0.45
        }),
        palePost: new THREE.MeshStandardMaterial({
            color: 0xb6b2ab, roughness: 0.82
        }),
        boatDark: new THREE.MeshStandardMaterial({
            color: 0x2f3632, roughness: 0.82, metalness: 0.06
        }),
        floatLog: new THREE.MeshStandardMaterial({
            color: 0x3b332c, roughness: 0.92
        })
    };

    // 1. Full golden-brown Sungai Martapura river flush inside plinth rim
    const bed = new THREE.Mesh(
        new THREE.CircleGeometry(PLINTH_DECK_R, 48),
        new THREE.MeshStandardMaterial({ color: 0x241c10, roughness: 0.95 })
    );
    bed.rotation.x = -Math.PI / 2;
    bed.position.y = -0.17;
    bed.receiveShadow = true;
    group.add(bed);

    const riverWaterMat = createWaterMaterial(THREE, palette, {
        deepColor: 0x3f2f18,
        shallowColor: 0x705630,
        fresnelColor: 0xb59c72,
        shoreZ: 0.0,
        shoreStrength: 0.12,
        rippleScale: 3.5,
        opacity: 0.96
    });
    const river = new THREE.Mesh(new THREE.CircleGeometry(PLINTH_DECK_R, 48), riverWaterMat);
    river.rotation.x = -Math.PI / 2;
    river.position.y = -0.04;
    group.add(river);

    // 2. Floating Pontoon Assembly (gently bobs together as one real floating house!)
    const floatingGroup = new THREE.Group();
    floatingGroup.position.set(0.28, 0.02, -0.18);
    floatingGroup.rotation.y = -0.34;
    group.add(floatingGroup);

    const raftW = 4.25;
    const raftD = 4.05;
    const raft = new THREE.Mesh(new THREE.BoxGeometry(raftW, 0.18, raftD), mats.deckWood);
    raft.position.y = 0.10;
    setShadowFlags(raft, true, true);
    floatingGroup.add(raft);

    // Subtle dark buoyancy drums/logs beneath pontoon perimeter
    [-1.45, 0, 1.45].forEach(lx => {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, raftD - 0.15, 10), mats.floatLog);
        log.rotation.x = Math.PI / 2;
        log.position.set(lx, -0.04, 0);
        floatingGroup.add(log);
    });

    // Open horizontal rustic wooden perimeter railings around pontoon deck
    const rHalfW = raftW * 0.5 - 0.08;
    const rHalfD = raftD * 0.5 - 0.08;
    const railSides = [
        { x: 0, z: -rHalfD, w: raftW - 0.16, d: 0.05 }, // back
        { x: rHalfW, z: 0, w: 0.05, d: raftD - 0.16 },  // right
        { x: -rHalfW, z: -0.45, w: 0.05, d: raftD - 1.05 } // left (gap for gangway)
    ];
    railSides.forEach(s => {
        [0.44, 0.64].forEach(ry => {
            const bar = new THREE.Mesh(new THREE.BoxGeometry(s.w, 0.045, s.d), mats.railWood);
            bar.position.set(s.x, ry, s.z);
            floatingGroup.add(bar);
        });
    });
    // Corner & mid railing posts
    [
        [-rHalfW, -rHalfD], [0, -rHalfD], [rHalfW, -rHalfD],
        [rHalfW, -0.6], [rHalfW, 0.6], [rHalfW, rHalfD],
        [0.65, rHalfD], [-rHalfW, 0.0], [-rHalfW, rHalfD]
    ].forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.54, 0.06), mats.railWood);
        post.position.set(px, 0.44, pz);
        floatingGroup.add(post);
    });
    // Front railing leaving entrance gap near gangway
    [0.44, 0.64].forEach(ry => {
        const frontBarR = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.045, 0.05), mats.railWood);
        frontBarR.position.set(1.12, ry, rHalfD);
        floatingGroup.add(frontBarR);
    });

    // 3. Hero Twin-Stepped Steep A-Frame Floating House
    const houseY = 0.19;
    const frontA = buildSteepAFrameSlope(THREE, 1.44, 2.75, 2.02, 0.12, mats.roofSlate, mats.facadeWood, 0.18, mats.roofRib);
    frontA.position.y = houseY;
    floatingGroup.add(frontA);

    // Slightly lower stepped rear A-frame section (authentic silhouette from photo!)
    const rearA = buildSteepAFrameSlope(THREE, 1.24, 2.28, 1.05, 0.11, mats.roofSlate, mats.facadeWood, -1.24, mats.roofRib);
    rearA.position.y = houseY;
    floatingGroup.add(rearA);

    // Slender ridge finial needle at very peak of front A-frame
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.028, 0.42, 6), mats.railWood);
    finial.position.set(0, houseY + 2.94, 1.15);
    floatingGroup.add(finial);

    // Front gable facade iconic details (z = 1.19)
    const fZ = 1.21;
    // Small 2-step timber threshold
    const threshold = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 0.28), mats.railWood);
    threshold.position.set(0, houseY + 0.06, fZ + 0.12);
    floatingGroup.add(threshold);

    // Central tall double wooden glass doors
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.14, 0.06), mats.railWood);
    doorFrame.position.set(0, houseY + 0.58, fZ);
    floatingGroup.add(doorFrame);
    [-0.17, 0.17].forEach(dx => {
        const pane = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.98, 0.07), mats.doorGlass);
        pane.position.set(dx, houseY + 0.58, fZ + 0.01);
        floatingGroup.add(pane);
    });

    // Upper loft window with diamond X-lattice wood grille
    const loftBack = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.58, 0.06), mats.trimDark);
    loftBack.position.set(0, houseY + 1.62, fZ);
    floatingGroup.add(loftBack);
    [-0.22, 0, 0.22].forEach(lx => {
        const x1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.58, 0.08), mats.railWood);
        x1.position.set(lx, houseY + 1.62, fZ + 0.01);
        x1.rotation.z = 0.42;
        floatingGroup.add(x1);
        const x2 = x1.clone();
        x2.rotation.z = -0.42;
        floatingGroup.add(x2);
    });

    // Projecting flat dark awning overhang sheltering loft window
    const awning = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.06, 0.36), mats.roofSlate);
    awning.position.set(0, houseY + 1.94, fZ + 0.14);
    awning.rotation.x = 0.22;
    setShadowFlags(awning, true, true);
    floatingGroup.add(awning);

    // Tall pale vertical mooring pole at front-left pontoon corner (distinct in photo!)
    const moorPole = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 1.85, 7), mats.palePost);
    moorPole.position.set(-1.58, 0.72, 1.62);
    setShadowFlags(moorPole, true, true);
    floatingGroup.add(moorPole);

    // 4. Angled Wooden Gangway Ramp connecting foreground dock stub cleanly onto pontoon deck edge
    const dockX = -3.05;
    const dockZ = 2.05;
    const dockStub = new THREE.Group();
    dockStub.position.set(dockX, 0, dockZ);
    dockStub.rotation.y = 0.22;
    group.add(dockStub);

    const stubDeck = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.10, 0.92), mats.deckWood);
    stubDeck.position.y = 0.16;
    setShadowFlags(stubDeck, true, true);
    dockStub.add(stubDeck);
    [[-0.52, -0.32], [0.52, -0.32], [-0.52, 0.32], [0.52, 0.32]].forEach(([px, pz]) => {
        const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.42, 6), mats.floatLog);
        stilt.position.set(px, -0.02, pz);
        dockStub.add(stilt);
    });

    // Exact endpoint math: stub right-edge -> pontoon entrance opening on front-left edge
    const startPt = new THREE.Vector3(dockX + 0.56, 0.16, dockZ - 0.12);
    const localDoor = new THREE.Vector3(-1.35, 0.16, 1.98);
    localDoor.applyAxisAngle(new THREE.Vector3(0, 1, 0), floatingGroup.rotation.y);
    const endPt = localDoor.add(floatingGroup.position);
    const midPt = startPt.clone().add(endPt).multiplyScalar(0.5);
    const dx = endPt.x - startPt.x;
    const dz = endPt.z - startPt.z;
    const rampLen = Math.hypot(dx, dz) + 0.22;

    const ramp = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.08, rampLen), mats.deckWood);
    ramp.position.set(midPt.x, 0.15, midPt.z);
    ramp.rotation.y = Math.atan2(dx, dz);
    setShadowFlags(ramp, true, true);
    group.add(ramp);

    // 5. Moored dark wooden boat tucked behind the left edge of the pontoon (photo left)
    const sideBoat = buildJukungBoat(THREE, mats.boatDark, mats.trimDark, {
        length: 2.38, width: 0.62, depth: 0.26
    });
    sideBoat.position.set(-2.65, -0.02, -1.25);
    sideBoat.rotation.y = 0.25;
    group.add(sideBoat);

    return {
        group,
        customDeck: true,
        camera: {
            target: [0, 0.95, -0.10],
            distanceScale: 1.08
        },
        update: elapsed => {
            riverWaterMat.uniforms.uTime.value = elapsed;
            floatingGroup.position.y = 0.02 + Math.sin(elapsed * 0.92) * 0.014;
            floatingGroup.rotation.z = Math.sin(elapsed * 0.72) * 0.008;
            sideBoat.position.y = -0.02 + Math.sin(elapsed * 1.1 + 1.8) * 0.012;
        },
        setTheme: nextPalette => {
            riverWaterMat.uniforms.uFogColor.value.setHex(nextPalette.bg);
            riverWaterMat.uniforms.uFogDensity.value = nextPalette.fogDensity;
            riverWaterMat.uniforms.uSunColor.value.setHex(nextPalette.waterSun);
        }
    };
}
