/**
 * Archetype: Mountain (gunung / bukit / puncak / gua / goa / hutan meranti / pinus)
 * Stylized low-poly terraced Meratus ridge or karst cave arch seated flush inside plinth.
 */

import {
    PLINTH_DECK_R,
    createRng,
    buildFullDeckDisc,
    buildGazebo,
    buildTropicalTree,
    buildPineTree,
    setShadowFlags
} from '../materials.js?v=1';

export function buildModel(ctx) {
    const { THREE, palette, textures, config } = ctx;
    const variant = config.variant || 'hill';
    const rand = createRng(config.slug || config.title);

    const group = new THREE.Group();
    group.name = `archetype-mountain-${variant}`;

    const isSavanna = variant === 'savanna';
    const isCave = variant === 'cave';
    const isPine = variant === 'pine';

    const groundMat = new THREE.MeshStandardMaterial({
        color: isSavanna ? 0x6c7c48 : palette.grassMatte,
        roughness: 0.92,
        metalness: 0.02,
        bumpMap: textures.bumpTex,
        bumpScale: 0.018
    });
    const terraceMat = new THREE.MeshStandardMaterial({
        color: isSavanna ? 0x7f8e54 : palette.grassLight,
        roughness: 0.90,
        metalness: 0.02,
        bumpMap: textures.bumpTex,
        bumpScale: 0.016
    });
    const rockDarkMat = new THREE.MeshStandardMaterial({
        color: palette.rockDark, roughness: 0.90, metalness: 0.05, bumpMap: textures.bumpTex, bumpScale: 0.026
    });
    const rockMidMat = new THREE.MeshStandardMaterial({
        color: palette.rockMid, roughness: 0.86, metalness: 0.06, bumpMap: textures.bumpTex, bumpScale: 0.022
    });
    const pathMat = new THREE.MeshStandardMaterial({
        color: 0xa08969, roughness: 0.92, metalness: 0.02
    });
    const woodMat = new THREE.MeshStandardMaterial({
        color: palette.woodWarm, roughness: 0.80, metalness: 0.04
    });
    const darkWoodMat = new THREE.MeshStandardMaterial({
        color: palette.woodDark, roughness: 0.86, metalness: 0.04
    });
    const roofMat = new THREE.MeshStandardMaterial({
        color: palette.roofBanjar, roughness: 0.78, metalness: 0.06
    });
    const foliageA = new THREE.MeshStandardMaterial({
        color: palette.foliageMid, roughness: 0.88, metalness: 0.02
    });
    const foliageB = new THREE.MeshStandardMaterial({
        color: palette.foliageDeep, roughness: 0.90, metalness: 0.02
    });
    const caveDarkMat = new THREE.MeshStandardMaterial({
        color: 0x0d131a, roughness: 0.96, metalness: 0.0
    });

    // Base turf disc flush inside rim
    const deckDisc = buildFullDeckDisc(THREE, groundMat, PLINTH_DECK_R);
    group.add(deckDisc);

    if (isCave) {
        // Limestone karst cliff with deep arched cave mouth + wooden boardwalk trail
        const baseStep = new THREE.Mesh(new THREE.CylinderGeometry(3.85, 4.15, 0.34, 14), rockDarkMat);
        baseStep.position.set(0, 0.16, -0.55);
        setShadowFlags(baseStep, true, true);
        group.add(baseStep);

        const cliffMain = new THREE.Mesh(new THREE.DodecahedronGeometry(2.45, 0), rockMidMat);
        cliffMain.scale.set(1.48, 1.05, 0.86);
        cliffMain.position.set(0, 1.65, -1.55);
        setShadowFlags(cliffMain, true, true);
        group.add(cliffMain);

        const cliffLeft = new THREE.Mesh(new THREE.DodecahedronGeometry(1.55, 0), rockDarkMat);
        cliffLeft.scale.set(1.08, 0.95, 0.92);
        cliffLeft.position.set(-2.25, 1.15, -1.05);
        setShadowFlags(cliffLeft, true, true);
        group.add(cliffLeft);

        const cliffRight = new THREE.Mesh(new THREE.DodecahedronGeometry(1.48, 0), rockDarkMat);
        cliffRight.scale.set(1.05, 0.88, 0.88);
        cliffRight.position.set(2.25, 1.05, -1.05);
        setShadowFlags(cliffRight, true, true);
        group.add(cliffRight);

        // Recessed cave opening dark alcove
        const opening = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.08, 0.55, 12), caveDarkMat);
        opening.rotation.x = Math.PI / 2;
        opening.scale.set(1.0, 1.0, 1.25);
        opening.position.set(0, 0.88, -0.05);
        group.add(opening);

        // Wooden boardwalk leading right up to mouth
        for (let i = 0; i < 9; i++) {
            const plank = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.06, 0.24), woodMat);
            plank.position.set(Math.sin(i * 0.28) * 0.14, 0.04, 2.55 - i * 0.30);
            setShadowFlags(plank, true, true);
            group.add(plank);
        }

        // Accent trees framing karst arch
        [
            [-2.95, 0.0, 0.55, 0.96],
            [2.85, 0.0, 0.72, 0.88],
            [-1.35, 3.05, -1.65, 0.70],
            [1.45, 2.85, -1.75, 0.68]
        ].forEach(([x, y, z, sc], idx) => {
            const t = buildTropicalTree(THREE, darkWoodMat, foliageA, foliageB, sc, 40 + idx * 7);
            t.position.set(x, y, z);
            group.add(t);
        });
    } else {
        // Terraced low-poly hill/peak contour layers
        const tierDefs = variant === 'peak'
            ? [
                { rTop: 3.45, rBot: 4.10, h: 0.48, y: 0.22, x: 0, z: -0.35, mat: groundMat },
                { rTop: 2.48, rBot: 3.12, h: 0.68, y: 0.78, x: -0.15, z: -0.58, mat: terraceMat },
                { rTop: 1.52, rBot: 2.15, h: 0.82, y: 1.52, x: -0.05, z: -0.78, mat: rockMidMat },
                { rTop: 0.72, rBot: 1.25, h: 0.78, y: 2.26, x: 0.0, z: -0.82, mat: terraceMat }
            ]
            : [
                { rTop: 3.65, rBot: 4.20, h: 0.42, y: 0.20, x: 0, z: -0.25, mat: groundMat },
                { rTop: 2.65, rBot: 3.25, h: 0.52, y: 0.66, x: -0.18, z: -0.45, mat: terraceMat },
                { rTop: 1.58, rBot: 2.18, h: 0.52, y: 1.16, x: 0.0, z: -0.62, mat: terraceMat }
            ];

        tierDefs.forEach((td, i) => {
            const cyl = new THREE.Mesh(
                new THREE.CylinderGeometry(td.rTop, td.rBot, td.h, 11 + i),
                td.mat
            );
            cyl.position.set(td.x, td.y, td.z);
            cyl.rotation.y = i * 0.42;
            setShadowFlags(cyl, true, true);
            group.add(cyl);
        });

        // Clean curved stone trail steps resting flush on each terraced plateau
        tierDefs.forEach((td, i) => {
            const stepTopY = td.y + td.h * 0.5 + 0.02;
            const ang = (i % 2 === 0 ? 0.18 : -0.14);
            const r = td.rTop * 0.88;
            const sx = td.x + Math.sin(ang) * r;
            const sz = td.z + Math.cos(ang) * r;
            const pad = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.48), pathMat);
            pad.position.set(sx, stepTopY, sz);
            pad.rotation.y = ang;
            setShadowFlags(pad, true, true);
            group.add(pad);
        });
        // Two entry paving stones at base
        [[-0.22, 3.35], [0.16, 3.78]].forEach(([px, pz]) => {
            const entry = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.06, 7), pathMat);
            entry.position.set(px, 0.03, pz);
            setShadowFlags(entry, true, true);
            group.add(entry);
        });

        // Summit viewing gazebo (gardu pandang) seated flush on top plateau
        const topTier = tierDefs[tierDefs.length - 1];
        const gazebo = buildGazebo(THREE, woodMat, darkWoodMat, roofMat, 1.38, 1.12);
        gazebo.position.set(topTier.x, topTier.y + topTier.h * 0.5 - 0.02, topTier.z);
        gazebo.scale.setScalar(variant === 'peak' ? 0.82 : 0.94);
        group.add(gazebo);

        // Accent limestone boulders
        [
            [-2.45, 0.46, 1.15, 0.52, 0.34, 0.46],
            [2.52, 0.44, 0.95, 0.46, 0.30, 0.42],
            [1.62, 1.04, 0.25, 0.34, 0.24, 0.30]
        ].forEach(([x, y, z, sx, sy, sz]) => {
            const g = new THREE.DodecahedronGeometry(1, 0);
            g.scale(sx, sy, sz);
            const m = new THREE.Mesh(g, rockMidMat);
            m.position.set(x, y, z);
            m.rotation.y = rand() * Math.PI * 2;
            setShadowFlags(m, true, true);
            group.add(m);
        });

        // Forest canopy cluster (pine for Mentaos, Meratus broadleaf otherwise)
        const treeSpots = isPine
            ? [
                [-2.65, 0.42, -0.45, 1.05],
                [2.55, 0.42, -0.65, 0.96],
                [-1.95, 0.92, -1.65, 0.92],
                [1.92, 0.92, -1.55, 0.98],
                [-3.05, 0.40, 1.25, 0.82],
                [2.85, 0.40, 1.35, 0.86]
            ]
            : (isSavanna
                ? [
                    [-2.95, 0.42, -0.85, 0.78],
                    [2.85, 0.42, -1.15, 0.72]
                ]
                : [
                    [-2.65, 0.42, -0.65, 0.95],
                    [2.55, 0.42, -0.75, 0.92],
                    [-1.88, 0.92, -1.62, 0.88],
                    [1.82, 0.92, -1.58, 0.84],
                    [-2.95, 0.40, 1.25, 0.78]
                ]);

        treeSpots.forEach(([x, y, z, sc], idx) => {
            const t = isPine
                ? buildPineTree(THREE, darkWoodMat, idx % 2 === 0 ? foliageA : foliageB, sc)
                : buildTropicalTree(THREE, darkWoodMat, idx % 2 === 0 ? foliageA : foliageB, foliageB, sc, 71 + idx * 13);
            t.position.set(x, y, z);
            group.add(t);
        });
    }

    return {
        group,
        customDeck: true,
        setTheme: nextPalette => {
            groundMat.color.setHex(isSavanna ? 0x6c7c48 : nextPalette.grassMatte);
            terraceMat.color.setHex(isSavanna ? 0x7f8e54 : nextPalette.grassLight);
            rockDarkMat.color.setHex(nextPalette.rockDark);
            rockMidMat.color.setHex(nextPalette.rockMid);
            woodMat.color.setHex(nextPalette.woodWarm);
            darkWoodMat.color.setHex(nextPalette.woodDark);
            roofMat.color.setHex(nextPalette.roofBanjar);
            foliageA.color.setHex(nextPalette.foliageMid);
            foliageB.color.setHex(nextPalette.foliageDeep);
        }
    };
}
