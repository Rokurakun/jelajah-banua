/**
 * Archetype: Waterfall (air terjun / riam / waterfall)
 * Stepped matte cliff amphitheater, animated vertical water curtain shader(s),
 * flush turquoise plunge pool, lightweight mist sprites, and tropical foliage.
 */

import {
    PLINTH_DECK_R,
    createRng,
    createWaterMaterial,
    createWaterfallCurtainMaterial,
    buildTropicalTree,
    setShadowFlags
} from '../materials.js?v=1';

export function buildModel(ctx) {
    const { THREE, palette, textures, config } = ctx;
    const variant = config.variant || 'tiered';
    const rand = createRng(config.slug || config.title);

    const group = new THREE.Group();
    group.name = `archetype-waterfall-${variant}`;

    const rockDarkMat = new THREE.MeshStandardMaterial({
        color: palette.rockDark, roughness: 0.90, metalness: 0.06, bumpMap: textures.bumpTex, bumpScale: 0.028
    });
    const rockMidMat = new THREE.MeshStandardMaterial({
        color: palette.rockMid, roughness: 0.86, metalness: 0.06, bumpMap: textures.bumpTex, bumpScale: 0.024
    });
    const mossMat = new THREE.MeshStandardMaterial({
        color: palette.rockMoss, roughness: 0.92, metalness: 0.02, bumpMap: textures.bumpTex, bumpScale: 0.022
    });
    const woodMat = new THREE.MeshStandardMaterial({
        color: palette.woodDark, roughness: 0.88, metalness: 0.02
    });
    const foliageA = new THREE.MeshStandardMaterial({
        color: palette.foliageMid, roughness: 0.86, metalness: 0.02
    });
    const foliageB = new THREE.MeshStandardMaterial({
        color: palette.foliageDeep, roughness: 0.90, metalness: 0.02
    });
    const bedMat = new THREE.MeshStandardMaterial({
        color: 0x0c2b34, roughness: 0.94, metalness: 0.04
    });

    // Grounded circular plunge pool floor flush inside plinth rim
    const bed = new THREE.Mesh(new THREE.CircleGeometry(PLINTH_DECK_R, 44), bedMat);
    bed.rotation.x = -Math.PI / 2;
    bed.position.y = -0.16;
    bed.receiveShadow = true;
    group.add(bed);

    const poolWaterMat = createWaterMaterial(THREE, palette, {
        deepColor: 0x093c4f,
        shallowColor: 0x1690a8,
        shoreZ: 0.1,
        shoreStrength: 0.24,
        rippleScale: 4.8
    });
    const poolWater = new THREE.Mesh(new THREE.CircleGeometry(PLINTH_DECK_R, 44), poolWaterMat);
    poolWater.rotation.x = -Math.PI / 2;
    poolWater.position.y = -0.04;
    group.add(poolWater);

    // Stepped curved rock cliff amphitheater seated firmly into pool bed (stays within r <= 4.45)
    const cliffBlocks = [
        { x: 0, z: -2.55, w: 4.8, d: 2.35, h: 3.15, mat: rockMidMat, ry: 0 },
        { x: -1.95, z: -2.05, w: 2.55, d: 2.15, h: 2.55, mat: rockDarkMat, ry: 0.26 },
        { x: 1.95, z: -2.05, w: 2.55, d: 2.15, h: 2.40, mat: rockDarkMat, ry: -0.26 },
        { x: 0, z: -1.45, w: 3.6, d: 1.45, h: 1.48, mat: rockDarkMat, ry: 0.04 },
        { x: -2.75, z: -0.95, w: 1.85, d: 1.75, h: 1.55, mat: rockMidMat, ry: 0.42 },
        { x: 2.75, z: -0.95, w: 1.85, d: 1.75, h: 1.45, mat: rockMidMat, ry: -0.40 }
    ];

    cliffBlocks.forEach(b => {
        const geom = new THREE.BoxGeometry(b.w, b.h, b.d);
        const mesh = new THREE.Mesh(geom, b.mat);
        mesh.position.set(b.x, b.h * 0.5 - 0.16, b.z);
        mesh.rotation.y = b.ry;
        setShadowFlags(mesh, true, true);
        group.add(mesh);

        // Soft mossy cap slab
        const cap = new THREE.Mesh(
            new THREE.BoxGeometry(b.w * 0.94, 0.18, b.d * 0.92),
            mossMat
        );
        cap.position.set(b.x, b.h - 0.10, b.z);
        cap.rotation.y = b.ry;
        setShadowFlags(cap, true, true);
        group.add(cap);
    });

    // Sculpted flanking river boulders seated flush in pool
    [
        [-2.25, 0.65, 0.72, 0.42, 0.62],
        [2.35, 0.85, 0.78, 0.38, 0.68],
        [-1.35, 1.95, 0.52, 0.28, 0.46],
        [1.55, 2.05, 0.48, 0.24, 0.44],
        [0.05, 2.75, 0.42, 0.22, 0.36]
    ].forEach(([x, z, sx, sy, sz]) => {
        const g = new THREE.DodecahedronGeometry(1, 0);
        g.scale(sx, sy, sz);
        const m = new THREE.Mesh(g, rockMidMat);
        m.position.set(x, sy * 0.35 - 0.04, z);
        m.rotation.y = rand() * Math.PI * 2;
        setShadowFlags(m, true, true);
        group.add(m);
    });

    // Animated vertical waterfall curtain(s)
    const curtainMat = createWaterfallCurtainMaterial(THREE, palette);
    const streamDefs = variant === 'triple'
        ? [
            { x: -1.12, w: 0.72, h: 2.98, z: -1.30 },
            { x: 0, w: 0.96, h: 3.12, z: -1.24 },
            { x: 1.12, w: 0.68, h: 2.86, z: -1.32 }
        ]
        : (variant === 'cascade'
            ? [
                { x: -0.35, w: 1.45, h: 1.72, z: -1.36, topY: 3.05 },
                { x: 0.12, w: 1.78, h: 1.56, z: -0.70, topY: 1.48 }
            ]
            : [{ x: 0, w: 1.48, h: 3.12, z: -0.70 }]);

    streamDefs.forEach(s => {
        const h = s.h;
        const plane = new THREE.Mesh(new THREE.PlaneGeometry(s.w, h, 4, 8), curtainMat);
        const yBottom = s.topY != null ? s.topY - h : -0.05;
        plane.position.set(s.x, yBottom + h * 0.5, s.z);
        plane.rotation.x = -0.14;
        group.add(plane);
    });

    // Upper crest water lip feeding the fall
    const crest = new THREE.Mesh(new THREE.BoxGeometry(variant === 'triple' ? 3.2 : 1.75, 0.08, 1.05), poolWaterMat);
    crest.position.set(0, 3.04, -1.85);
    group.add(crest);

    // Lightweight low-overdraw mist particles rising from plunge base
    const mistCount = 24;
    const mistPos = new Float32Array(mistCount * 3);
    const mistMeta = new Float32Array(mistCount * 3);
    for (let i = 0; i < mistCount; i++) {
        mistMeta[i * 3 + 0] = (rand() - 0.5) * 2.2;
        mistMeta[i * 3 + 1] = rand();
        mistMeta[i * 3 + 2] = 0.25 + rand() * 0.35;
    }
    const mistGeom = new THREE.BufferGeometry();
    mistGeom.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
    const mistMat = new THREE.PointsMaterial({
        map: textures.sprayTex,
        color: palette.sprayColor,
        size: 0.72,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        sizeAttenuation: true
    });
    const mistPoints = new THREE.Points(mistGeom, mistMat);
    group.add(mistPoints);

    const updateMist = elapsed => {
        const attr = mistGeom.getAttribute('position');
        const arr = attr.array;
        for (let i = 0; i < mistCount; i++) {
            const bx = mistMeta[i * 3 + 0];
            const phase = mistMeta[i * 3 + 1];
            const speed = mistMeta[i * 3 + 2];
            const u = (elapsed * speed + phase) % 1.0;
            arr[i * 3 + 0] = bx + Math.sin(elapsed * 0.9 + i) * 0.14;
            arr[i * 3 + 1] = 0.05 + u * 0.92;
            arr[i * 3 + 2] = -0.35 + u * 0.58;
        }
        attr.needsUpdate = true;
    };
    updateMist(0);

    // Tropical canopy trees atop cliff terraces
    [
        [-2.25, 2.40, -2.15, 0.85, 3],
        [2.25, 2.25, -2.15, 0.82, 9],
        [-1.35, 3.00, -2.75, 0.72, 15],
        [1.45, 3.00, -2.65, 0.78, 21]
    ].forEach(([x, y, z, sc, seed]) => {
        const t = buildTropicalTree(THREE, woodMat, foliageA, foliageB, sc, seed);
        t.position.set(x, y, z);
        group.add(t);
    });

    return {
        group,
        customDeck: true,
        update: elapsed => {
            poolWaterMat.uniforms.uTime.value = elapsed;
            curtainMat.uniforms.uTime.value = elapsed;
            updateMist(elapsed);
        },
        setTheme: nextPalette => {
            rockDarkMat.color.setHex(nextPalette.rockDark);
            rockMidMat.color.setHex(nextPalette.rockMid);
            mossMat.color.setHex(nextPalette.rockMoss);
            foliageA.color.setHex(nextPalette.foliageMid);
            foliageB.color.setHex(nextPalette.foliageDeep);
            mistMat.color.setHex(nextPalette.sprayColor);
            poolWaterMat.uniforms.uFresnelColor.value.setHex(nextPalette.waterFresnel);
            poolWaterMat.uniforms.uSunColor.value.setHex(nextPalette.waterSun);
            poolWaterMat.uniforms.uFogColor.value.setHex(nextPalette.bg);
            poolWaterMat.uniforms.uFogDensity.value = nextPalette.fogDensity;
            curtainMat.uniforms.uFogColor.value.setHex(nextPalette.bg);
            curtainMat.uniforms.uFogDensity.value = nextPalette.fogDensity;
        }
    };
}
