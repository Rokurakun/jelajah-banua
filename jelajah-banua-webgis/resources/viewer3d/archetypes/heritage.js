/**
 * Archetype: Heritage (masjid / candi / museum / benteng / makam / cagar budaya / kampung adat)
 * Stylized tiered Banjar architecture (Bubungan Tinggi / Tajug / Candi / Bastion)
 * grounded on tiled courtyard with low parapet walls and garden lamps.
 */

import {
    PLINTH_DECK_R,
    createCourtyardTileTexture,
    paintCourtyardTileCanvas,
    buildFullDeckDisc,
    buildLampPost,
    buildPottedPalm,
    setShadowFlags
} from '../materials.js?v=1';

export function buildModel(ctx) {
    const { THREE, palette, materials, textures, config } = ctx;
    const variant = config.variant || 'banjar';

    const group = new THREE.Group();
    group.name = `archetype-heritage-${variant}`;

    const tileTex = createCourtyardTileTexture(THREE, palette.deckTileA, palette.deckTileB, palette.plinthSeam);
    const courtyardMat = new THREE.MeshStandardMaterial({
        map: tileTex, roughness: 0.78, metalness: 0.06, bumpMap: textures.bumpTex, bumpScale: 0.012
    });
    const stoneMat = new THREE.MeshStandardMaterial({
        color: palette.marbleMid, roughness: 0.80, metalness: 0.08, bumpMap: textures.bumpTex, bumpScale: 0.014
    });
    const stoneLightMat = new THREE.MeshStandardMaterial({
        color: palette.marbleLight, roughness: 0.72, metalness: 0.08
    });
    const wallMat = new THREE.MeshStandardMaterial({
        color: variant === 'candi' ? palette.terracotta : (variant === 'mosque' ? 0xd9dfe4 : 0xbca68a),
        roughness: 0.78,
        metalness: 0.06,
        bumpMap: textures.bumpTex,
        bumpScale: 0.014
    });
    const roofMat = new THREE.MeshStandardMaterial({
        color: variant === 'mosque' ? 0x2f5e4b : (variant === 'castle' ? 0x3b4d6b : palette.roofBanjar),
        roughness: 0.68,
        metalness: 0.14
    });
    const woodDarkMat = new THREE.MeshStandardMaterial({
        color: palette.woodDark, roughness: 0.84, metalness: 0.04
    });
    const goldMat = new THREE.MeshStandardMaterial({
        color: palette.domeGold, roughness: 0.34, metalness: 0.74
    });

    // Full tiled courtyard flush inside plinth rim
    const deck = buildFullDeckDisc(THREE, courtyardMat, PLINTH_DECK_R);
    group.add(deck);

    // Tiered stone podium
    const podium = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.28, 3.65), stoneMat);
    podium.position.set(0, 0.14, -0.25);
    setShadowFlags(podium, true, true);
    group.add(podium);

    const stepFront = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.14, 0.48), stoneLightMat);
    stepFront.position.set(0, 0.07, 1.80);
    setShadowFlags(stepFront, true, true);
    group.add(stepFront);

    if (variant === 'mosque') {
        // Traditional Banjar tiered Tajug roof mosque (e.g. Sultan Suriansyah)
        const body = new THREE.Mesh(new THREE.BoxGeometry(3.25, 1.28, 2.75), wallMat);
        body.position.set(0, 0.92, -0.25);
        setShadowFlags(body, true, true);
        group.add(body);

        // Tiered pyramidal roofs
        [
            { w: 4.05, h: 0.88, y: 1.92 },
            { w: 2.95, h: 0.78, y: 2.66 },
            { w: 1.85, h: 0.68, y: 3.30 }
        ].forEach(t => {
            const cone = new THREE.Mesh(new THREE.ConeGeometry(t.w * 0.72, t.h, 4), roofMat);
            cone.rotation.y = Math.PI / 4;
            cone.position.set(0, t.y, -0.25);
            setShadowFlags(cone, true, true);
            group.add(cone);
        });

        const mustaka = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), goldMat);
        mustaka.position.set(0, 3.74, -0.25);
        setShadowFlags(mustaka, true, false);
        group.add(mustaka);

        // Timber perimeter porch posts
        [-1.65, -0.55, 0.55, 1.65].forEach(px => {
            const col = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.24, 0.11), woodDarkMat);
            col.position.set(px, 0.90, 1.22);
            setShadowFlags(col, true, true);
            group.add(col);
        });
    } else if (variant === 'candi') {
        // Tiered terracotta Hindu-Buddhist Candi Agung temple
        [
            { w: 3.3, h: 0.52, y: 0.54 },
            { w: 2.45, h: 0.72, y: 1.16 },
            { w: 1.65, h: 0.88, y: 1.96 },
            { w: 0.98, h: 0.68, y: 2.74 }
        ].forEach(t => {
            const blk = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.w * 0.88), wallMat);
            blk.position.set(0, t.y, -0.25);
            setShadowFlags(blk, true, true);
            group.add(blk);
        });
        const crown = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.65, 4), stoneMat);
        crown.rotation.y = Math.PI / 4;
        crown.position.set(0, 3.40, -0.25);
        setShadowFlags(crown, true, true);
        group.add(crown);
    } else if (variant === 'fort') {
        // Low bastion stone fort wall & corner watchtowers
        const keep = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.18, 1.95), stoneMat);
        keep.position.set(0, 0.87, -0.35);
        setShadowFlags(keep, true, true);
        group.add(keep);

        const roof = new THREE.Mesh(new THREE.ConeGeometry(2.05, 0.78, 4), roofMat);
        roof.rotation.y = Math.PI / 4;
        roof.scale.set(1.12, 1.0, 0.88);
        roof.position.set(0, 1.84, -0.35);
        setShadowFlags(roof, true, true);
        group.add(roof);

        [[-1.85, 1.15], [1.85, 1.15], [-1.85, -1.65], [1.85, -1.65]].forEach(([bx, bz]) => {
            const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 1.48, 8), stoneLightMat);
            tower.position.set(bx, 0.96, bz);
            setShadowFlags(tower, true, true);
            group.add(tower);
        });
    } else {
        // Rumah Banjar Bubungan Tinggi / Museum / Pendopo silhouette
        const stiltsY = 0.28;
        [-1.35, -0.45, 0.45, 1.35].forEach(sx => {
            [-1.15, 0.65].forEach(sz => {
                const stilt = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.46, 0.11), woodDarkMat);
                stilt.position.set(sx, stiltsY + 0.23, sz);
                setShadowFlags(stilt, true, true);
                group.add(stilt);
            });
        });

        const body = new THREE.Mesh(new THREE.BoxGeometry(3.25, 1.05, 2.05), wallMat);
        body.position.set(0, stiltsY + 0.96, -0.25);
        setShadowFlags(body, true, true);
        group.add(body);

        // Tall steep iconic Bubungan Tinggi ridge roof
        const steepShape = new THREE.Shape();
        steepShape.moveTo(-1.82, 0);
        steepShape.lineTo(0, 1.72);
        steepShape.lineTo(1.82, 0);
        steepShape.closePath();

        const steepGeom = new THREE.ExtrudeGeometry(steepShape, { depth: 2.38, bevelEnabled: false });
        steepGeom.translate(0, 0, -1.19);
        const steepRoof = new THREE.Mesh(steepGeom, roofMat);
        steepRoof.position.set(0, stiltsY + 1.44, -0.25);
        steepRoof.rotation.y = Math.PI / 2;
        setShadowFlags(steepRoof, true, true);
        group.add(steepRoof);

        // Lower wing roofs flanking main gable
        [-1.65, 1.65].forEach(wx => {
            const wing = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 1.85), roofMat);
            wing.position.set(wx, stiltsY + 1.42, -0.25);
            wing.rotation.z = wx < 0 ? 0.34 : -0.34;
            setShadowFlags(wing, true, true);
            group.add(wing);
        });

        // Carved ridge finial ornament
        const ridgeBar = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.08, 0.08), goldMat);
        ridgeBar.position.set(0, stiltsY + 3.16, -0.25);
        group.add(ridgeBar);
    }

    // Low perimeter parapet corner pillars & garden lamps (clear framing in 3/4 view)
    [
        [-3.05, 1.72],
        [3.05, 1.72],
        [-3.05, -2.35],
        [3.05, -2.35]
    ].forEach(([lx, lz]) => {
        const lamp = buildLampPost(THREE, materials.ironDark, materials.lampGlow, 1.65);
        lamp.position.set(lx, 0, lz);
        group.add(lamp);
    });

    const palmL = buildPottedPalm(THREE, materials.pot, materials.trunk, materials.palmLeaf, materials.soil);
    palmL.position.set(-2.55, 0, 2.35);
    palmL.scale.setScalar(0.82);
    group.add(palmL);

    const palmR = buildPottedPalm(THREE, materials.pot, materials.trunk, materials.palmLeaf, materials.soil);
    palmR.position.set(2.55, 0, 2.35);
    palmR.scale.setScalar(0.78);
    palmR.rotation.y = 1.6;
    group.add(palmR);

    return {
        group,
        customDeck: true,
        setTheme: nextPalette => {
            if (tileTex.userData && tileTex.userData.canvas) {
                paintCourtyardTileCanvas(tileTex.userData.canvas, nextPalette.deckTileA, nextPalette.deckTileB, nextPalette.plinthSeam);
                tileTex.needsUpdate = true;
            }
            stoneMat.color.setHex(nextPalette.marbleMid);
            stoneLightMat.color.setHex(nextPalette.marbleLight);
            woodDarkMat.color.setHex(nextPalette.woodDark);
            goldMat.color.setHex(nextPalette.domeGold);
            if (variant !== 'candi' && variant !== 'mosque') {
                roofMat.color.setHex(nextPalette.roofBanjar);
            }
        }
    };
}
