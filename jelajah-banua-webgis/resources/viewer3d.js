/**
 * Jelajah Banua — Shared 3D Stage Engine (Pure ES Module, Zero Build Step)
 * Hosts the grounded museum turntable plinth, GLSL compass ring, lighting rig,
 * PCFShadowMap, FogExp2, OrbitControls, THREE.Timer, ResizeObserver, live Dark/Light
 * theme sync, and full WebGL resource cleanup for all bespoke & archetype dioramas.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
    THEMES,
    PLINTH_DECK_R,
    PLINTH_RIM_INNER_R,
    setShadowFlags,
    makeTube,
    createStoneBumpTexture,
    paintDeckTexture,
    createContactShadowTexture,
    createSpraySpriteTexture,
    createWaterMaterial,
    createAstrolabeRingMaterial,
    createSemiShape,
    normalizeUvForShape,
    buildLampPost,
    buildBench,
    buildPottedPalm
} from './viewer3d/materials.js?v=1';
import { get3DConfig, load3DBuilder } from './viewer3d/registry.js?v=1';

const HERO_CAMERA_BASE = new THREE.Vector3(7.6, 5.2, 9.8);
const HERO_OLD_TARGET = new THREE.Vector3(0, 1.48, -0.35);
const DEFAULT_HERO_TARGET = new THREE.Vector3(0, 0.65, -0.35);
const DEFAULT_HERO_DIR = HERO_CAMERA_BASE.clone().sub(HERO_OLD_TARGET);
const DEFAULT_HERO_DIST = DEFAULT_HERO_DIR.length() * 1.26;
DEFAULT_HERO_DIR.normalize();
const RESET_DURATION = 0.55;
const CONTROLS_MAX_DISTANCE = 30.0;

function computeHeroCameraPos(aspect, target, dir, baseDist, out) {
    const safeAspect = Math.max(aspect || 1, 0.38);
    // Keep exact 3/4 desktop framing on landscape; pull back smoothly on portrait within OrbitControls maxDistance
    const distScale = safeAspect < 1.15
        ? Math.min(CONTROLS_MAX_DISTANCE / baseDist, Math.max(1.0, 1.22 / Math.pow(safeAspect, 0.72)))
        : 1.0;
    return out.copy(target).addScaledVector(dir, baseDist * distScale);
}

/**
 * Mount a modular 3D diorama inside `hostEl`.
 * Supports either a resolved `config` object from `registry.js`, a destination feature/name,
 * or defaults to Patung Bekantan Siring for backward compatibility.
 */
export async function createViewer3D({
    hostEl,
    config: rawConfig,
    feature,
    theme = 'dark',
    onStateChange = () => {}
}) {
    if (!hostEl) throw new Error('Container canvas tidak ditemukan.');

    const config = rawConfig || get3DConfig(feature || 'Patung Bekantan Siring');
    if (!config) {
        throw new Error('Destinasi ini belum memiliki konfigurasi model 3D.');
    }

    onStateChange('loading');

    // Load only the requested builder module lazily before allocating WebGL context
    const buildModel = await load3DBuilder(config);

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const isMobile = window.innerWidth <= 640 || (navigator.maxTouchPoints || 0) > 1;
    let activeTheme = theme === 'light' ? 'light' : 'dark';
    let palette = THEMES[activeTheme];
    let disposed = false;

    // Fresh canvas on every modal open (never reuse disposed canvas)
    const canvas = document.createElement('canvas');
    canvas.className = 'v3d-canvas';
    canvas.setAttribute('aria-label', `Model 3D interaktif ${config.title || 'Jelajah Banua'}`);
    canvas.tabIndex = 0;
    hostEl.innerHTML = '';
    hostEl.appendChild(canvas);

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });
    } catch (err) {
        canvas.remove();
        throw new Error('Browser tidak dapat memulai konteks WebGL.');
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = palette.exposure;

    const initW = Math.max(hostEl.clientWidth, 1);
    const initH = Math.max(hostEl.clientHeight, 1);
    renderer.setSize(initW, initH, false);

    const scene = new THREE.Scene();
    scene.background = null;
    scene.fog = new THREE.FogExp2(palette.bg, palette.fogDensity);

    // Camera framing (uses approved Bekantan defaults unless overridden by config/model)
    const heroTarget = DEFAULT_HERO_TARGET.clone();
    const heroDir = DEFAULT_HERO_DIR.clone();
    let heroBaseDist = DEFAULT_HERO_DIST;
    const heroCamPos = new THREE.Vector3();

    const applyCameraConfig = camCfg => {
        if (!camCfg) return;
        if (Array.isArray(camCfg.target) && camCfg.target.length === 3) {
            heroTarget.set(camCfg.target[0], camCfg.target[1], camCfg.target[2]);
        } else if (typeof camCfg.targetY === 'number') {
            heroTarget.set(0, camCfg.targetY, -0.25);
        }
        if (Array.isArray(camCfg.offset) && camCfg.offset.length === 3) {
            const v = new THREE.Vector3(camCfg.offset[0], camCfg.offset[1], camCfg.offset[2]);
            heroBaseDist = v.length();
            heroDir.copy(v).normalize();
        } else if (typeof camCfg.distanceScale === 'number') {
            heroBaseDist = DEFAULT_HERO_DIST * camCfg.distanceScale;
        }
    };
    applyCameraConfig(config.camera);
    computeHeroCameraPos(initW / initH, heroTarget, heroDir, heroBaseDist, heroCamPos);

    const camera = new THREE.PerspectiveCamera(38, initW / initH, 0.1, 100);
    camera.position.copy(heroCamPos);

    const controls = new OrbitControls(camera, canvas);
    controls.target.copy(heroTarget);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 5.4;
    controls.maxDistance = CONTROLS_MAX_DISTANCE;
    controls.minPolarAngle = 0.18;
    controls.maxPolarAngle = Math.PI * 0.455;
    controls.autoRotate = !reducedMotionQuery.matches;
    controls.autoRotateSpeed = 0.45;
    controls.update();

    // Lighting rig (physical intensities for Three.js r155+)
    const hemiLight = new THREE.HemisphereLight(palette.hemiSky, palette.hemiGround, palette.hemiIntensity);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(palette.keyColor, palette.keyIntensity);
    keyLight.position.set(6.5, 11.5, 7.2);
    keyLight.castShadow = true;
    const shadowSize = isMobile ? 1024 : 2048;
    keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    keyLight.shadow.camera.left = -7.8;
    keyLight.shadow.camera.right = 7.8;
    keyLight.shadow.camera.top = 7.8;
    keyLight.shadow.camera.bottom = -7.8;
    keyLight.shadow.camera.near = 2.0;
    keyLight.shadow.camera.far = 28.0;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(palette.rimColor, palette.rimIntensity);
    rimLight.position.set(-8.0, 5.2, -7.5);
    rimLight.castShadow = false;
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(palette.fillColor, palette.fillIntensity);
    fillLight.position.set(-5.0, 3.4, 7.0);
    fillLight.castShadow = false;
    scene.add(fillLight);

    // Procedural shared textures
    const bumpTex = createStoneBumpTexture(THREE);
    const contactTex = createContactShadowTexture(THREE);
    const sprayTex = createSpraySpriteTexture(THREE);

    const deckCanvas = document.createElement('canvas');
    deckCanvas.width = 512;
    deckCanvas.height = 512;
    paintDeckTexture(deckCanvas, palette);
    const deckTex = new THREE.CanvasTexture(deckCanvas);
    deckTex.colorSpace = THREE.SRGBColorSpace;

    // Shared theme-reactive PBR materials
    const materials = {
        plinthTop: new THREE.MeshStandardMaterial({
            color: palette.plinthTop, roughness: 0.72, metalness: 0.16, bumpMap: bumpTex, bumpScale: 0.015
        }),
        plinthMid: new THREE.MeshStandardMaterial({
            color: palette.plinthMid, roughness: 0.76, metalness: 0.18, bumpMap: bumpTex, bumpScale: 0.015
        }),
        plinthBase: new THREE.MeshStandardMaterial({
            color: palette.plinthBase, roughness: 0.82, metalness: 0.12
        }),
        deck: new THREE.MeshStandardMaterial({
            map: deckTex, roughness: 0.78, metalness: 0.06, bumpMap: bumpTex, bumpScale: 0.012
        }),
        curb: new THREE.MeshStandardMaterial({
            color: palette.curb, roughness: 0.82, metalness: 0.08, bumpMap: bumpTex, bumpScale: 0.014
        }),
        fountainWall: new THREE.MeshStandardMaterial({
            color: palette.fountainWall, roughness: 0.82, metalness: 0.08, bumpMap: bumpTex, bumpScale: 0.015
        }),
        pedestalLight: new THREE.MeshStandardMaterial({
            color: palette.pedestalLight, roughness: 0.78, metalness: 0.1, bumpMap: bumpTex, bumpScale: 0.012
        }),
        pedestalDark: new THREE.MeshStandardMaterial({
            color: palette.pedestalDark, roughness: 0.8, metalness: 0.12
        }),
        railMetal: new THREE.MeshStandardMaterial({
            color: palette.railMetal, roughness: 0.32, metalness: 0.78
        }),
        ironDark: new THREE.MeshStandardMaterial({
            color: palette.ironDark, roughness: 0.48, metalness: 0.62
        }),
        lampGlow: new THREE.MeshStandardMaterial({
            color: 0xfff3c4,
            emissive: palette.lampGlow,
            emissiveIntensity: palette.lampGlowIntensity,
            roughness: 0.25,
            metalness: 0.0
        }),
        riverBed: new THREE.MeshStandardMaterial({
            color: palette.riverBed, roughness: 0.92, metalness: 0.04
        }),
        contactShadow: new THREE.MeshBasicMaterial({
            map: contactTex,
            transparent: true,
            opacity: palette.contactShadowOpacity,
            depthWrite: false
        }),
        wood: new THREE.MeshStandardMaterial({ color: 0x7c4a2b, roughness: 0.78, metalness: 0.05 }),
        woodDark: new THREE.MeshStandardMaterial({ color: 0x4d3120, roughness: 0.82, metalness: 0.04 }),
        pot: new THREE.MeshStandardMaterial({ color: 0x9c553b, roughness: 0.84, metalness: 0.04 }),
        trunk: new THREE.MeshStandardMaterial({ color: 0x6b4f3a, roughness: 0.88, metalness: 0.03 }),
        soil: new THREE.MeshStandardMaterial({ color: 0x3b2f24, roughness: 0.95, metalness: 0.0 }),
        palmLeaf: new THREE.MeshStandardMaterial({
            color: 0x2e7d47, roughness: 0.78, metalness: 0.04, side: THREE.DoubleSide
        })
    };

    // Grounded Contact Shadow beneath turntable plinth
    const shadowDisc = new THREE.Mesh(new THREE.PlaneGeometry(15.2, 15.2), materials.contactShadow);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = -0.825;
    scene.add(shadowDisc);

    // Museum-style Tactical Turntable Plinth (grounded stepped octagonal/circular base)
    const plinthGroup = new THREE.Group();
    scene.add(plinthGroup);

    const tierBase = new THREE.Mesh(new THREE.CylinderGeometry(6.05, 6.26, 0.38, 8), materials.plinthBase);
    tierBase.rotation.y = Math.PI / 8;
    tierBase.position.y = -0.63;
    setShadowFlags(tierBase, true, true);
    plinthGroup.add(tierBase);

    const tierMid = new THREE.Mesh(new THREE.CylinderGeometry(5.68, 5.82, 0.26, 48), materials.plinthMid);
    tierMid.position.y = -0.31;
    setShadowFlags(tierMid, true, true);
    plinthGroup.add(tierMid);

    // Custom GLSL Compass / Astrolabe ring flush over middle circular ledge
    const astrolabeMat = createAstrolabeRingMaterial(THREE, palette);
    const astrolabeRing = new THREE.Mesh(new THREE.PlaneGeometry(11.30, 11.30), astrolabeMat);
    astrolabeRing.rotation.x = -Math.PI / 2;
    astrolabeRing.position.y = -0.174;
    plinthGroup.add(astrolabeRing);

    // Circular upper turntable ring enclosing every diorama flush inside rim
    const rimShape = new THREE.Shape();
    rimShape.absarc(0, 0, 5.18, 0, Math.PI * 2, false);
    const rimHole = new THREE.Path();
    rimHole.absarc(0, 0, PLINTH_RIM_INNER_R, 0, Math.PI * 2, true);
    rimShape.holes.push(rimHole);

    const rimGeom = new THREE.ExtrudeGeometry(rimShape, {
        depth: 0.29,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.025,
        bevelSegments: 2,
        curveSegments: 48
    });
    rimGeom.rotateX(-Math.PI / 2);
    const rimMesh = new THREE.Mesh(rimGeom, materials.plinthTop);
    rimMesh.position.y = -0.17;
    setShadowFlags(rimMesh, true, true);
    plinthGroup.add(rimMesh);

    // Build selected bespoke or archetype diorama mounted inside the plinth
    const modelCtx = {
        THREE,
        palette,
        theme: activeTheme,
        materials,
        textures: { bumpTex, contactTex, sprayTex, deckTex },
        config,
        helpers: {
            setShadowFlags,
            makeTube,
            createSemiShape,
            normalizeUvForShape,
            createWaterMaterial,
            paintDeckTexture,
            buildLampPost,
            buildBench,
            buildPottedPalm,
            DECK_R: PLINTH_DECK_R,
            RIM_INNER_R: PLINTH_RIM_INNER_R
        }
    };

    const modelHandle = buildModel(modelCtx);
    const modelGroup = modelHandle && modelHandle.group ? modelHandle.group : modelHandle;
    if (modelGroup) scene.add(modelGroup);

    // Re-apply camera framing if builder provided refined bounds
    if (modelHandle && modelHandle.camera) {
        applyCameraConfig(modelHandle.camera);
        computeHeroCameraPos(initW / initH, heroTarget, heroDir, heroBaseDist, heroCamPos);
        camera.position.copy(heroCamPos);
        controls.target.copy(heroTarget);
        controls.update();
    }

    // Camera reset tween state (zero per-frame Vector3 allocations)
    let resetting = false;
    let resetElapsed = 0;
    const tweenStartPos = new THREE.Vector3();
    const tweenStartTarget = new THREE.Vector3();

    const cancelReset = () => {
        resetting = false;
        resetElapsed = 0;
    };

    let userInteracting = false;
    const onControlsStart = () => {
        cancelReset();
        userInteracting = true;
        controls.autoRotate = false;
    };
    const onControlsEnd = () => {
        userInteracting = false;
        controls.autoRotate = !reducedMotionQuery.matches;
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('end', onControlsEnd);

    const onReducedMotionChange = () => {
        if (!userInteracting) controls.autoRotate = !reducedMotionQuery.matches;
    };
    if (reducedMotionQuery.addEventListener) {
        reducedMotionQuery.addEventListener('change', onReducedMotionChange);
    }

    // Theme live sync
    const setTheme = nextMode => {
        if (disposed) return;
        const normalized = nextMode === 'light' ? 'light' : 'dark';
        if (normalized === activeTheme && scene.fog) return;
        activeTheme = normalized;
        palette = THEMES[activeTheme];

        scene.fog.color.setHex(palette.bg);
        scene.fog.density = palette.fogDensity;
        renderer.toneMappingExposure = palette.exposure;

        hemiLight.color.setHex(palette.hemiSky);
        hemiLight.groundColor.setHex(palette.hemiGround);
        hemiLight.intensity = palette.hemiIntensity;
        keyLight.color.setHex(palette.keyColor);
        keyLight.intensity = palette.keyIntensity;
        rimLight.color.setHex(palette.rimColor);
        rimLight.intensity = palette.rimIntensity;
        fillLight.color.setHex(palette.fillColor);
        fillLight.intensity = palette.fillIntensity;

        paintDeckTexture(deckCanvas, palette);
        deckTex.needsUpdate = true;

        materials.plinthTop.color.setHex(palette.plinthTop);
        materials.plinthMid.color.setHex(palette.plinthMid);
        materials.plinthBase.color.setHex(palette.plinthBase);
        materials.curb.color.setHex(palette.curb);
        materials.fountainWall.color.setHex(palette.fountainWall);
        materials.pedestalLight.color.setHex(palette.pedestalLight);
        materials.pedestalDark.color.setHex(palette.pedestalDark);
        materials.railMetal.color.setHex(palette.railMetal);
        materials.ironDark.color.setHex(palette.ironDark);
        materials.lampGlow.emissive.setHex(palette.lampGlow);
        materials.lampGlow.emissiveIntensity = palette.lampGlowIntensity;
        materials.riverBed.color.setHex(palette.riverBed);
        materials.contactShadow.opacity = palette.contactShadowOpacity;

        astrolabeMat.uniforms.uCyanColor.value.setHex(palette.astroCyan);
        astrolabeMat.uniforms.uGoldColor.value.setHex(palette.astroGold);
        astrolabeMat.uniforms.uFogColor.value.setHex(palette.bg);
        astrolabeMat.uniforms.uFogDensity.value = palette.fogDensity;

        if (modelHandle && typeof modelHandle.setTheme === 'function') {
            modelHandle.setTheme(palette, activeTheme);
        }
    };

    const themeObserver = new MutationObserver(() => {
        setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    // ResizeObserver for accurate modal container sizing
    const resizeObserver = new ResizeObserver(entries => {
        if (disposed || !entries.length) return;
        const rect = entries[0].contentRect;
        const w = Math.max(Math.floor(rect.width), 1);
        const h = Math.max(Math.floor(rect.height), 1);
        const aspect = w / h;
        camera.aspect = aspect;
        camera.updateProjectionMatrix();
        computeHeroCameraPos(aspect, heroTarget, heroDir, heroBaseDist, heroCamPos);
        renderer.setSize(w, h, false);
    });
    resizeObserver.observe(hostEl);

    // WebGL Context Loss & Restoration handling
    let contextLost = false;
    let hadContextLoss = false;
    const onContextLost = e => {
        e.preventDefault();
        contextLost = true;
        hadContextLoss = true;
        cancelReset();
        renderer.setAnimationLoop(null);
        onStateChange('context-lost');
    };
    const onContextRestored = () => {
        if (disposed) return;
        contextLost = false;
        onStateChange('context-restored');
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);
    canvas.addEventListener('webglcontextrestored', onContextRestored, false);

    // Render Loop with THREE.Timer
    const timer = new THREE.Timer();
    timer.connect(document);

    const animate = () => {
        if (disposed || contextLost) return;
        timer.update();
        const dt = Math.min(Math.max(timer.getDelta(), 0), 0.1);
        const elapsed = timer.getElapsed() % 1000;

        astrolabeMat.uniforms.uTime.value = elapsed;
        if (modelHandle && typeof modelHandle.update === 'function') {
            modelHandle.update(elapsed, dt);
        }

        if (resetting) {
            resetElapsed += dt;
            const t = Math.min(resetElapsed / RESET_DURATION, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            camera.position.lerpVectors(tweenStartPos, heroCamPos, eased);
            controls.target.lerpVectors(tweenStartTarget, heroTarget, eased);
            if (t >= 1) {
                camera.position.copy(heroCamPos);
                controls.target.copy(heroTarget);
                cancelReset();
            }
        }

        controls.update();
        renderer.render(scene, camera);
    };

    renderer.setAnimationLoop(animate);
    renderer.render(scene, camera);
    onStateChange('ready');

    const resetView = () => {
        if (disposed || contextLost) return;
        computeHeroCameraPos(camera.aspect, heroTarget, heroDir, heroBaseDist, heroCamPos);
        if (reducedMotionQuery.matches) {
            cancelReset();
            camera.position.copy(heroCamPos);
            controls.target.copy(heroTarget);
            controls.update();
            return;
        }
        tweenStartPos.copy(camera.position);
        tweenStartTarget.copy(controls.target);
        resetElapsed = 0;
        resetting = true;
    };

    const dispose = () => {
        if (disposed) return;
        disposed = true;
        cancelReset();

        renderer.setAnimationLoop(null);
        if (typeof timer.dispose === 'function') timer.dispose();
        else if (typeof timer.disconnect === 'function') timer.disconnect();

        resizeObserver.disconnect();
        themeObserver.disconnect();
        controls.removeEventListener('start', onControlsStart);
        controls.removeEventListener('end', onControlsEnd);
        if (reducedMotionQuery.removeEventListener) {
            reducedMotionQuery.removeEventListener('change', onReducedMotionChange);
        }
        canvas.removeEventListener('webglcontextlost', onContextLost, false);
        canvas.removeEventListener('webglcontextrestored', onContextRestored, false);
        controls.dispose();

        if (!hadContextLoss) {
            const disposedTextures = new Set();
            const disposeTex = t => {
                if (t && !disposedTextures.has(t) && typeof t.dispose === 'function') {
                    disposedTextures.add(t);
                    t.dispose();
                }
            };
            scene.traverse(obj => {
                if (obj.geometry && typeof obj.geometry.dispose === 'function') {
                    obj.geometry.dispose();
                }
                if (obj.material) {
                    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
                    mats.forEach(m => {
                        ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'bumpMap', 'aoMap', 'emissiveMap', 'alphaMap'].forEach(k => {
                            if (m && m[k]) disposeTex(m[k]);
                        });
                        if (m && typeof m.dispose === 'function') m.dispose();
                    });
                }
            });
            [bumpTex, deckTex, contactTex, sprayTex].forEach(disposeTex);
            if (modelHandle && Array.isArray(modelHandle.extraDisposables)) {
                modelHandle.extraDisposables.forEach(item => {
                    if (item && typeof item.dispose === 'function') item.dispose();
                });
            }
            renderer.dispose();
        }
        if (canvas.parentElement) canvas.parentElement.removeChild(canvas);
    };

    const getDebugInfo = () => ({
        disposed,
        contextLost,
        theme: activeTheme,
        id: config.id,
        type: config.type,
        builderKey: config.builderKey,
        watermark: config.watermark,
        title: config.title,
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
        cameraPosition: camera.position.toArray(),
        target: controls.target.toArray()
    });

    return { resetView, setTheme, dispose, getDebugInfo };
}

/**
 * Backward-compatible alias for the original prototype API.
 */
export function createBekantanViewer(opts) {
    return createViewer3D({ ...opts, config: get3DConfig('Patung Bekantan Siring') });
}
