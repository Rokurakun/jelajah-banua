/**
 * Jelajah Banua — Bespoke Photo-Accurate Model: Pasar Terapung Lok Baintan
 * Reference Photo: images/Pasar Terapung Lok Baintan.jpg
 *
 * VISUAL SPEC (from real photograph):
 * - Silhouette: Rustic village riverside market — a row of weathered grey-brown wooden
 *   stilt houses (rumah panggung) standing on timber pilings along the back bank, facing
 *   a dense lively fleet of slender jukung boats sweeping diagonally across the river.
 * - Palette:
 *   - Stilt houses: weathered grey-brown timber planks (#6e6357, #7a6654), with distinct
 *     photo-matched metal roofs: dark rusty-brown (#65362b), weathered terracotta-red
 *     corrugated gable (#a3403c), dark charcoal-brown (#4b433c), and muted sky-steel blue
 *     (#4f7f9e).
 *   - River: warm muddy olive-brown Sungai Martapura (#5b5332 / #3d3720).
 *   - Boats: slender wooden jukung with signature bright-muted cobalt blue (#2c6896) and
 *     crimson red (#9e3933) gunwales/hulls, plus natural aged dark teak wood (#574231).
 *   - Produce & Vendors: heaps of vibrant-natural green leafy vegetables, green banana
 *     hands, green-yellow citrus baskets; women vendors in muted kerudung (magenta/rose,
 *     ochre, teal, cream) + wide woven conical tanggui hats.
 * - Iconic Features:
 *   1. Four distinct wooden stilt houses on tall pilings with varied roof colors (rust,
 *      red gable hero house, dark brown, blue).
 *   2. Diagonal cluster of 6 colorful blue/red/wood jukung boats brimming with greens & fruit.
 *   3. Small motorized wooden tourist klotok moored near the right bank.
 * - Proportions & Grounding: Wide river covering front 68% of plinth; bank edge at z = -1.35;
 *   all stilts plunged into river bed (y = -0.17); all boats flush on waterline (y = -0.02);
 *   zero overflow past plinth inner radius (4.78).
 */

import {
    PLINTH_DECK_R,
    createWoodTexture,
    createWaterMaterial,
    buildJukungBoat,
    buildTropicalTree,
    setShadowFlags
} from '../materials.js?v=1';

function buildGableRoof(THREE, width, depth, ridgeHeight, mat) {
    const shape = new THREE.Shape();
    shape.moveTo(-depth * 0.5, 0);
    shape.lineTo(0, ridgeHeight);
    shape.lineTo(depth * 0.5, 0);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
    geo.translate(0, 0, -width * 0.5);
    geo.rotateY(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    return setShadowFlags(mesh, true, true);
}

function buildStiltHouse(THREE, { width, depth, wallH, stiltH, wallMat, roofMat, darkWoodMat, gable = true }) {
    const g = new THREE.Group();

    // Tall timber stilts descending below waterline into river bed
    const colsX = width > 1.7 ? [-width * 0.44, 0, width * 0.44] : [-width * 0.42, width * 0.42];
    const colsZ = [-depth * 0.42, depth * 0.42];
    colsX.forEach(x => {
        colsZ.forEach(z => {
            const post = new THREE.Mesh(
                new THREE.CylinderGeometry(0.052, 0.062, stiltH + 0.18, 6),
                darkWoodMat
            );
            post.position.set(x, (stiltH - 0.18) * 0.5, z);
            setShadowFlags(post, true, true);
            g.add(post);
        });
    });

    // Timber floor deck + slight front porch overhang
    const floor = new THREE.Mesh(new THREE.BoxGeometry(width + 0.14, 0.10, depth + 0.42), darkWoodMat);
    floor.position.set(0, stiltH, 0.16);
    setShadowFlags(floor, true, true);
    g.add(floor);

    // Main weathered wooden plank walls
    const wall = new THREE.Mesh(new THREE.BoxGeometry(width, wallH, depth), wallMat);
    wall.position.set(0, stiltH + 0.05 + wallH * 0.5, 0);
    setShadowFlags(wall, true, true);
    g.add(wall);

    // Dark recessed doorway/window shutters
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.32, wallH * 0.62, 0.06), darkWoodMat);
    door.position.set(width * 0.12, stiltH + 0.05 + wallH * 0.31, depth * 0.5 + 0.01);
    g.add(door);

    const roofY = stiltH + 0.05 + wallH;
    if (gable) {
        const roof = buildGableRoof(THREE, width + 0.34, depth + 0.52, wallH * 0.72, roofMat);
        roof.position.set(0, roofY, 0.06);
        g.add(roof);
    } else {
        // Rotate 4-sided ConeGeometry on geometry BEFORE scaling!
        const rGeo = new THREE.ConeGeometry(Math.max(width, depth) * 0.78, wallH * 0.74, 4);
        rGeo.rotateY(Math.PI / 4);
        rGeo.scale(1.08, 1, (depth / width) * 1.12);
        const roof = new THREE.Mesh(rGeo, roofMat);
        roof.position.set(0, roofY + wallH * 0.36, 0.04);
        setShadowFlags(roof, true, true);
        g.add(roof);
    }
    return g;
}

export function buildModel(ctx) {
    const { THREE, palette, textures } = ctx;

    const group = new THREE.Group();
    group.name = 'bespoke-pasar-terapung-lok-baintan';

    const plankTex = createWoodTexture(THREE, '#726456', '#4d4136');
    const wallAgedMat = new THREE.MeshStandardMaterial({
        map: plankTex, roughness: 0.88, metalness: 0.03
    });
    const wallWarmMat = new THREE.MeshStandardMaterial({
        color: 0x8d7052, roughness: 0.86, metalness: 0.03, bumpMap: textures.bumpTex, bumpScale: 0.014
    });
    const darkWoodMat = new THREE.MeshStandardMaterial({
        color: 0x453528, roughness: 0.90, metalness: 0.03
    });
    const roofRustMat = new THREE.MeshStandardMaterial({
        color: 0x67382d, roughness: 0.78, metalness: 0.16, bumpMap: textures.bumpTex, bumpScale: 0.016
    });
    const roofRedMat = new THREE.MeshStandardMaterial({
        color: 0xa23f3b, roughness: 0.72, metalness: 0.14, bumpMap: textures.bumpTex, bumpScale: 0.016
    });
    const roofCharcoalMat = new THREE.MeshStandardMaterial({
        color: 0x4b423a, roughness: 0.82, metalness: 0.12
    });
    const roofBlueMat = new THREE.MeshStandardMaterial({
        color: 0x4d7fa0, roughness: 0.68, metalness: 0.18
    });

    // Boat hulls matching photo: cobalt blue, crimson red, dark weathered wood
    const hullBlue = new THREE.MeshStandardMaterial({ color: 0x2c6896, roughness: 0.68, metalness: 0.08 });
    const hullRed = new THREE.MeshStandardMaterial({ color: 0x9c3933, roughness: 0.70, metalness: 0.06 });
    const hullTeak = new THREE.MeshStandardMaterial({ color: 0x564130, roughness: 0.80, metalness: 0.05 });
    const hullGreen = new THREE.MeshStandardMaterial({ color: 0x3f6e49, roughness: 0.70, metalness: 0.08 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x382b22, roughness: 0.86 });

    // Lush natural produce (greens, bananas, citrus)
    const greensMat = new THREE.MeshStandardMaterial({ color: 0x4a7d39, roughness: 0.82 });
    const bananaMat = new THREE.MeshStandardMaterial({ color: 0x7c983f, roughness: 0.76 });
    const citrusMat = new THREE.MeshStandardMaterial({ color: 0xb78b36, roughness: 0.74 });
    const basketMat = new THREE.MeshStandardMaterial({ color: 0x5a7f98, roughness: 0.78 });
    const tangguiMat = new THREE.MeshStandardMaterial({ color: 0xb59564, roughness: 0.88 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x8e664b, roughness: 0.78 });
    const hijabMats = [
        new THREE.MeshStandardMaterial({ color: 0xb43e70, roughness: 0.82 }), // rose-magenta kerudung
        new THREE.MeshStandardMaterial({ color: 0xc2983b, roughness: 0.82 }), // ochre yellow
        new THREE.MeshStandardMaterial({ color: 0x357c85, roughness: 0.82 }), // teal
        new THREE.MeshStandardMaterial({ color: 0xab4c3d, roughness: 0.82 }), // coral-red
        new THREE.MeshStandardMaterial({ color: 0xc5b296, roughness: 0.82 })  // cream
    ];

    // 1. Full river bed + muddy olive-brown Martapura river water flush inside plinth rim
    const bed = new THREE.Mesh(
        new THREE.CircleGeometry(PLINTH_DECK_R, 48),
        new THREE.MeshStandardMaterial({ color: 0x262213, roughness: 0.95 })
    );
    bed.rotation.x = -Math.PI / 2;
    bed.position.y = -0.17;
    bed.receiveShadow = true;
    group.add(bed);

    const riverWaterMat = createWaterMaterial(THREE, palette, {
        deepColor: 0x3c361d,
        shallowColor: 0x625a34,
        fresnelColor: 0x9aa47b,
        shoreZ: -1.45,
        shoreStrength: 0.16,
        rippleScale: 3.3,
        opacity: 0.96
    });
    const river = new THREE.Mesh(new THREE.CircleGeometry(PLINTH_DECK_R, 48), riverWaterMat);
    river.rotation.x = -Math.PI / 2;
    river.position.y = -0.04;
    group.add(river);

    // 2. Row of Weathered Wooden Stilt Houses along back riverbank (clean roof separation)
    const hRust = buildStiltHouse(THREE, {
        width: 1.40, depth: 1.18, wallH: 0.94, stiltH: 0.72,
        wallMat: wallAgedMat, roofMat: roofRustMat, darkWoodMat, gable: true
    });
    hRust.position.set(-3.08, 0, -1.52);
    hRust.rotation.y = 0.26;
    group.add(hRust);

    const hRedHero = buildStiltHouse(THREE, {
        width: 1.76, depth: 1.32, wallH: 1.00, stiltH: 0.76,
        wallMat: wallAgedMat, roofMat: roofRedMat, darkWoodMat, gable: true
    });
    hRedHero.position.set(-1.12, 0, -2.08);
    hRedHero.rotation.y = 0.08;
    group.add(hRedHero);

    const hDark = buildStiltHouse(THREE, {
        width: 1.48, depth: 1.16, wallH: 0.88, stiltH: 0.68,
        wallMat: wallAgedMat, roofMat: roofCharcoalMat, darkWoodMat, gable: false
    });
    hDark.position.set(0.92, 0, -2.28);
    hDark.rotation.y = -0.06;
    group.add(hDark);

    const hBlue = buildStiltHouse(THREE, {
        width: 1.44, depth: 1.12, wallH: 0.86, stiltH: 0.66,
        wallMat: wallWarmMat, roofMat: roofBlueMat, darkWoodMat, gable: true
    });
    hBlue.position.set(2.68, 0, -1.68);
    hBlue.rotation.y = -0.24;
    group.add(hBlue);

    // Subtle lush trees peeking behind stilt houses
    const tMatA = new THREE.MeshStandardMaterial({ color: 0x2e5a36, roughness: 0.88 });
    const tMatB = new THREE.MeshStandardMaterial({ color: 0x21442a, roughness: 0.92 });
    [
        [-2.25, -3.15, 0.92, 11],
        [0.12, -3.35, 0.82, 23],
        [2.25, -3.05, 0.78, 37]
    ].forEach(([tx, tz, sc, sd]) => {
        const tree = buildTropicalTree(THREE, darkWoodMat, tMatA, tMatB, sc, sd);
        tree.position.set(tx, -0.08, tz);
        group.add(tree);
    });

    // 3. Dense diagonal fleet of 6 blue/red/wood jukung boats (clean water separation between tips)
    const boatDefs = [
        { x: -1.96, z: 0.18, ry: 0.34, len: 2.28, hull: hullRed, produce: [bananaMat, greensMat], shirt: 0, phase: 0.1 },
        { x: 0.18, z: 0.06, ry: 0.28, len: 2.34, hull: hullBlue, produce: [greensMat, bananaMat], shirt: 1, phase: 1.1 },
        { x: -1.42, z: 1.38, ry: 0.30, len: 2.36, hull: hullRed, produce: [greensMat, citrusMat], shirt: 2, phase: 2.2 },
        { x: 0.84, z: 1.24, ry: 0.26, len: 2.28, hull: hullBlue, produce: [greensMat, bananaMat], shirt: 3, phase: 3.1 },
        { x: -0.78, z: 2.68, ry: 0.30, len: 2.18, hull: hullTeak, produce: [citrusMat, greensMat], shirt: 4, phase: 4.0 },
        { x: 1.72, z: 2.32, ry: 0.22, len: 2.08, hull: hullRed, produce: [citrusMat, citrusMat], shirt: 0, phase: 4.9 }
    ];

    const floating = [];
    boatDefs.forEach(bd => {
        const boat = buildJukungBoat(THREE, bd.hull, trimMat, {
            length: bd.len,
            width: 0.50,
            depth: 0.21,
            vendor: true,
            shirtMat: hijabMats[bd.shirt],
            hatMat: tangguiMat,
            skinMat,
            basketMat,
            produce: bd.produce.map(m => ({ mat: m }))
        });
        boat.position.set(bd.x, -0.02, bd.z);
        boat.rotation.y = bd.ry;
        group.add(boat);
        floating.push({ mesh: boat, baseY: -0.02, phase: bd.phase });
    });

    // Small green/red motorized tourist klotok moored near the right stilt house
    const klotok = buildJukungBoat(THREE, hullGreen, trimMat, {
        length: 2.05, width: 0.58, depth: 0.24
    });
    klotok.position.set(2.85, -0.02, 0.25);
    klotok.rotation.y = -0.35;
    group.add(klotok);

    const kRoof = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.06, 0.52), roofBlueMat);
    kRoof.position.set(2.85, 0.50, 0.25);
    kRoof.rotation.y = -0.35;
    setShadowFlags(kRoof, true, true);
    group.add(kRoof);
    [[-0.42, -0.20], [0.42, -0.20], [-0.42, 0.20], [0.42, 0.20]].forEach(([dx, dz]) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 6), darkWoodMat);
        post.position.set(
            2.85 + dx * Math.cos(-0.35) + dz * Math.sin(-0.35),
            0.34,
            0.25 - dx * Math.sin(-0.35) + dz * Math.cos(-0.35)
        );
        group.add(post);
    });
    floating.push({ mesh: klotok, baseY: -0.02, phase: 2.7 });

    return {
        group,
        customDeck: true,
        camera: {
            target: [0, 0.55, -0.25],
            distanceScale: 1.06
        },
        update: elapsed => {
            riverWaterMat.uniforms.uTime.value = elapsed;
            floating.forEach(b => {
                b.mesh.position.y = b.baseY + Math.sin(elapsed * 1.15 + b.phase) * 0.015;
                b.mesh.rotation.z = Math.sin(elapsed * 0.85 + b.phase) * 0.012;
            });
        },
        setTheme: nextPalette => {
            riverWaterMat.uniforms.uFogColor.value.setHex(nextPalette.bg);
            riverWaterMat.uniforms.uFogDensity.value = nextPalette.fogDensity;
            riverWaterMat.uniforms.uSunColor.value.setHex(nextPalette.waterSun);
        }
    };
}
