/**
 * Archetype: Coastal (pantai / pulau / mercusuar / teluk)
 * Warm sandy beach or tropical island mound, flush GLSL sea water with animated
 * shoreline foam, gracefully curved coconut palms, and small wooden pier/gazebo.
 */

import {
    PLINTH_DECK_R,
    createRng,
    createWaterMaterial,
    buildCoconutPalm,
    buildGazebo,
    buildJukungBoat,
    setShadowFlags
} from '../materials.js?v=1';

export function buildModel(ctx) {
    const { THREE, palette, textures, config } = ctx;
    const variant = config.variant || 'beach';
    const isIsland = variant === 'island';
    const rand = createRng(config.slug || config.title);

    const group = new THREE.Group();
    group.name = `archetype-coastal-${variant}`;

    const sandMat = new THREE.MeshStandardMaterial({
        color: palette.sandWarm, roughness: 0.90, metalness: 0.02, bumpMap: textures.bumpTex, bumpScale: 0.014
    });
    const wetSandMat = new THREE.MeshStandardMaterial({
        color: palette.sandWet, roughness: 0.65, metalness: 0.05
    });
    const woodMat = new THREE.MeshStandardMaterial({
        color: palette.woodWarm, roughness: 0.80, metalness: 0.04
    });
    const darkWoodMat = new THREE.MeshStandardMaterial({
        color: palette.woodDark, roughness: 0.86, metalness: 0.04
    });
    const roofMat = new THREE.MeshStandardMaterial({
        color: 0x8e6b4a, roughness: 0.84, metalness: 0.04
    });
    const trunkMat = new THREE.MeshStandardMaterial({
        color: 0x6f533c, roughness: 0.88, metalness: 0.02
    });
    const frondMat = new THREE.MeshStandardMaterial({
        color: 0x3b7646, roughness: 0.78, metalness: 0.03, side: THREE.DoubleSide
    });
    const coconutMat = new THREE.MeshStandardMaterial({
        color: 0x5c3e24, roughness: 0.76, metalness: 0.05
    });
    const rockMat = new THREE.MeshStandardMaterial({
        color: palette.rockMid, roughness: 0.88, metalness: 0.05, bumpMap: textures.bumpTex, bumpScale: 0.02
    });
    const grassMat = new THREE.MeshStandardMaterial({
        color: palette.grassLight, roughness: 0.90, metalness: 0.02
    });

    // Sea bed + flush GLSL ocean water across plinth
    const bed = new THREE.Mesh(
        new THREE.CircleGeometry(PLINTH_DECK_R, 48),
        new THREE.MeshStandardMaterial({ color: 0x063042, roughness: 0.92, metalness: 0.04 })
    );
    bed.rotation.x = -Math.PI / 2;
    bed.position.y = -0.17;
    bed.receiveShadow = true;
    group.add(bed);

    const seaWaterMat = createWaterMaterial(THREE, palette, {
        deepColor: palette.seaDeep,
        shallowColor: palette.seaShallow,
        shoreZ: isIsland ? 0.0 : 0.65,
        shoreStrength: 0.28,
        rippleScale: 3.8
    });
    const sea = new THREE.Mesh(new THREE.CircleGeometry(PLINTH_DECK_R, 48), seaWaterMat);
    sea.rotation.x = -Math.PI / 2;
    sea.position.y = -0.04;
    group.add(sea);

    if (isIsland) {
        // Raised oval tropical sandbar island seated flush inside sea
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 3.35, 0.22, 28), wetSandMat);
        rim.scale.set(1.06, 1, 0.90);
        rim.position.set(0, 0.01, -0.25);
        setShadowFlags(rim, true, true);
        group.add(rim);

        const sandTop = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.78, 0.28, 24), sandMat);
        sandTop.scale.set(1.04, 1, 0.88);
        sandTop.position.set(0, 0.20, -0.25);
        setShadowFlags(sandTop, true, true);
        group.add(sandTop);

        const patch = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.95, 0.14, 18), grassMat);
        patch.scale.set(1.05, 1, 0.84);
        patch.position.set(-0.08, 0.36, -0.35);
        setShadowFlags(patch, true, true);
        group.add(patch);

        // Curved coconut palms leaning out over the water
        const p1 = buildCoconutPalm(THREE, trunkMat, frondMat, coconutMat, 2.85, 0.52);
        p1.position.set(-0.95, 0.40, -0.65);
        p1.rotation.y = -0.65;
        group.add(p1);

        const p2 = buildCoconutPalm(THREE, trunkMat, frondMat, coconutMat, 2.45, 0.48);
        p2.position.set(0.85, 0.40, -0.55);
        p2.rotation.y = 0.85;
        group.add(p2);

        const p3 = buildCoconutPalm(THREE, trunkMat, frondMat, coconutMat, 1.95, 0.38);
        p3.position.set(-0.15, 0.40, -1.25);
        p3.rotation.y = 2.4;
        group.add(p3);

        // Small wooden jetty sticking toward front water
        const jetty = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.09, 2.15), woodMat);
        jetty.position.set(0.0, 0.22, 2.05);
        setShadowFlags(jetty, true, true);
        group.add(jetty);

        [[-0.36, 1.35], [0.36, 1.35], [-0.36, 2.85], [0.36, 2.85]].forEach(([px, pz]) => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.52, 8), darkWoodMat);
            post.position.set(px, 0.02, pz);
            setShadowFlags(post, true, true);
            group.add(post);
        });

        const boat = buildJukungBoat(THREE, new THREE.MeshStandardMaterial({ color: 0x7c5032, roughness: 0.78 }), darkWoodMat, { length: 1.72, width: 0.45 });
        boat.position.set(1.85, -0.03, 2.15);
        boat.rotation.y = -0.45;
        group.add(boat);
    } else {
        // Curved shoreline sandy beach cleanly filling back half flush to circular plinth rim
        const shape = new THREE.Shape();
        const zLeft = 0.55;
        const zRight = 0.05;
        const xLeft = -Math.sqrt(PLINTH_DECK_R * PLINTH_DECK_R - zLeft * zLeft);
        const xRight = Math.sqrt(PLINTH_DECK_R * PLINTH_DECK_R - zRight * zRight);
        // Shape +Y maps to world -Z after rotateX(-PI/2)
        shape.moveTo(xLeft, -zLeft);
        shape.bezierCurveTo(-1.8, -0.15, 1.4, -1.25, xRight, -zRight);
        const aStart = Math.atan2(-zRight, xRight);
        const aEnd = Math.atan2(-zLeft, xLeft);
        shape.absarc(0, 0, PLINTH_DECK_R, aStart, aEnd, false);
        shape.closePath();

        const beachGeom = new THREE.ExtrudeGeometry(shape, { depth: 0.28, bevelEnabled: false, curveSegments: 36 });
        beachGeom.rotateX(-Math.PI / 2);
        const beach = new THREE.Mesh(beachGeom, sandMat);
        beach.position.y = -0.10;
        beach.receiveShadow = true;
        group.add(beach);

        // Low wet sand shoreline apron tucked flush underneath beach crest
        const wetSlab = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 3.05, 0.06, 28), wetSandMat);
        wetSlab.scale.set(1.48, 1, 0.36);
        wetSlab.position.set(0.05, -0.02, 0.42);
        wetSlab.receiveShadow = true;
        group.add(wetSlab);

        // Small beach gazebo seated flush on dry sand
        const gazebo = buildGazebo(THREE, woodMat, darkWoodMat, roofMat, 1.48, 1.24);
        gazebo.position.set(-0.35, 0.18, -2.05);
        gazebo.rotation.y = 0.18;
        group.add(gazebo);

        // Curved coconut palms spread widely for clean 3/4 silhouette separation
        const palmA = buildCoconutPalm(THREE, trunkMat, frondMat, coconutMat, 3.05, 0.68);
        palmA.position.set(-2.55, 0.18, -1.55);
        palmA.rotation.y = -0.55;
        group.add(palmA);

        const palmB = buildCoconutPalm(THREE, trunkMat, frondMat, coconutMat, 2.55, 0.62);
        palmB.position.set(2.35, 0.18, -1.35);
        palmB.rotation.y = 0.65;
        group.add(palmB);

        // Wooden pier jutting out over shallow turquoise surf
        const pier = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.10, 2.65), woodMat);
        pier.position.set(0.45, 0.22, 1.48);
        setShadowFlags(pier, true, true);
        group.add(pier);

        [[0.02, 0.48], [0.88, 0.48], [0.02, 1.55], [0.88, 1.55], [0.02, 2.62], [0.88, 2.62]].forEach(([px, pz]) => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.52, 8), darkWoodMat);
            post.position.set(px, 0.02, pz);
            setShadowFlags(post, true, true);
            group.add(post);
        });

        // Coastal rocks
        [
            [-2.95, 0.14, 0.35, 0.62, 0.34, 0.54],
            [-2.25, 0.10, 0.85, 0.42, 0.22, 0.36],
            [2.95, 0.10, 0.42, 0.48, 0.26, 0.40]
        ].forEach(([x, y, z, sx, sy, sz]) => {
            const g = new THREE.DodecahedronGeometry(1, 0);
            g.scale(sx, sy, sz);
            const m = new THREE.Mesh(g, rockMat);
            m.position.set(x, y, z);
            m.rotation.y = rand() * Math.PI * 2;
            setShadowFlags(m, true, true);
            group.add(m);
        });

        const boat = buildJukungBoat(THREE, new THREE.MeshStandardMaterial({ color: 0x865635, roughness: 0.78 }), darkWoodMat, { length: 1.82, width: 0.46 });
        boat.position.set(-1.65, -0.03, 2.35);
        boat.rotation.y = 0.28;
        group.add(boat);
    }

    return {
        group,
        customDeck: true,
        update: elapsed => {
            seaWaterMat.uniforms.uTime.value = elapsed;
        },
        setTheme: nextPalette => {
            sandMat.color.setHex(nextPalette.sandWarm);
            wetSandMat.color.setHex(nextPalette.sandWet);
            woodMat.color.setHex(nextPalette.woodWarm);
            darkWoodMat.color.setHex(nextPalette.woodDark);
            rockMat.color.setHex(nextPalette.rockMid);
            grassMat.color.setHex(nextPalette.grassLight);
            seaWaterMat.uniforms.uDeepColor.value.setHex(nextPalette.seaDeep);
            seaWaterMat.uniforms.uShallowColor.value.setHex(nextPalette.seaShallow);
            seaWaterMat.uniforms.uFresnelColor.value.setHex(nextPalette.waterFresnel);
            seaWaterMat.uniforms.uSunColor.value.setHex(nextPalette.waterSun);
            seaWaterMat.uniforms.uFogColor.value.setHex(nextPalette.bg);
            seaWaterMat.uniforms.uFogDensity.value = nextPalette.fogDensity;
        }
    };
}
