/**
 * Jelajah Banua — Bespoke Photo-Accurate Model: Pasar Terapung Kuin
 * Reference Photo: images/Pasar Terapung Kuin.jpg
 *
 * VISUAL SPEC (from real photograph):
 * - Silhouette: Atmospheric, tightly packed historic dawn river market — NO modern pier
 *   and NO row of colorful stilt houses dominating the scene. Instead, 8 compact weathered
 *   dark-timber jukung boats huddle tightly in a bustling trading circle/mosaic right on
 *   the wide silvery-slate estuary of Muara Sungai Kuin.
 * - Palette:
 *   - River: deep cool slate-indigo rippling dawn water (#202d38 / #41525f) with soft
 *     silvery morning reflections (completely distinct from Lok Baintan's muddy olive
 *     and Siring's warm golden-brown).
 *   - Boats: aged dark espresso, weathered ebony, faded oxblood, and chalky driftwood
 *     cream hulls (#3a2c24, #4e3b30, #7c6f60, #5b3a34) — older & more rustic than
 *     Lok Baintan's bright blue/red hulls.
 *   - Produce: dense green-on-green heaps of leafy vegetables, limes/citrus (limau/jeruk),
 *     and green banana bunches filling every bow.
 *   - Vendors: woven conical tan tanggui palm hats + muted batik/hijab hues (burgundy,
 *     navy, mustard, dusty rose, teal, sage) with slender wooden paddles.
 * - Iconic Features:
 *   1. Tight radial/mosaic trading huddle of 8 weathered jukung boats bow-to-bow.
 *   2. Prominent wide woven tanggui hats resting on hulls and worn by traders.
 *   3. Subtle weathered dark timber mooring pilings along back-left edge (echoing upper
 *      left corner of the reference photo).
 * - Proportions & Grounding: 100% open river inside plinth inner radius (4.78);
 *   pilings rooted to river bed (y = -0.17); all hulls flush on waterline (y = -0.02).
 */

import {
    PLINTH_DECK_R,
    createWaterMaterial,
    buildJukungBoat,
    setShadowFlags
} from '../materials.js?v=1';

export function buildModel(ctx) {
    const { THREE, palette } = ctx;

    const group = new THREE.Group();
    group.name = 'bespoke-pasar-terapung-kuin';

    // Aged rustic timber palette directly from photo
    const hullEspresso = new THREE.MeshStandardMaterial({ color: 0x3b2c23, roughness: 0.86, metalness: 0.04 });
    const hullUmber = new THREE.MeshStandardMaterial({ color: 0x513d31, roughness: 0.84, metalness: 0.04 });
    const hullDriftwood = new THREE.MeshStandardMaterial({ color: 0x847668, roughness: 0.88, metalness: 0.02 });
    const hullOxblood = new THREE.MeshStandardMaterial({ color: 0x5c3934, roughness: 0.84, metalness: 0.04 });
    const trimDark = new THREE.MeshStandardMaterial({ color: 0x261d17, roughness: 0.90 });

    const greensMat = new THREE.MeshStandardMaterial({ color: 0x3c6438, roughness: 0.84 });
    const limeMat = new THREE.MeshStandardMaterial({ color: 0x6f8443, roughness: 0.78 });
    const bananaMat = new THREE.MeshStandardMaterial({ color: 0x6c873f, roughness: 0.78 });
    const basketMat = new THREE.MeshStandardMaterial({ color: 0x695948, roughness: 0.90 });
    const tangguiMat = new THREE.MeshStandardMaterial({ color: 0xb19263, roughness: 0.88 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x8b644a, roughness: 0.78 });
    const pilingMat = new THREE.MeshStandardMaterial({ color: 0x322820, roughness: 0.92 });

    // Rich traditional dawn batik/hijab hues (muted museum tones)
    const attireMats = [
        new THREE.MeshStandardMaterial({ color: 0x7e343c, roughness: 0.84 }), // burgundy
        new THREE.MeshStandardMaterial({ color: 0x3c5268, roughness: 0.84 }), // slate navy
        new THREE.MeshStandardMaterial({ color: 0x8c7138, roughness: 0.84 }), // muted mustard
        new THREE.MeshStandardMaterial({ color: 0x6d99a0, roughness: 0.84 }), // pale teal dawn hijab
        new THREE.MeshStandardMaterial({ color: 0x9b5a69, roughness: 0.84 }), // dusty rose
        new THREE.MeshStandardMaterial({ color: 0x4b5f4a, roughness: 0.84 })  // sage
    ];

    // 1. Deep slate-indigo reflective dawn river water filling entire plinth
    const bed = new THREE.Mesh(
        new THREE.CircleGeometry(PLINTH_DECK_R, 48),
        new THREE.MeshStandardMaterial({ color: 0x111a21, roughness: 0.94 })
    );
    bed.rotation.x = -Math.PI / 2;
    bed.position.y = -0.17;
    bed.receiveShadow = true;
    group.add(bed);

    const riverWaterMat = createWaterMaterial(THREE, palette, {
        deepColor: 0x1f2b35,
        shallowColor: 0x40505d,
        fresnelColor: 0x98aab8,
        shoreZ: 0.0,
        shoreStrength: 0.06,
        rippleScale: 4.1,
        opacity: 0.96
    });
    const river = new THREE.Mesh(new THREE.CircleGeometry(PLINTH_DECK_R, 48), riverWaterMat);
    river.rotation.x = -Math.PI / 2;
    river.position.y = -0.04;
    group.add(river);

    // 2. Subtle aged timber mooring pilings tucked in the back-left edge (photo upper-left)
    [
        [-3.42, -1.72, 1.35],
        [-3.05, -2.18, 1.52],
        [-2.58, -2.42, 1.24],
        [-3.55, -1.18, 1.18]
    ].forEach(([px, pz, h]) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.088, h, 7), pilingMat);
        post.position.set(px, h * 0.5 - 0.16, pz);
        post.rotation.z = (px + 3.0) * 0.08;
        setShadowFlags(post, true, true);
        group.add(post);
    });
    // Cross tie timber between pilings
    const brace = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.09, 0.09), pilingMat);
    brace.position.set(-3.08, 0.62, -2.05);
    brace.rotation.y = 0.65;
    group.add(brace);

    // 3. Dense radial/mosaic trading cluster of 8 weathered historic jukung boats (clean water gaps)
    const clusterDefs = [
        // Central hero horizontal driftwood-white boat bridging the huddle (very prominent in photo!)
        { x: 0.0, z: 0.25, ry: 0.08, len: 2.22, hull: hullDriftwood, produce: [limeMat, greensMat], shirt: 0, hat: true, phase: 0.0 },
        // Inner lower bow-facing boats packed with lush green vegetables/limes/bananas
        { x: -1.58, z: 2.02, ry: 1.12, len: 1.94, hull: hullEspresso, produce: [greensMat, limeMat], shirt: 1, hat: false, phase: 0.8 },
        { x: -0.18, z: 2.38, ry: 1.48, len: 1.98, hull: hullOxblood, produce: [limeMat, greensMat], shirt: 2, hat: true, phase: 1.6 },
        { x: 1.32, z: 2.15, ry: 1.86, len: 1.94, hull: hullUmber, produce: [bananaMat, greensMat], shirt: 3, hat: false, phase: 2.4 },
        // Flanking right & left trading boats angled inward
        { x: 2.38, z: 0.35, ry: 2.55, len: 1.96, hull: hullEspresso, produce: [bananaMat, limeMat], shirt: 4, hat: true, phase: 3.2 },
        { x: -2.42, z: 0.38, ry: -0.35, len: 1.92, hull: hullUmber, produce: [greensMat, limeMat], shirt: 5, hat: false, phase: 4.0 },
        // Back row boats completing the iconic market ring
        { x: -1.25, z: -1.48, ry: -0.42, len: 1.98, hull: hullOxblood, produce: [greensMat, bananaMat], shirt: 2, hat: true, phase: 4.8 },
        { x: 1.25, z: -1.38, ry: 0.52, len: 1.96, hull: hullEspresso, produce: [limeMat, bananaMat], shirt: 0, hat: true, phase: 5.5 }
    ];

    const floating = [];
    clusterDefs.forEach(bd => {
        const boat = buildJukungBoat(THREE, bd.hull, trimDark, {
            length: bd.len,
            width: 0.52,
            depth: 0.21,
            vendor: true,
            shirtMat: attireMats[bd.shirt],
            hatMat: tangguiMat,
            skinMat,
            basketMat,
            produce: bd.produce.map(m => ({ mat: m }))
        });
        boat.position.set(bd.x, -0.02, bd.z);
        boat.rotation.y = bd.ry;

        // Add extra spare resting tanggui hat inside selected hulls (classic Kuin visual cue)
        if (bd.hat) {
            const spareHat = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.10, 10), tangguiMat);
            spareHat.position.set(-0.55, 0.28, 0.02);
            spareHat.rotation.z = 0.24;
            setShadowFlags(spareHat, true, true);
            boat.add(spareHat);
        }

        group.add(boat);
        floating.push({ mesh: boat, baseY: -0.02, phase: bd.phase });
    });

    // Subtle larger background klotok silhouette moored at upper edge (echoing top center of photo)
    const klotok = buildJukungBoat(THREE, hullUmber, trimDark, {
        length: 2.15, width: 0.62, depth: 0.26
    });
    klotok.position.set(0.45, -0.02, -3.15);
    klotok.rotation.y = -0.18;
    group.add(klotok);
    floating.push({ mesh: klotok, baseY: -0.02, phase: 1.9 });

    return {
        group,
        customDeck: true,
        camera: {
            target: [0, 0.42, -0.05],
            distanceScale: 1.04
        },
        update: elapsed => {
            riverWaterMat.uniforms.uTime.value = elapsed;
            floating.forEach(b => {
                b.mesh.position.y = b.baseY + Math.sin(elapsed * 1.1 + b.phase) * 0.014;
                b.mesh.rotation.z = Math.sin(elapsed * 0.8 + b.phase) * 0.010;
            });
        },
        setTheme: nextPalette => {
            riverWaterMat.uniforms.uFogColor.value.setHex(nextPalette.bg);
            riverWaterMat.uniforms.uFogDensity.value = nextPalette.fogDensity;
            riverWaterMat.uniforms.uSunColor.value.setHex(nextPalette.waterSun);
        }
    };
}
