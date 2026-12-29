/**
 * Archetype: Waterfront (sungai / pasar / dermaga / siring / danau / rumah lanting / air panas)
 * Grounded inside the shared museum turntable plinth with flush GLSL water.
 */

import {
    PLINTH_DECK_R,
    createRng,
    createWoodTexture,
    createWaterMaterial,
    buildSplitRiverBase,
    buildJukungBoat,
    buildTropicalTree,
    buildLampPost,
    setShadowFlags
} from '../materials.js?v=1';

export function buildModel(ctx) {
    const { THREE, palette, materials, textures, config, helpers } = ctx;
    const variant = config.variant || 'river';
    const rand = createRng(config.slug || config.title);

    const group = new THREE.Group();
    group.name = `archetype-waterfront-${variant}`;

    const woodTex = createWoodTexture(THREE, '#7b5033', '#53341f');
    const woodMat = new THREE.MeshStandardMaterial({
        map: woodTex, roughness: 0.78, metalness: 0.05
    });
    const darkWoodMat = new THREE.MeshStandardMaterial({
        color: palette.woodDark, roughness: 0.84, metalness: 0.04
    });
    const roofMat = new THREE.MeshStandardMaterial({
        color: palette.roofBanjar, roughness: 0.78, metalness: 0.06, bumpMap: textures.bumpTex, bumpScale: 0.015
    });
    const wallCreamMat = new THREE.MeshStandardMaterial({
        color: 0xc8b99e, roughness: 0.82, metalness: 0.04, bumpMap: textures.bumpTex, bumpScale: 0.012
    });
    const hullMatA = new THREE.MeshStandardMaterial({
        color: 0x6f472c, roughness: 0.76, metalness: 0.06
    });
    const hullMatB = new THREE.MeshStandardMaterial({
        color: 0x456268, roughness: 0.74, metalness: 0.08
    });
    const trimMat = new THREE.MeshStandardMaterial({
        color: 0x3b2a20, roughness: 0.85, metalness: 0.04
    });
    const foliageA = new THREE.MeshStandardMaterial({
        color: palette.foliageMid, roughness: 0.86, metalness: 0.02
    });
    const foliageB = new THREE.MeshStandardMaterial({
        color: palette.foliageDeep, roughness: 0.88, metalness: 0.02
    });
    const rockMat = new THREE.MeshStandardMaterial({
        color: palette.rockMid, roughness: 0.86, metalness: 0.08, bumpMap: textures.bumpTex, bumpScale: 0.02
    });

    const isLake = variant === 'lake' || variant === 'lake-blue' || variant === 'hotspring';
    let waterMat;

    if (isLake) {
        // Full flush basin water with wooden boardwalk pier & small islet/gazebo bank
        const bed = new THREE.Mesh(new THREE.CircleGeometry(PLINTH_DECK_R, 44), materials.riverBed);
        bed.rotation.x = -Math.PI / 2;
        bed.position.y = -0.17;
        bed.receiveShadow = true;
        group.add(bed);

        const isBlue = variant === 'lake-blue';
        waterMat = createWaterMaterial(THREE, palette, {
            deepColor: isBlue ? 0x064e7a : palette.waterDeep,
            shallowColor: isBlue ? 0x1aa6c8 : (variant === 'hotspring' ? 0x3b9a8e : palette.waterShallow),
            shoreZ: -1.4,
            shoreStrength: 0.14
        });
        const water = new THREE.Mesh(new THREE.CircleGeometry(PLINTH_DECK_R, 44), waterMat);
        water.rotation.x = -Math.PI / 2;
        water.position.y = -0.04;
        group.add(water);

        // Low rounded earthen/rocky bank along back edge
        const bank = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 0.34, 24), rockMat);
        bank.scale.set(1.05, 1.0, 0.62);
        bank.position.set(0, 0.02, -2.55);
        setShadowFlags(bank, true, true);
        group.add(bank);

        const turf = new THREE.Mesh(
            new THREE.CylinderGeometry(2.95, 3.15, 0.14, 22),
            new THREE.MeshStandardMaterial({ color: palette.grassMatte, roughness: 0.9, metalness: 0.02 })
        );
        turf.scale.set(1.04, 1.0, 0.60);
        turf.position.set(0, 0.22, -2.55);
        setShadowFlags(turf, true, true);
        group.add(turf);

        // Timber pier projecting out over water
        const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.10, 2.85), woodMat);
        pierDeck.position.set(0, 0.24, -0.55);
        setShadowFlags(pierDeck, true, true);
        group.add(pierDeck);

        [[-0.48, -1.6], [0.48, -1.6], [-0.48, -0.4], [0.48, -0.4], [-0.48, 0.72], [0.48, 0.72]].forEach(([px, pz]) => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.56, 8), darkWoodMat);
            post.position.set(px, 0.02, pz);
            setShadowFlags(post, true, true);
            group.add(post);
        });

        const dockLamp = buildLampPost(THREE, materials.ironDark, materials.lampGlow, 1.48);
        dockLamp.position.set(2.45, 0.28, -2.05);
        group.add(dockLamp);

        // Small low wooden lakeside gazebo on bank (open view past pier)
        const bankHut = new THREE.Group();
        bankHut.position.set(-0.25, 0.29, -2.55);
        const hutFloor = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.10, 1.25), woodMat);
        hutFloor.position.y = 0.05;
        setShadowFlags(hutFloor, true, true);
        bankHut.add(hutFloor);
        [[-0.60, -0.50], [0.60, -0.50], [-0.60, 0.50], [0.60, 0.50]].forEach(([dx, dz]) => {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 0.08), darkWoodMat);
            post.position.set(dx, 0.58, dz);
            setShadowFlags(post, true, true);
            bankHut.add(post);
        });
        const hutRoof = new THREE.Mesh(new THREE.ConeGeometry(1.22, 0.58, 4), roofMat);
        hutRoof.rotation.y = Math.PI / 4;
        hutRoof.scale.set(1.12, 1, 0.96);
        hutRoof.position.y = 1.38;
        setShadowFlags(hutRoof, true, true);
        bankHut.add(hutRoof);
        group.add(bankHut);

        // Flanking trees on bank
        const t1 = buildTropicalTree(THREE, darkWoodMat, foliageA, foliageB, 1.05, 11);
        t1.position.set(-1.95, 0.26, -2.65);
        group.add(t1);
        const t2 = buildTropicalTree(THREE, darkWoodMat, foliageB, foliageA, 0.92, 27);
        t2.position.set(1.88, 0.26, -2.45);
        group.add(t2);

        const boat = buildJukungBoat(THREE, hullMatA, trimMat, { length: 1.95, width: 0.50 });
        boat.position.set(-1.65, -0.03, 1.25);
        boat.rotation.y = 0.42;
        group.add(boat);

        const boat2 = buildJukungBoat(THREE, hullMatB, trimMat, { length: 1.65, width: 0.44 });
        boat2.position.set(1.95, -0.03, 1.55);
        boat2.rotation.y = -0.35;
        group.add(boat2);
    } else {
        // Split riverfront Siring / Sungai / Rumah Lanting layout
        const zCut = variant === 'lanting' ? -0.15 : 0.45;
        const base = buildSplitRiverBase(THREE, palette, {
            zCut,
            deckMat: materials.deck,
            curbMat: materials.curb,
            bedMat: materials.riverBed,
            waterOpts: {
                deepColor: palette.riverDeep,
                shallowColor: palette.riverShallow,
                shoreZ: zCut
            }
        });
        group.add(base.group);
        waterMat = base.waterMat;

        // Low wooden pier deck extending from shore edge
        const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.10, 1.25), woodMat);
        pierDeck.position.set(0, 0.18, zCut + 0.55);
        setShadowFlags(pierDeck, true, true);
        group.add(pierDeck);

        [-1.15, 0, 1.15].forEach(px => {
            const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.54, 8), darkWoodMat);
            p1.position.set(px, -0.02, zCut + 1.02);
            setShadowFlags(p1, true, true);
            group.add(p1);
        });

        // Floating Rumah Lanting or waterfront shelter pavilion
        if (variant === 'lanting') {
            const raft = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.14, 1.48), darkWoodMat);
            raft.position.set(-0.35, 0.04, 1.65);
            setShadowFlags(raft, true, true);
            group.add(raft);

            const body = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.92, 1.12), wallCreamMat);
            body.position.set(-0.35, 0.56, 1.65);
            setShadowFlags(body, true, true);
            group.add(body);

            const roof = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.68, 4), roofMat);
            roof.rotation.y = Math.PI / 4;
            roof.scale.set(1.18, 1.0, 0.85);
            roof.position.set(-0.35, 1.35, 1.65);
            setShadowFlags(roof, true, true);
            group.add(roof);
        } else {
            // Iconic low Siring monument/pavilion anchor on paved embankment
            const pav = helpers.buildBench(THREE, woodMat, materials.ironDark);
            pav.position.set(-1.75, 0, zCut - 1.25);
            pav.rotation.y = 0.18;
            group.add(pav);

            const kioskBase = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 1.42), darkWoodMat);
            kioskBase.position.set(0.15, 0.07, zCut - 2.05);
            setShadowFlags(kioskBase, true, true);
            group.add(kioskBase);

            [[-0.78, -0.58], [0.78, -0.58], [-0.78, 0.58], [0.78, 0.58]].forEach(([dx, dz]) => {
                const col = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.12, 0.09), darkWoodMat);
                col.position.set(0.15 + dx, 0.70, zCut - 2.05 + dz);
                setShadowFlags(col, true, true);
                group.add(col);
            });

            const roof = new THREE.Mesh(new THREE.ConeGeometry(1.52, 0.68, 4), roofMat);
            roof.rotation.y = Math.PI / 4;
            roof.scale.set(1.15, 1, 0.92);
            roof.position.set(0.15, 1.58, zCut - 2.05);
            setShadowFlags(roof, true, true);
            group.add(roof);
        }

        // Waterfront lamp posts flush on quay deck
        [-2.75, 2.55].forEach(lx => {
            const lamp = buildLampPost(THREE, materials.ironDark, materials.lampGlow, 1.85);
            lamp.position.set(lx, 0, zCut - 0.35);
            group.add(lamp);
        });

        // Subtle trees framing back corners
        const treeL = buildTropicalTree(THREE, darkWoodMat, foliageA, foliageB, 0.95, Math.floor(rand() * 999));
        treeL.position.set(-2.95, 0, zCut - 2.15);
        group.add(treeL);

        const treeR = buildTropicalTree(THREE, darkWoodMat, foliageB, foliageA, 0.88, Math.floor(rand() * 999) + 5);
        treeR.position.set(2.95, 0, zCut - 1.95);
        group.add(treeR);

        // Two wooden jukung boats moored flush on river surface
        const b1 = buildJukungBoat(THREE, hullMatA, trimMat, { length: 2.08, width: 0.52 });
        b1.position.set(1.65, -0.03, zCut + 1.85);
        b1.rotation.y = -0.22;
        group.add(b1);

        const b2 = buildJukungBoat(THREE, hullMatB, trimMat, { length: 1.82, width: 0.48 });
        b2.position.set(-1.95, -0.03, zCut + 1.65);
        b2.rotation.y = 0.28;
        group.add(b2);
    }

    return {
        group,
        customDeck: true,
        update: elapsed => {
            waterMat.uniforms.uTime.value = elapsed;
        },
        setTheme: nextPalette => {
            darkWoodMat.color.setHex(nextPalette.woodDark);
            roofMat.color.setHex(nextPalette.roofBanjar);
            foliageA.color.setHex(nextPalette.foliageMid);
            foliageB.color.setHex(nextPalette.foliageDeep);
            rockMat.color.setHex(nextPalette.rockMid);
            const isBlue = variant === 'lake-blue';
            waterMat.uniforms.uDeepColor.value.setHex(
                isLake ? (isBlue ? 0x064e7a : nextPalette.waterDeep) : nextPalette.riverDeep
            );
            waterMat.uniforms.uShallowColor.value.setHex(
                isLake ? (isBlue ? 0x1aa6c8 : (variant === 'hotspring' ? 0x3b9a8e : nextPalette.waterShallow)) : nextPalette.riverShallow
            );
            waterMat.uniforms.uFresnelColor.value.setHex(nextPalette.waterFresnel);
            waterMat.uniforms.uSunColor.value.setHex(nextPalette.waterSun);
            waterMat.uniforms.uFogColor.value.setHex(nextPalette.bg);
            waterMat.uniforms.uFogDensity.value = nextPalette.fogDensity;
        }
    };
}
