/**
 * Jelajah Banua — Bespoke Hero Model: Patung Bekantan Siring
 * 100% faithful extraction from the approved prototype — do NOT alter silhouette,
 * proportions, materials, lighting targets, or framing.
 */

function buildBekantanStatue(THREE, bumpTex, setShadowFlags, makeTube) {
    const statue = new THREE.Group();
    statue.name = 'patung-bekantan';

    // Cohesive cast-bronze & warm terracotta-copper monument palette (no cartoon plastic colors)
    const matFurOrange = new THREE.MeshStandardMaterial({
        color: 0x8f593b,
        roughness: 0.48,
        metalness: 0.36,
        bumpMap: bumpTex,
        bumpScale: 0.020
    });
    const matFurCream = new THREE.MeshStandardMaterial({
        color: 0xa88d6f,
        roughness: 0.51,
        metalness: 0.30,
        bumpMap: bumpTex,
        bumpScale: 0.018
    });
    const matFurSlate = new THREE.MeshStandardMaterial({
        color: 0x4b5359,
        roughness: 0.46,
        metalness: 0.42,
        bumpMap: bumpTex,
        bumpScale: 0.020
    });
    const matCrownDark = new THREE.MeshStandardMaterial({
        color: 0x3d2f27,
        roughness: 0.52,
        metalness: 0.33,
        bumpMap: bumpTex,
        bumpScale: 0.018
    });
    const matNose = new THREE.MeshStandardMaterial({
        color: 0x9c6044,
        roughness: 0.46,
        metalness: 0.35,
        bumpMap: bumpTex,
        bumpScale: 0.014
    });
    const matLip = new THREE.MeshStandardMaterial({
        color: 0x824f3c,
        roughness: 0.50,
        metalness: 0.28
    });
    const matMouthDark = new THREE.MeshStandardMaterial({
        color: 0x1e1715,
        roughness: 0.72,
        metalness: 0.24
    });
    const matEyeSocket = new THREE.MeshStandardMaterial({
        color: 0x3f3028,
        roughness: 0.56,
        metalness: 0.30,
        bumpMap: bumpTex,
        bumpScale: 0.012
    });
    const matFruit = new THREE.MeshStandardMaterial({
        color: 0xab7840,
        roughness: 0.46,
        metalness: 0.40,
        bumpMap: bumpTex,
        bumpScale: 0.012
    });
    const matLeaf = new THREE.MeshStandardMaterial({
        color: 0x41604e,
        roughness: 0.52,
        metalness: 0.28,
        side: THREE.DoubleSide
    });
    const matRock = new THREE.MeshStandardMaterial({
        color: 0x454e59,
        roughness: 0.80,
        metalness: 0.14,
        bumpMap: bumpTex,
        bumpScale: 0.026
    });

    // Sculpted boulder mound supporting seated pose (local y=0 rests flush on pedestal cap)
    const rockDefs = [
        [0, 0.08, -0.05, 0.82, 0.22, 0.72, 0.2],
        [-0.42, 0.06, 0.26, 0.48, 0.18, 0.46, 0.9],
        [0.42, 0.06, 0.28, 0.46, 0.17, 0.46, 1.5],
        [0.05, 0.07, -0.45, 0.56, 0.19, 0.44, 2.3]
    ];
    rockDefs.forEach(([x, y, z, sx, sy, sz, ry]) => {
        const g = new THREE.DodecahedronGeometry(1, 1);
        g.scale(sx, sy, sz);
        const m = new THREE.Mesh(g, matRock);
        m.position.set(x, y, z);
        m.rotation.y = ry;
        setShadowFlags(m, true, true);
        statue.add(m);
    });

    // Lower pelvis / rump seated on rock
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 12), matFurSlate);
    pelvis.scale.set(1.06, 0.72, 0.92);
    pelvis.position.set(0, 0.44, -0.18);
    setShadowFlags(pelvis, true, true);
    statue.add(pelvis);

    // Main barrel torso slightly leaning forward with fuller monumental stance
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.47, 0.74, 10, 18), matFurOrange);
    torso.scale.set(1.10, 1.0, 0.86);
    torso.position.set(0, 1.05, -0.05);
    torso.rotation.x = 0.13;
    setShadowFlags(torso, true, true);
    statue.add(torso);

    // Antique bronze chest ruff / collar wrapping broad shoulders
    const chestCollar = new THREE.Mesh(new THREE.SphereGeometry(0.50, 18, 12), matFurCream);
    chestCollar.scale.set(1.12, 0.52, 0.64);
    chestCollar.position.set(0, 1.40, 0.14);
    chestCollar.rotation.x = 0.22;
    setShadowFlags(chestCollar, true, true);
    statue.add(chestCollar);

    const bellyPatch = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 10), matFurCream);
    bellyPatch.scale.set(0.88, 1.12, 0.45);
    bellyPatch.position.set(0, 0.92, 0.22);
    setShadowFlags(bellyPatch, true, true);
    statue.add(bellyPatch);

    // Trapezius / stronger shoulder girdle for dignified monument proportions
    const trap = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 10), matFurOrange);
    trap.scale.set(1.38, 0.48, 0.74);
    trap.position.set(0, 1.56, -0.03);
    setShadowFlags(trap, true, true);
    statue.add(trap);

    // Broad sculpted deltoids tucked naturally into torso
    [-1, 1].forEach(side => {
        const sh = new THREE.Mesh(new THREE.SphereGeometry(0.225, 14, 12), matFurOrange);
        sh.position.set(side * 0.42, 1.40, 0.02);
        sh.scale.set(1.06, 0.98, 0.94);
        setShadowFlags(sh, true, true);
        statue.add(sh);
    });

    // Squatting / folded legs flanking the chest
    [-1, 1].forEach(side => {
        const hipX = side * 0.34;
        const kneeX = side * 0.41;
        const ankleX = side * 0.34;

        const thigh = makeTube(
            THREE,
            [[hipX, 0.42, -0.10], [side * 0.42, 0.78, 0.20], [kneeX, 1.04, 0.44]],
            0.20, 12, 12, matFurOrange
        );
        statue.add(thigh);

        const knee = new THREE.Mesh(new THREE.SphereGeometry(0.205, 14, 10), matFurOrange);
        knee.position.set(kneeX, 1.04, 0.44);
        setShadowFlags(knee, true, true);
        statue.add(knee);

        const shin = makeTube(
            THREE,
            [[kneeX, 1.02, 0.44], [side * 0.39, 0.58, 0.46], [ankleX, 0.22, 0.35]],
            0.165, 12, 12, matFurSlate
        );
        statue.add(shin);

        const foot = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), matFurSlate);
        foot.scale.set(0.95, 0.46, 1.48);
        foot.position.set(ankleX, 0.20, 0.48);
        setShadowFlags(foot, true, true);
        statue.add(foot);
    });

    // Tail curled along the back rock
    const tail = makeTube(
        THREE,
        [[0, 0.34, -0.44], [0.22, 0.24, -0.68], [0.52, 0.21, -0.62], [0.68, 0.24, -0.34]],
        0.068, 14, 8, matFurCream
    );
    statue.add(tail);

    // Head group seated cleanly on stronger neck column
    const head = new THREE.Group();
    head.position.set(0, 1.92, 0.08);
    statue.add(head);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.355, 0.42, 16), matFurCream);
    neck.position.set(0, -0.26, -0.04);
    neck.rotation.x = 0.08;
    setShadowFlags(neck, true, true);
    head.add(neck);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.37, 20, 16), matFurOrange);
    skull.scale.set(0.96, 1.08, 1.02);
    setShadowFlags(skull, true, true);
    head.add(skull);

    const crown = new THREE.Mesh(
        new THREE.SphereGeometry(0.368, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.54),
        matCrownDark
    );
    crown.scale.set(0.95, 0.94, 1.0);
    crown.position.set(0, 0.08, -0.02);
    crown.rotation.x = -0.22;
    setShadowFlags(crown, true, true);
    head.add(crown);

    const faceRuff = new THREE.Mesh(new THREE.SphereGeometry(0.33, 18, 14), matFurCream);
    faceRuff.scale.set(0.96, 0.98, 0.62);
    faceRuff.position.set(0, -0.03, 0.18);
    setShadowFlags(faceRuff, true, true);
    head.add(faceRuff);

    const browBridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.20, 6, 10), matCrownDark);
    browBridge.position.set(0, 0.152, 0.298);
    browBridge.rotation.z = Math.PI / 2;
    browBridge.scale.set(1.0, 1.0, 0.78);
    setShadowFlags(browBridge, true, true);
    head.add(browBridge);

    [-1, 1].forEach(side => {
        const browArch = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.10, 6, 8), matCrownDark);
        browArch.position.set(side * 0.128, 0.150, 0.304);
        browArch.rotation.z = Math.PI / 2 - side * 0.14;
        browArch.rotation.y = -side * 0.24;
        setShadowFlags(browArch, true, true);
        head.add(browArch);

        const eyeHollow = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), matEyeSocket);
        eyeHollow.scale.set(1.08, 0.58, 0.36);
        eyeHollow.position.set(side * 0.125, 0.095, 0.312);
        eyeHollow.rotation.y = side * 0.18;
        setShadowFlags(eyeHollow, false, true);
        head.add(eyeHollow);

        const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 8), matFurCream);
        cheek.scale.set(1.05, 0.56, 0.65);
        cheek.position.set(side * 0.145, 0.015, 0.278);
        setShadowFlags(cheek, true, true);
        head.add(cheek);

        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), matFurSlate);
        ear.scale.set(0.5, 0.96, 0.82);
        ear.position.set(side * 0.33, 0.04, 0.0);
        setShadowFlags(ear, true, true);
        head.add(ear);
    });

    const noseBridge = makeTube(
        THREE,
        [[0, 0.09, 0.29], [0, 0.04, 0.44], [0, -0.055, 0.51]],
        0.095, 12, 12, matNose
    );
    head.add(noseBridge);
    const noseBulb = new THREE.Mesh(new THREE.SphereGeometry(0.142, 16, 14), matNose);
    noseBulb.scale.set(0.92, 1.16, 1.04);
    noseBulb.position.set(0, -0.045, 0.47);
    setShadowFlags(noseBulb, true, true);
    head.add(noseBulb);

    const mouthOuter = new THREE.Mesh(new THREE.SphereGeometry(0.152, 14, 10), matLip);
    mouthOuter.scale.set(0.94, 1.02, 0.50);
    mouthOuter.position.set(0, -0.21, 0.282);
    setShadowFlags(mouthOuter, true, true);
    head.add(mouthOuter);

    const mouthInner = new THREE.Mesh(new THREE.SphereGeometry(0.108, 12, 8), matMouthDark);
    mouthInner.scale.set(0.80, 0.90, 0.42);
    mouthInner.position.set(0, -0.21, 0.320);
    head.add(mouthInner);

    // Right arm (viewer's left, -X)
    const rightArmUpper = makeTube(
        THREE,
        [[-0.36, 1.42, 0.02], [-0.58, 1.38, 0.09], [-0.79, 1.49, 0.14], [-0.88, 1.66, 0.15]],
        0.132, 16, 12, matFurOrange
    );
    statue.add(rightArmUpper);

    const rightElbow = new THREE.Mesh(new THREE.SphereGeometry(0.128, 14, 12), matFurSlate);
    rightElbow.scale.set(0.95, 1.15, 0.95);
    rightElbow.position.set(-0.87, 1.64, 0.15);
    rightElbow.rotation.z = -0.35;
    setShadowFlags(rightElbow, true, true);
    statue.add(rightElbow);

    const rightForearm = makeTube(
        THREE,
        [[-0.87, 1.64, 0.15], [-0.78, 1.88, 0.15], [-0.57, 2.00, 0.13], [-0.36, 1.98, 0.10]],
        0.112, 16, 12, matFurSlate
    );
    statue.add(rightForearm);

    const rightWrist = new THREE.Mesh(new THREE.SphereGeometry(0.104, 12, 10), matFurSlate);
    rightWrist.scale.set(0.92, 1.0, 0.88);
    rightWrist.position.set(-0.37, 1.98, 0.10);
    setShadowFlags(rightWrist, true, true);
    statue.add(rightWrist);

    const rightPalm = new THREE.Mesh(new THREE.SphereGeometry(0.122, 14, 12), matFurSlate);
    rightPalm.scale.set(0.72, 1.24, 0.94);
    rightPalm.position.set(-0.31, 1.99, 0.09);
    rightPalm.rotation.z = -0.18;
    setShadowFlags(rightPalm, true, true);
    statue.add(rightPalm);

    [-0.045, 0.015, 0.075].forEach(fz => {
        const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.085, 6, 8), matFurSlate);
        finger.position.set(-0.26, 2.08, 0.08 + fz);
        finger.rotation.z = -0.52;
        setShadowFlags(finger, true, true);
        statue.add(finger);
    });

    // Left arm (viewer's right, +X)
    const leftUpperArm = makeTube(
        THREE,
        [[0.38, 1.42, 0.02], [0.60, 1.26, 0.22], [0.55, 1.11, 0.46]],
        0.132, 14, 12, matFurOrange
    );
    statue.add(leftUpperArm);

    const leftElbow = new THREE.Mesh(new THREE.SphereGeometry(0.128, 12, 10), matFurSlate);
    leftElbow.position.set(0.55, 1.11, 0.46);
    setShadowFlags(leftElbow, true, true);
    statue.add(leftElbow);

    const leftForearm = makeTube(
        THREE,
        [[0.55, 1.11, 0.46], [0.38, 1.06, 0.64], [0.17, 0.89, 0.72]],
        0.112, 14, 12, matFurSlate
    );
    statue.add(leftForearm);

    const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.114, 12, 10), matFurSlate);
    leftHand.scale.set(0.84, 1.20, 0.74);
    leftHand.position.set(0.12, 0.77, 0.74);
    leftHand.rotation.set(0.28, 0, 0.35);
    setShadowFlags(leftHand, true, true);
    statue.add(leftHand);

    // Rambai / palm fruit bunch hanging cleanly between knees
    const fruitGroup = new THREE.Group();
    fruitGroup.position.set(-0.02, 0.56, 0.66);
    statue.add(fruitGroup);

    const stem = makeTube(
        THREE,
        [[0, 0.34, -0.02], [-0.02, 0.12, 0.02], [0.02, -0.22, 0.03]],
        0.022, 8, 6, matLeaf
    );
    fruitGroup.add(stem);

    [-0.85, -0.25, 0.4, 1.0].forEach(ang => {
        const lg = new THREE.ConeGeometry(0.065, 0.26, 4);
        lg.scale(1, 1, 0.22);
        const lm = new THREE.Mesh(lg, matLeaf);
        lm.position.set(Math.sin(ang) * 0.08, 0.30, Math.cos(ang) * 0.04);
        lm.rotation.set(0.55, ang * 0.4, -ang * 0.75);
        setShadowFlags(lm, true, true);
        fruitGroup.add(lm);
    });

    const fruitCoords = [
        [0.00, 0.22, 0.04, 0.072],
        [-0.07, 0.14, 0.06, 0.070],
        [0.06, 0.13, 0.05, 0.068],
        [-0.02, 0.06, 0.08, 0.074],
        [0.09, 0.04, 0.03, 0.066],
        [-0.09, 0.02, 0.02, 0.068],
        [0.02, -0.03, 0.06, 0.072],
        [-0.06, -0.08, 0.05, 0.068],
        [0.08, -0.11, 0.03, 0.070],
        [-0.01, -0.16, 0.06, 0.070],
        [0.04, -0.23, 0.04, 0.066]
    ];
    fruitCoords.forEach(([x, y, z, r]) => {
        const fg = new THREE.SphereGeometry(r, 10, 8);
        fg.scale(0.95, 1.18, 0.95);
        const fm = new THREE.Mesh(fg, matFruit);
        fm.position.set(x, y, z);
        setShadowFlags(fm, true, true);
        fruitGroup.add(fm);
    });

    return statue;
}

function buildFountainSprayParticles(THREE, palette, sprayTex) {
    const nozzleCount = 8;
    const perNozzle = 14;
    const count = nozzleCount * perNozzle;
    const positions = new Float32Array(count * 3);
    const meta = new Float32Array(count * 4);

    let seed = 4201;
    const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < nozzleCount; i++) {
        const ang = (i / nozzleCount) * Math.PI * 2 + 0.19;
        for (let j = 0; j < perNozzle; j++) {
            const idx = i * perNozzle + j;
            meta[idx * 4 + 0] = ang + (rand() - 0.5) * 0.09;
            meta[idx * 4 + 1] = j / perNozzle + rand() * 0.05;
            meta[idx * 4 + 2] = 0.72 + rand() * 0.22;
            meta[idx * 4 + 3] = 0.34 + rand() * 0.14;
        }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
        map: sprayTex,
        color: palette.sprayColor,
        size: 0.12,
        transparent: true,
        opacity: palette.sprayOpacity,
        depthWrite: false,
        sizeAttenuation: true
    });

    const points = new THREE.Points(geom, mat);
    points.position.set(0, 0, -0.85);

    const update = elapsed => {
        const posAttr = geom.getAttribute('position');
        const arr = posAttr.array;
        for (let i = 0; i < count; i++) {
            const ang = meta[i * 4 + 0];
            const phase = meta[i * 4 + 1];
            const speed = meta[i * 4 + 2];
            const spread = meta[i * 4 + 3];
            const u = (elapsed * speed + phase) % 1.0;

            const startR = 1.72;
            const r = startR - u * spread;
            const y = 0.24 + Math.sin(u * Math.PI) * 0.52;
            arr[i * 3 + 0] = Math.cos(ang) * r;
            arr[i * 3 + 1] = y;
            arr[i * 3 + 2] = Math.sin(ang) * r;
        }
        posAttr.needsUpdate = true;
    };

    update(0);
    return { points, mat, update };
}

export function buildModel(ctx) {
    const { THREE, palette, materials, textures, helpers } = ctx;
    const {
        setShadowFlags,
        makeTube,
        createSemiShape,
        normalizeUvForShape,
        createWaterMaterial,
        buildLampPost,
        buildBench,
        buildPottedPalm,
        DECK_R
    } = helpers;

    const group = new THREE.Group();
    group.name = 'diorama-patung-bekantan';

    // Exact deck + Sungai Martapura split at z = 1.85
    const QUAY_Z = 1.85;
    const backInfo = createSemiShape(THREE, DECK_R, QUAY_Z, false);
    const deckGeom = new THREE.ExtrudeGeometry(backInfo.shape, {
        depth: 0.16,
        bevelEnabled: false,
        curveSegments: 40
    });
    normalizeUvForShape(THREE, deckGeom, DECK_R);
    deckGeom.rotateX(-Math.PI / 2);
    const deckMesh = new THREE.Mesh(deckGeom, materials.deck);
    deckMesh.position.y = -0.16;
    deckMesh.receiveShadow = true;
    group.add(deckMesh);

    const quayBeam = new THREE.Mesh(
        new THREE.BoxGeometry(backInfo.halfChord * 2 + 0.08, 0.20, 0.16),
        materials.curb
    );
    quayBeam.position.set(0, -0.05, QUAY_Z);
    setShadowFlags(quayBeam, true, true);
    group.add(quayBeam);

    const riverInfo = createSemiShape(THREE, DECK_R, QUAY_Z, true);
    const bedGeom = new THREE.ShapeGeometry(riverInfo.shape, 36);
    bedGeom.rotateX(-Math.PI / 2);
    const riverBed = new THREE.Mesh(bedGeom, materials.riverBed);
    riverBed.position.y = -0.17;
    riverBed.receiveShadow = true;
    group.add(riverBed);

    const riverWaterMat = createWaterMaterial(THREE, palette, { isFountain: false });
    const riverGeom = new THREE.ShapeGeometry(riverInfo.shape, 36);
    riverGeom.rotateX(-Math.PI / 2);
    const riverMesh = new THREE.Mesh(riverGeom, riverWaterMat);
    riverMesh.position.y = -0.04;
    group.add(riverMesh);

    // Riverfront Siring railing (flush on quay coping edge)
    const railGroup = new THREE.Group();
    const railSpan = backInfo.halfChord * 2 - 0.36;
    const postCount = 11;
    for (let i = 0; i < postCount; i++) {
        const px = -railSpan / 2 + (i / (postCount - 1)) * railSpan;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.48, 8), materials.ironDark);
        post.position.set(px, 0.29, QUAY_Z);
        setShadowFlags(post, true, true);
        railGroup.add(post);

        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), materials.railMetal);
        finial.position.set(px, 0.54, QUAY_Z);
        railGroup.add(finial);
    }
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(railSpan + 0.08, 0.038, 0.048), materials.railMetal);
    topRail.position.set(0, 0.48, QUAY_Z);
    setShadowFlags(topRail, true, false);
    railGroup.add(topRail);

    const midRail = new THREE.Mesh(new THREE.BoxGeometry(railSpan + 0.04, 0.028, 0.034), materials.ironDark);
    midRail.position.set(0, 0.28, QUAY_Z);
    setShadowFlags(midRail, true, false);
    railGroup.add(midRail);
    group.add(railGroup);

    // Fountain Basin & Tiered Circular Pedestal (centered at z = -0.85)
    const monumentGroup = new THREE.Group();
    monumentGroup.position.set(0, 0, -0.85);
    group.add(monumentGroup);

    const outerWallShape = new THREE.Shape();
    outerWallShape.absarc(0, 0, 2.08, 0, Math.PI * 2, false);
    const outerWallHole = new THREE.Path();
    outerWallHole.absarc(0, 0, 1.88, 0, Math.PI * 2, true);
    outerWallShape.holes.push(outerWallHole);
    const outerWallGeom = new THREE.ExtrudeGeometry(outerWallShape, {
        depth: 0.30, bevelEnabled: false, curveSegments: 40
    });
    outerWallGeom.rotateX(-Math.PI / 2);
    const outerWall = new THREE.Mesh(outerWallGeom, materials.fountainWall);
    setShadowFlags(outerWall, true, true);
    monumentGroup.add(outerWall);

    const outerLipShape = new THREE.Shape();
    outerLipShape.absarc(0, 0, 2.15, 0, Math.PI * 2, false);
    const outerLipHole = new THREE.Path();
    outerLipHole.absarc(0, 0, 1.83, 0, Math.PI * 2, true);
    outerLipShape.holes.push(outerLipHole);
    const outerLipGeom = new THREE.ExtrudeGeometry(outerLipShape, {
        depth: 0.06, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 40
    });
    outerLipGeom.rotateX(-Math.PI / 2);
    const outerLip = new THREE.Mesh(outerLipGeom, materials.pedestalLight);
    outerLip.position.y = 0.29;
    setShadowFlags(outerLip, true, true);
    monumentGroup.add(outerLip);

    // Fountain water surface (flush inside basin wall)
    const fountainWaterMat = createWaterMaterial(THREE, palette, { isFountain: true });
    const fountainWater = new THREE.Mesh(new THREE.CircleGeometry(1.88, 36), fountainWaterMat);
    fountainWater.rotation.x = -Math.PI / 2;
    fountainWater.position.y = 0.22;
    monumentGroup.add(fountainWater);

    // Inner stepped circular pedestal
    const pedStep1 = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.60, 0.50, 32), materials.pedestalDark);
    pedStep1.position.y = 0.25;
    setShadowFlags(pedStep1, true, true);
    monumentGroup.add(pedStep1);

    const pedMould = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 0.08, 32), materials.pedestalLight);
    pedMould.position.y = 0.50;
    setShadowFlags(pedMould, true, true);
    monumentGroup.add(pedMould);

    const pedStep2 = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.42, 0.28, 32), materials.pedestalDark);
    pedStep2.position.y = 0.68;
    setShadowFlags(pedStep2, true, true);
    monumentGroup.add(pedStep2);

    const pedCap = new THREE.Mesh(new THREE.CylinderGeometry(1.44, 1.42, 0.08, 32), materials.pedestalLight);
    pedCap.position.y = 0.86;
    setShadowFlags(pedCap, true, true);
    monumentGroup.add(pedCap);

    // Iconic diamond-lattice metallic railing around pedestal step 1
    const ringR = 1.49;
    const latticeBottom = new THREE.Mesh(new THREE.TorusGeometry(ringR, 0.022, 8, 40), materials.railMetal);
    latticeBottom.rotation.x = Math.PI / 2;
    latticeBottom.position.y = 0.56;
    setShadowFlags(latticeBottom, true, false);
    monumentGroup.add(latticeBottom);

    const latticeTop = new THREE.Mesh(new THREE.TorusGeometry(ringR, 0.024, 8, 40), materials.railMetal);
    latticeTop.rotation.x = Math.PI / 2;
    latticeTop.position.y = 0.90;
    setShadowFlags(latticeTop, true, false);
    monumentGroup.add(latticeTop);

    const latticeSegs = 16;
    const diagLen = Math.hypot((2 * Math.PI * ringR) / latticeSegs, 0.34);
    for (let i = 0; i < latticeSegs; i++) {
        const a0 = (i / latticeSegs) * Math.PI * 2;
        const aMid = ((i + 0.5) / latticeSegs) * Math.PI * 2;

        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.36, 6), materials.railMetal);
        post.position.set(Math.cos(a0) * ringR, 0.73, Math.sin(a0) * ringR);
        setShadowFlags(post, true, false);
        monumentGroup.add(post);

        const dGroup = new THREE.Group();
        dGroup.position.set(Math.cos(aMid) * ringR, 0.73, Math.sin(aMid) * ringR);
        dGroup.rotation.y = -aMid;

        [-1, 1].forEach(dir => {
            const bar = new THREE.Mesh(new THREE.BoxGeometry(0.014, diagLen * 0.64, 0.02), materials.railMetal);
            bar.rotation.x = dir * 0.95;
            dGroup.add(bar);
        });
        monumentGroup.add(dGroup);
    }

    const innerGuard = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.018, 6, 32), materials.ironDark);
    innerGuard.rotation.x = Math.PI / 2;
    innerGuard.position.y = 1.06;
    monumentGroup.add(innerGuard);

    for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.19;
        const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.044, 0.12, 8), materials.railMetal);
        nozzle.position.set(Math.cos(a) * 1.72, 0.24, Math.sin(a) * 1.72);
        monumentGroup.add(nozzle);
    }

    // Centerpiece Sculpture (grounded at y = 0.90)
    const bekantanStatue = buildBekantanStatue(THREE, textures.bumpTex, setShadowFlags, makeTube);
    bekantanStatue.position.set(0, 0.90, 0);
    monumentGroup.add(bekantanStatue);

    // Supporting Siring Deck Props (flush at y = 0.00)
    [
        [-3.85, -1.35],
        [3.55, -1.85],
        [0.35, -4.08]
    ].forEach(([x, z]) => {
        const lamp = buildLampPost(THREE, materials.ironDark, materials.lampGlow);
        lamp.position.set(x, 0, z);
        group.add(lamp);
    });

    const bench = buildBench(THREE, materials.wood, materials.ironDark);
    bench.position.set(1.62, 0, -3.62);
    bench.rotation.y = -0.45;
    group.add(bench);

    const palmA = buildPottedPalm(THREE, materials.pot, materials.trunk, materials.palmLeaf, materials.soil);
    palmA.position.set(-3.95, 0, 0.65);
    palmA.scale.setScalar(0.94);
    palmA.rotation.y = 0.6;
    group.add(palmA);

    const palmB = buildPottedPalm(THREE, materials.pot, materials.trunk, materials.palmLeaf, materials.soil);
    palmB.position.set(4.05, 0, 0.35);
    palmB.scale.setScalar(0.85);
    palmB.rotation.y = 2.1;
    group.add(palmB);

    // Lightweight fountain spray particles
    const spray = buildFountainSprayParticles(THREE, palette, textures.sprayTex);
    group.add(spray.points);

    return {
        group,
        customDeck: true,
        camera: {
            target: [0, 0.65, -0.35],
            distanceScale: 1.0
        },
        update: elapsed => {
            riverWaterMat.uniforms.uTime.value = elapsed;
            fountainWaterMat.uniforms.uTime.value = elapsed;
            spray.update(elapsed);
        },
        setTheme: nextPalette => {
            spray.mat.color.setHex(nextPalette.sprayColor);
            spray.mat.opacity = nextPalette.sprayOpacity;
            [riverWaterMat, fountainWaterMat].forEach(wm => {
                wm.uniforms.uDeepColor.value.setHex(nextPalette.waterDeep);
                wm.uniforms.uShallowColor.value.setHex(nextPalette.waterShallow);
                wm.uniforms.uFresnelColor.value.setHex(nextPalette.waterFresnel);
                wm.uniforms.uSunColor.value.setHex(nextPalette.waterSun);
                wm.uniforms.uFogColor.value.setHex(nextPalette.bg);
                wm.uniforms.uFogDensity.value = nextPalette.fogDensity;
            });
        }
    };
}
