/**
 * Archetype: Park (taman / alun-alun / menara / RTH / waterpark / kebun raya / labirin)
 * Circular paved plaza with concentric stone inlays, central hero focal element
 * (tower / waterpark slide / monument / hedge maze), benches, planters, and lamps.
 */

import {
    PLINTH_DECK_R,
    createCourtyardTileTexture,
    paintCourtyardTileCanvas,
    createWaterMaterial,
    buildFullDeckDisc,
    buildBench,
    buildLampPost,
    buildPottedPalm,
    buildTropicalTree,
    setShadowFlags
} from '../materials.js?v=1';

export function buildModel(ctx) {
    const { THREE, palette, materials, textures, config } = ctx;
    const variant = config.variant || 'garden';

    const group = new THREE.Group();
    group.name = `archetype-park-${variant}`;

    const tileTex = createCourtyardTileTexture(THREE, palette.deckTileA, palette.deckTileB, palette.plinthSeam);
    const plazaMat = new THREE.MeshStandardMaterial({
        map: tileTex, roughness: 0.78, metalness: 0.06, bumpMap: textures.bumpTex, bumpScale: 0.012
    });
    const grassMat = new THREE.MeshStandardMaterial({
        color: palette.grassMatte, roughness: 0.90, metalness: 0.02
    });
    const hedgeMat = new THREE.MeshStandardMaterial({
        color: palette.foliageDeep, roughness: 0.88, metalness: 0.02
    });
    const stoneLightMat = new THREE.MeshStandardMaterial({
        color: palette.marbleLight, roughness: 0.74, metalness: 0.08
    });
    const stoneMidMat = new THREE.MeshStandardMaterial({
        color: palette.marbleMid, roughness: 0.78, metalness: 0.10
    });
    const accentMetal = new THREE.MeshStandardMaterial({
        color: palette.domeGold, roughness: 0.34, metalness: 0.72
    });
    const woodMat = new THREE.MeshStandardMaterial({
        color: palette.woodWarm, roughness: 0.80, metalness: 0.04
    });
    const foliageA = new THREE.MeshStandardMaterial({
        color: palette.foliageMid, roughness: 0.86, metalness: 0.02
    });
    const foliageB = new THREE.MeshStandardMaterial({
        color: palette.foliageDeep, roughness: 0.90, metalness: 0.02
    });

    // Base circular paved plaza flush inside plinth rim
    const deck = buildFullDeckDisc(THREE, plazaMat, PLINTH_DECK_R);
    group.add(deck);

    // Subtle concentric green lawn ring surrounding center
    const lawnRing = new THREE.Mesh(
        new THREE.RingGeometry(2.05, 3.65, 36),
        grassMat
    );
    lawnRing.rotation.x = -Math.PI / 2;
    lawnRing.position.y = 0.012;
    lawnRing.receiveShadow = true;
    group.add(lawnRing);

    let waterMat = null;

    if (variant === 'tower') {
        // Menara Pandang Banjarmasin stylized observation tower
        const base = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.32, 2.25), stoneMidMat);
        base.position.y = 0.16;
        setShadowFlags(base, true, true);
        group.add(base);

        // 4 tapered corner steel-stone piers
        [[-0.78, -0.78], [0.78, -0.78], [-0.78, 0.78], [0.78, 0.78]].forEach(([px, pz]) => {
            const pier = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.05, 0.18), stoneLightMat);
            pier.position.set(px, 1.82, pz);
            setShadowFlags(pier, true, true);
            group.add(pier);
        });

        // 3 observation decks stepping upward with subtle safety railings
        [1.15, 2.25, 3.35].forEach((dy, idx) => {
            const sz = 2.05 - idx * 0.22;
            const deckTier = new THREE.Mesh(new THREE.BoxGeometry(sz, 0.16, sz), stoneMidMat);
            deckTier.position.y = dy;
            setShadowFlags(deckTier, true, true);
            group.add(deckTier);

            const half = sz * 0.48;
            [[0, half, sz * 0.96, 0.04], [0, -half, sz * 0.96, 0.04], [half, 0, 0.04, sz * 0.96], [-half, 0, 0.04, sz * 0.96]].forEach(([rx, rz, rw, rd]) => {
                const rail = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.045, rd), accentMetal);
                rail.position.set(rx, dy + 0.30, rz);
                group.add(rail);
            });
        });

        const crown = new THREE.Mesh(new THREE.ConeGeometry(1.18, 0.72, 4), accentMetal);
        crown.rotation.y = Math.PI / 4;
        crown.position.y = 3.78;
        setShadowFlags(crown, true, true);
        group.add(crown);
    } else if (variant === 'waterpark') {
        // Shallow flush splash pool + stylized curving slide
        const basinRim = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.16, 10, 36), stoneLightMat);
        basinRim.rotation.x = Math.PI / 2;
        basinRim.position.y = 0.10;
        setShadowFlags(basinRim, true, true);
        group.add(basinRim);

        waterMat = createWaterMaterial(THREE, palette, {
            deepColor: 0x0b6b8e,
            shallowColor: 0x26b6d4,
            shoreZ: 0.0,
            shoreStrength: 0.16,
            rippleScale: 5.0
        });
        const pool = new THREE.Mesh(new THREE.CircleGeometry(2.12, 36), waterMat);
        pool.rotation.x = -Math.PI / 2;
        pool.position.y = 0.14;
        group.add(pool);

        const slideTower = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.95, 0.92), stoneMidMat);
        slideTower.position.set(-1.35, 0.97, -1.15);
        setShadowFlags(slideTower, true, true);
        group.add(slideTower);

        const slideMat = new THREE.MeshStandardMaterial({ color: 0x0e8da8, roughness: 0.38, metalness: 0.22 });
        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.95, 1.72, -1.0),
            new THREE.Vector3(0.05, 1.18, -0.35),
            new THREE.Vector3(0.75, 0.56, 0.35),
            new THREE.Vector3(0.82, 0.22, 0.85)
        ]);
        const slide = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.20, 10, false), slideMat);
        setShadowFlags(slide, true, true);
        group.add(slide);
    } else if (variant === 'maze') {
        // Low manicured hedge maze rings + center obelisk
        [
            { r: 2.05, arc: Math.PI * 1.65, rot: 0.2 },
            { r: 1.38, arc: Math.PI * 1.55, rot: 2.4 },
            { r: 0.78, arc: Math.PI * 1.45, rot: 4.5 }
        ].forEach(ring => {
            const g = new THREE.TorusGeometry(ring.r, 0.18, 6, 28, ring.arc);
            g.rotateX(Math.PI / 2);
            const m = new THREE.Mesh(g, hedgeMat);
            m.position.y = 0.34;
            m.rotation.y = ring.rot;
            m.scale.y = 2.0;
            setShadowFlags(m, true, true);
            group.add(m);
        });
        const obelisk = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.45, 4), stoneLightMat);
        obelisk.position.y = 0.72;
        setShadowFlags(obelisk, true, true);
        group.add(obelisk);
    } else {
        // Central monument plinth / obelisk / garden pavilion
        const base = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.68, 0.28, 24), stoneMidMat);
        base.position.y = 0.14;
        setShadowFlags(base, true, true);
        group.add(base);

        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.92, 0.85, 8), stoneLightMat);
        ped.position.y = 0.68;
        setShadowFlags(ped, true, true);
        group.add(ped);

        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.55, 4), variant === 'plaza' ? accentMetal : stoneLightMat);
        spire.rotation.y = Math.PI / 4;
        spire.position.y = 1.85;
        setShadowFlags(spire, true, true);
        group.add(spire);
    }

    // Benches & garden lamps around plaza perimeter (clean sightline)
    [
        [0, 2.75, Math.PI],
        [0, -2.75, 0]
    ].forEach(([bx, bz, ry]) => {
        const b = buildBench(THREE, woodMat, materials.ironDark);
        b.position.set(bx, 0, bz);
        b.rotation.y = ry;
        group.add(b);
    });

    [
        [-2.85, 1.85],
        [2.85, 1.85],
        [-2.85, -1.85],
        [2.85, -1.85]
    ].forEach(([lx, lz]) => {
        const lamp = buildLampPost(THREE, materials.ironDark, materials.lampGlow, 1.72);
        lamp.position.set(lx, 0, lz);
        group.add(lamp);
    });

    // Potted palms & perimeter canopy trees
    [
        [-3.45, 0.35, 0.88, 12],
        [3.45, 0.25, 0.84, 34]
    ].forEach(([tx, tz, sc, seed]) => {
        const t = buildTropicalTree(THREE, materials.woodDark, foliageA, foliageB, sc, seed);
        t.position.set(tx, 0, tz);
        group.add(t);
    });

    const p1 = buildPottedPalm(THREE, materials.pot, materials.trunk, materials.palmLeaf, materials.soil);
    p1.position.set(-2.95, 0, 2.35);
    p1.scale.setScalar(0.76);
    group.add(p1);

    const p2 = buildPottedPalm(THREE, materials.pot, materials.trunk, materials.palmLeaf, materials.soil);
    p2.position.set(2.95, 0, 2.35);
    p2.scale.setScalar(0.76);
    p2.rotation.y = 1.9;
    group.add(p2);

    return {
        group,
        customDeck: true,
        update: elapsed => {
            if (waterMat) waterMat.uniforms.uTime.value = elapsed;
        },
        setTheme: nextPalette => {
            if (tileTex.userData && tileTex.userData.canvas) {
                paintCourtyardTileCanvas(tileTex.userData.canvas, nextPalette.deckTileA, nextPalette.deckTileB, nextPalette.plinthSeam);
                tileTex.needsUpdate = true;
            }
            grassMat.color.setHex(nextPalette.grassMatte);
            hedgeMat.color.setHex(nextPalette.foliageDeep);
            stoneLightMat.color.setHex(nextPalette.marbleLight);
            stoneMidMat.color.setHex(nextPalette.marbleMid);
            accentMetal.color.setHex(nextPalette.domeGold);
            woodMat.color.setHex(nextPalette.woodWarm);
            foliageA.color.setHex(nextPalette.foliageMid);
            foliageB.color.setHex(nextPalette.foliageDeep);
            if (waterMat) {
                waterMat.uniforms.uFresnelColor.value.setHex(nextPalette.waterFresnel);
                waterMat.uniforms.uSunColor.value.setHex(nextPalette.waterSun);
                waterMat.uniforms.uFogColor.value.setHex(nextPalette.bg);
                waterMat.uniforms.uFogDensity.value = nextPalette.fogDensity;
            }
        }
    };
}
