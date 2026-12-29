/**
 * Jelajah Banua — Shared 3D Materials, Palettes, Textures & Grounded Props
 * Ensures consistent museum-diorama PBR craftsmanship across Dark/Light themes.
 */

export const PLINTH_DECK_R = 4.82;
export const PLINTH_RIM_INNER_R = 4.78;

export const THEMES = {
    dark: {
        bg: 0x091320,
        fogDensity: 0.017,
        exposure: 1.05,
        hemiSky: 0x8cc6e6,
        hemiGround: 0x263242,
        hemiIntensity: 1.12,
        keyColor: 0xffe8c6,
        keyIntensity: 3.15,
        rimColor: 0x00e5ff,
        rimIntensity: 2.25,
        fillColor: 0xa6c6e0,
        fillIntensity: 0.65,
        plinthTop: 0x1a2538,
        plinthMid: 0x121b2b,
        plinthBase: 0x0c1320,
        plinthGrid: '#00e5ff',
        plinthDeckBg: '#192438',
        plinthSeam: 'rgba(148, 163, 184, 0.22)',
        deckTileA: '#243044',
        deckTileB: '#1d2738',
        deckLine: 'rgba(0, 229, 255, 0.12)',
        curb: 0x475569,
        fountainWall: 0x64748b,
        pedestalLight: 0x94a3b8,
        pedestalDark: 0x475569,
        railMetal: 0xcbd5e1,
        ironDark: 0x1e293b,
        lampGlow: 0xf5c542,
        lampGlowIntensity: 1.25,
        waterDeep: 0x072638,
        waterShallow: 0x0e7490,
        waterFresnel: 0x00e5ff,
        waterSun: 0xf8fafc,
        seaDeep: 0x05283d,
        seaShallow: 0x0d8aa8,
        riverDeep: 0x0e2a2e,
        riverShallow: 0x2d645c,
        astroCyan: 0x00e5ff,
        astroGold: 0xf5c542,
        contactShadowOpacity: 0.56,
        sprayColor: 0x9beeff,
        sprayOpacity: 0.58,
        riverBed: 0x081924,
        marbleLight: 0xcfd6de,
        marbleMid: 0x9aa6b4,
        marbleDark: 0x526071,
        stoneMatte: 0x636c77,
        rockDark: 0x3b444f,
        rockMid: 0x565e68,
        rockMoss: 0x3e5245,
        woodWarm: 0x7a4f31,
        woodDark: 0x4d3120,
        sandWarm: 0xc2aa82,
        sandWet: 0x8e7959,
        grassMatte: 0x385741,
        grassLight: 0x4d6f49,
        foliageDeep: 0x234433,
        foliageMid: 0x325e43,
        foliageLight: 0x477752,
        roofBanjar: 0x4e3529,
        domeGold: 0xae904a,
        domeBronze: 0x8d6c37,
        terracotta: 0x8e5238
    },
    light: {
        bg: 0xd8e1ec,
        fogDensity: 0.015,
        exposure: 0.98,
        hemiSky: 0xffffff,
        hemiGround: 0x8b9aaf,
        hemiIntensity: 1.22,
        keyColor: 0xfff3dc,
        keyIntensity: 2.95,
        rimColor: 0x0891b2,
        rimIntensity: 1.35,
        fillColor: 0xe8eff7,
        fillIntensity: 0.55,
        plinthTop: 0xcbd5e1,
        plinthMid: 0xb6c4d4,
        plinthBase: 0x94a3b8,
        plinthGrid: '#0e7490',
        plinthDeckBg: '#d8e1ec',
        plinthSeam: 'rgba(15, 23, 42, 0.18)',
        deckTileA: '#e7edf4',
        deckTileB: '#d5dee9',
        deckLine: 'rgba(14, 116, 144, 0.18)',
        curb: 0x94a3b8,
        fountainWall: 0xcbd5e1,
        pedestalLight: 0xe2e8f0,
        pedestalDark: 0x94a3b8,
        railMetal: 0x64748b,
        ironDark: 0x334155,
        lampGlow: 0xd97706,
        lampGlowIntensity: 0.35,
        waterDeep: 0x0369a1,
        waterShallow: 0x38bdf8,
        waterFresnel: 0xe0f2fe,
        waterSun: 0xffffff,
        seaDeep: 0x0369a1,
        seaShallow: 0x22a6c7,
        riverDeep: 0x2c5a57,
        riverShallow: 0x4b8779,
        astroCyan: 0x0e7490,
        astroGold: 0xb45309,
        contactShadowOpacity: 0.30,
        sprayColor: 0xf8fafc,
        sprayOpacity: 0.72,
        riverBed: 0x475569,
        marbleLight: 0xeceff2,
        marbleMid: 0xcfd7e0,
        marbleDark: 0x8d9aa9,
        stoneMatte: 0x8c959f,
        rockDark: 0x626b75,
        rockMid: 0x7d848d,
        rockMoss: 0x587259,
        woodWarm: 0x8f623f,
        woodDark: 0x5c3e29,
        sandWarm: 0xdcc498,
        sandWet: 0xb79f78,
        grassMatte: 0x557e58,
        grassLight: 0x6e9865,
        foliageDeep: 0x315a40,
        foliageMid: 0x42744f,
        foliageLight: 0x5a8e5d,
        roofBanjar: 0x5e4031,
        domeGold: 0xc29e4c,
        domeBronze: 0xa17d3d,
        terracotta: 0xa26043
    }
};

export function hashSeed(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || 'banua');
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

export function createRng(seed) {
    let s = (typeof seed === 'string' ? hashSeed(seed) : (seed >>> 0)) || 1337;
    return () => {
        s = (s + 0x6D2B79F5) >>> 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function setShadowFlags(obj, cast, receive) {
    obj.castShadow = cast;
    obj.receiveShadow = receive;
    return obj;
}

export function makeTube(THREE, points, radius, tubularSegments, radialSegments, mat, closed = false) {
    const curve = new THREE.CatmullRomCurve3(
        points.map(p => new THREE.Vector3(p[0], p[1], p[2])),
        closed
    );
    const geom = new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, closed);
    const mesh = new THREE.Mesh(geom, mat);
    return setShadowFlags(mesh, true, true);
}

/**
 * Procedural stone/grain bump texture (linear NoColorSpace).
 */
export function createStoneBumpTexture(THREE) {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    let seed = 1337;
    const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 4200; i++) {
        const x = rand() * size;
        const y = rand() * size;
        const r = 1 + rand() * 2.4;
        const v = Math.floor(96 + rand() * 68);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, r, r);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.colorSpace = THREE.NoColorSpace;
    return tex;
}

/**
 * Paint the Siring paver grid onto the shared deck canvas (sRGB).
 */
export function paintDeckTexture(canvas, palette) {
    const size = canvas.width;
    const ctx = canvas.getContext('2d');
    const c = size / 2;

    ctx.fillStyle = palette.deckTileA;
    ctx.fillRect(0, 0, size, size);

    const step = size / 16;
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            if ((x + y) % 2 === 0) {
                ctx.fillStyle = palette.deckTileB;
                ctx.fillRect(x * step, y * step, step, step);
            }
        }
    }

    ctx.strokeStyle = palette.plinthSeam;
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= 16; i++) {
        const p = i * step;
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, size);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(size, p);
        ctx.stroke();
    }

    ctx.strokeStyle = palette.deckLine;
    ctx.lineWidth = 1.6;
    [0.28, 0.38, 0.46].forEach(frac => {
        ctx.beginPath();
        ctx.arc(c, c * 0.85, size * frac, 0, Math.PI * 2);
        ctx.stroke();
    });
}

/**
 * Procedural wood plank texture (sRGB) for docks, boats, and Banjarese architecture.
 */
export function createWoodTexture(THREE, baseHex = '#7c5133', grainHex = '#593822') {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    const plankCount = 8;
    const plankH = size / plankCount;
    const rand = createRng(4099);

    for (let i = 0; i < plankCount; i++) {
        const y = i * plankH;
        const shade = (rand() - 0.5) * 18;
        ctx.fillStyle = shade > 0 ? `rgba(255,240,210,${shade / 255})` : `rgba(18,12,8,${-shade / 255})`;
        ctx.fillRect(0, y, size, plankH);

        ctx.strokeStyle = 'rgba(20, 14, 10, 0.38)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(size, y);
        ctx.stroke();

        ctx.strokeStyle = grainHex;
        ctx.globalAlpha = 0.25;
        for (let g = 0; g < 6; g++) {
            const gy = y + 4 + rand() * (plankH - 8);
            ctx.beginPath();
            ctx.moveTo(0, gy);
            ctx.lineTo(size, gy + (rand() - 0.5) * 2.5);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

/**
 * Paint a radial marble/stone plaza pattern onto a canvas (sRGB) for live theme updates.
 */
export function paintCourtyardTileCanvas(canvas, tileA = '#d7dee6', tileB = '#c2ccd6', seam = 'rgba(30,41,59,0.20)') {
    const size = canvas.width;
    const ctx = canvas.getContext('2d');
    const c = size / 2;

    ctx.fillStyle = tileA;
    ctx.fillRect(0, 0, size, size);

    const step = size / 16;
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            if ((x + y) % 2 === 0) {
                ctx.fillStyle = tileB;
                ctx.fillRect(x * step, y * step, step, step);
            }
        }
    }
    ctx.strokeStyle = seam;
    ctx.lineWidth = 1.25;
    for (let i = 0; i <= 16; i++) {
        const p = i * step;
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, size);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(size, p);
        ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(180, 145, 72, 0.34)';
    ctx.lineWidth = 3;
    [0.22, 0.36, 0.45].forEach(f => {
        ctx.beginPath();
        ctx.arc(c, c, size * f, 0, Math.PI * 2);
        ctx.stroke();
    });
}

/**
 * Procedural radial marble/stone plaza texture (sRGB) for heritage/park courtyards.
 */
export function createCourtyardTileTexture(THREE, tileA = '#d7dee6', tileB = '#c2ccd6', seam = 'rgba(30,41,59,0.20)') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    paintCourtyardTileCanvas(canvas, tileA, tileB, seam);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.userData = { canvas };
    return tex;
}

export function createContactShadowTexture(THREE) {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.12, size / 2, size / 2, size * 0.5);
    g.addColorStop(0.0, 'rgba(0, 0, 0, 0.92)');
    g.addColorStop(0.55, 'rgba(0, 0, 0, 0.45)');
    g.addColorStop(0.85, 'rgba(0, 0, 0, 0.10)');
    g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    return tex;
}

export function createSpraySpriteTexture(THREE) {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    g.addColorStop(0.45, 'rgba(255, 255, 255, 0.45)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

/**
 * Shared GLSL flowing water shader used for Sungai Martapura, lakes, fountain basins, and sea rims.
 */
export function createWaterMaterial(THREE, palette, opts = {}) {
    const isFountain = Boolean(opts === true || opts.isFountain);
    const deep = opts.deepColor != null ? opts.deepColor : palette.waterDeep;
    const shallow = opts.shallowColor != null ? opts.shallowColor : palette.waterShallow;
    const fresnel = opts.fresnelColor != null ? opts.fresnelColor : palette.waterFresnel;
    const shoreZ = opts.shoreZ != null ? opts.shoreZ : 1.85;
    const shoreStrength = opts.shoreStrength != null ? opts.shoreStrength : 0.22;
    const rippleScale = opts.rippleScale != null ? opts.rippleScale : (isFountain ? 5.6 : 3.2);
    const opacity = opts.opacity != null ? opts.opacity : (isFountain ? 0.9 : 0.95);

    return new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uDeepColor: { value: new THREE.Color(deep) },
            uShallowColor: { value: new THREE.Color(shallow) },
            uFresnelColor: { value: new THREE.Color(fresnel) },
            uSunColor: { value: new THREE.Color(palette.waterSun) },
            uLightDir: { value: new THREE.Vector3(0.55, 0.72, 0.42).normalize() },
            uFogColor: { value: new THREE.Color(palette.bg) },
            uFogDensity: { value: palette.fogDensity },
            uRippleScale: { value: rippleScale },
            uOpacity: { value: opacity },
            uShoreZ: { value: shoreZ },
            uShoreStrength: { value: shoreStrength }
        },
        transparent: true,
        depthWrite: true,
        vertexShader: /* glsl */ `
            precision highp float;
            uniform float uTime;
            uniform float uRippleScale;
            varying vec2 vUv;
            varying vec3 vWorldPos;
            varying vec3 vWorldNormal;
            varying float vFogDepth;

            void main() {
                vUv = uv;
                vec3 pos = position;
                vec4 worldPos = modelMatrix * vec4(pos, 1.0);
                float waveA = sin(worldPos.x * uRippleScale * 1.15 + uTime * 1.35);
                float waveB = cos(worldPos.z * uRippleScale * 0.92 - uTime * 1.05);
                pos.z += (waveA * waveB) * 0.008;

                worldPos = modelMatrix * vec4(pos, 1.0);
                vWorldPos = worldPos.xyz;
                vWorldNormal = normalize(mat3(modelMatrix) * normal);

                vec4 mvPosition = viewMatrix * worldPos;
                vFogDepth = -mvPosition.z;
                gl_Position = projectionMatrix * mvPosition;
            }
        `,
        fragmentShader: /* glsl */ `
            precision highp float;
            uniform float uTime;
            uniform vec3 uDeepColor;
            uniform vec3 uShallowColor;
            uniform vec3 uFresnelColor;
            uniform vec3 uSunColor;
            uniform vec3 uLightDir;
            uniform vec3 uFogColor;
            uniform float uFogDensity;
            uniform float uRippleScale;
            uniform float uOpacity;
            uniform float uShoreZ;
            uniform float uShoreStrength;

            varying vec2 vUv;
            varying vec3 vWorldPos;
            varying vec3 vWorldNormal;
            varying float vFogDepth;

            void main() {
                vec2 wp = vWorldPos.xz;
                float t = uTime * 0.68;

                vec2 flow = vec2(wp.x * 0.62 - t * 0.42, wp.y * 2.15);
                float w1 = sin(flow.y * 1.45 + sin(flow.x * 1.9 + t * 0.5) * 0.85);
                float w2 = sin((flow.y * 2.75 - flow.x * 1.15) - t * 0.75);
                float w3 = sin(length(vec2(wp.x, wp.y + 0.85) * uRippleScale * 0.65) - t * 1.65);

                float ribbon = w1 * 0.5 + w2 * 0.32 + w3 * 0.18;
                float shoreDist = abs(wp.y - uShoreZ);
                float shoreLine = (1.0 - smoothstep(0.02, 0.28, shoreDist)) *
                    (0.55 + 0.45 * sin(wp.x * 2.8 - t * 1.1));

                vec3 nBase = normalize(vWorldNormal);
                vec3 nPerturb = normalize(nBase + vec3(w2 * 0.045, 0.0, w1 * 0.095));
                vec3 viewDir = normalize(cameraPosition - vWorldPos);
                vec3 lightDir = normalize(uLightDir);

                float ndv = clamp(dot(nPerturb, viewDir), 0.0, 1.0);
                float fresnel = pow(1.0 - ndv, 3.0);

                float depthMix = clamp(0.42 + ribbon * 0.20 + (1.0 - ndv) * 0.32, 0.0, 1.0);
                vec3 waterCol = mix(uDeepColor, uShallowColor, depthMix);

                vec3 halfVec = normalize(lightDir + viewDir);
                float spec = pow(clamp(dot(nPerturb, halfVec), 0.0, 1.0), 56.0);
                float streak = smoothstep(0.58, 0.94, w1 * 0.65 + w2 * 0.35);

                waterCol = mix(waterCol, uFresnelColor, fresnel * 0.42);
                waterCol += uFresnelColor * (streak * 0.16 + shoreLine * uShoreStrength);
                waterCol += uSunColor * spec * 0.48;

                float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth);
                waterCol = mix(waterCol, uFogColor, clamp(fogFactor, 0.0, 1.0));

                gl_FragColor = vec4(waterCol, uOpacity);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }
        `
    });
}

/**
 * Helper to create an animated vertical waterfall curtain shader.
 */
export function createWaterfallCurtainMaterial(THREE, palette) {
    return new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uBaseColor: { value: new THREE.Color(palette.waterShallow) },
            uFoamColor: { value: new THREE.Color(0xeaf8ff) },
            uFogColor: { value: new THREE.Color(palette.bg) },
            uFogDensity: { value: palette.fogDensity }
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader: /* glsl */ `
            precision highp float;
            varying vec2 vUv;
            varying float vFogDepth;
            void main() {
                vUv = uv;
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                vFogDepth = -mvPosition.z;
                gl_Position = projectionMatrix * mvPosition;
            }
        `,
        fragmentShader: /* glsl */ `
            precision highp float;
            uniform float uTime;
            uniform vec3 uBaseColor;
            uniform vec3 uFoamColor;
            uniform vec3 uFogColor;
            uniform float uFogDensity;
            varying vec2 vUv;
            varying float vFogDepth;

            void main() {
                float flowY = vUv.y * 5.2 + uTime * 2.85;
                float s1 = sin(vUv.x * 26.0 + sin(flowY * 0.6) * 0.6) * 0.5 + 0.5;
                float s2 = sin(flowY * 2.1 + vUv.x * 11.0) * 0.5 + 0.5;
                float streaks = smoothstep(0.42, 0.88, s1 * 0.62 + s2 * 0.38);

                float topFoam = smoothstep(0.76, 0.99, vUv.y);
                float botFoam = (1.0 - smoothstep(0.0, 0.24, vUv.y));
                float foamAmt = clamp(streaks * 0.55 + topFoam * 0.72 + botFoam * 0.82, 0.0, 1.0);

                float edgeX = smoothstep(0.0, 0.14, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x));
                vec3 col = mix(uBaseColor, uFoamColor, foamAmt);
                float alpha = clamp((0.68 + foamAmt * 0.28) * edgeX, 0.0, 0.94);

                float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth);
                col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

                gl_FragColor = vec4(col, alpha);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }
        `
    });
}

export function createAstrolabeRingMaterial(THREE, palette) {
    return new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uCyanColor: { value: new THREE.Color(palette.astroCyan) },
            uGoldColor: { value: new THREE.Color(palette.astroGold) },
            uFogColor: { value: new THREE.Color(palette.bg) },
            uFogDensity: { value: palette.fogDensity }
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader: /* glsl */ `
            precision highp float;
            varying vec2 vUv;
            varying float vFogDepth;

            void main() {
                vUv = uv;
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                vFogDepth = -mvPosition.z;
                gl_Position = projectionMatrix * mvPosition;
            }
        `,
        fragmentShader: /* glsl */ `
            precision highp float;
            uniform float uTime;
            uniform vec3 uCyanColor;
            uniform vec3 uGoldColor;
            uniform vec3 uFogColor;
            uniform float uFogDensity;

            varying vec2 vUv;
            varying float vFogDepth;

            void main() {
                vec2 p = vUv * 2.0 - 1.0;
                float r = length(p);
                float angle = atan(p.y, p.x);

                float ringOuter = (1.0 - smoothstep(0.008, 0.022, abs(r - 0.96)));
                float ringInner = (1.0 - smoothstep(0.008, 0.020, abs(r - 0.87)));
                float ringMid   = (1.0 - smoothstep(0.006, 0.016, abs(r - 0.915)));

                float rotA = angle + uTime * 0.08;
                float rotB = angle - uTime * 0.05;

                float dashArc = smoothstep(0.15, 0.55, sin(rotA * 4.0));
                float ticksLarge = smoothstep(0.96, 0.995, cos(rotB * 16.0)) *
                    smoothstep(0.88, 0.895, r) * (1.0 - smoothstep(0.94, 0.955, r));
                float ticksSmall = smoothstep(0.92, 0.985, cos(rotA * 48.0)) *
                    smoothstep(0.90, 0.91, r) * (1.0 - smoothstep(0.925, 0.935, r));

                float cyanAmt = clamp(ringOuter * (0.45 + 0.55 * dashArc) + ringInner * 0.42 + ticksSmall * 0.55, 0.0, 1.0);
                float goldAmt = clamp(ringMid * 0.35 + ticksLarge * 0.95, 0.0, 1.0);

                float breathe = 0.88 + 0.12 * sin(uTime * 0.7);
                vec3 col = mix(uCyanColor, uGoldColor, clamp(goldAmt / max(cyanAmt + goldAmt, 0.001), 0.0, 1.0));
                float alpha = clamp((cyanAmt * 0.58 + goldAmt * 0.82) * breathe, 0.0, 0.88);

                float edgeFade = smoothstep(0.84, 0.87, r) * (1.0 - smoothstep(0.97, 0.998, r));
                alpha *= edgeFade;

                float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth);
                col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

                gl_FragColor = vec4(col, alpha);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }
        `
    });
}

export function createSemiShape(THREE, radius, zCut, isFront) {
    const yCut = -zCut;
    const clampedY = Math.max(-radius + 0.01, Math.min(radius - 0.01, yCut));
    const halfChord = Math.sqrt(radius * radius - clampedY * clampedY);
    const startAng = Math.atan2(clampedY, halfChord);
    const endAng = Math.atan2(clampedY, -halfChord);

    const shape = new THREE.Shape();
    if (!isFront) {
        shape.moveTo(halfChord, clampedY);
        shape.absarc(0, 0, radius, startAng, endAng, false);
        shape.closePath();
    } else {
        shape.moveTo(-halfChord, clampedY);
        shape.absarc(0, 0, radius, endAng, startAng + Math.PI * 2, false);
        shape.closePath();
    }
    return { shape, halfChord };
}

export function normalizeUvForShape(THREE, geom, radius) {
    const pos = geom.getAttribute('position');
    const uv = new Float32Array(pos.count * 2);
    const inv = 1 / (radius * 2);
    for (let i = 0; i < pos.count; i++) {
        uv[i * 2] = (pos.getX(i) + radius) * inv;
        uv[i * 2 + 1] = (pos.getY(i) + radius) * inv;
    }
    geom.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

export function makeStandardMat(THREE, opts) {
    return new THREE.MeshStandardMaterial({
        roughness: 0.78,
        metalness: 0.06,
        ...opts
    });
}

export function buildLampPost(THREE, ironMat, glowMat, height = 2.05) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.24, 8), ironMat);
    base.position.y = 0.12;
    setShadowFlags(base, true, true);
    g.add(base);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.065, height, 8), ironMat);
    pole.position.y = 0.22 + height * 0.5;
    setShadowFlags(pole, true, true);
    g.add(pole);

    const neckY = 0.23 + height;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.06, 0.12, 8), ironMat);
    neck.position.y = neckY;
    setShadowFlags(neck, true, false);
    g.add(neck);

    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), glowMat);
    globe.position.y = neckY + 0.14;
    g.add(globe);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 8), ironMat);
    cap.position.y = neckY + 0.30;
    setShadowFlags(cap, true, false);
    g.add(cap);

    return g;
}

export function buildBench(THREE, woodMat, ironMat) {
    const g = new THREE.Group();
    [-0.58, 0.58].forEach(lx => {
        const legFront = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.06), ironMat);
        legFront.position.set(lx, 0.17, 0.17);
        setShadowFlags(legFront, true, true);
        g.add(legFront);

        const legBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 0.06), ironMat);
        legBack.position.set(lx, 0.34, -0.17);
        setShadowFlags(legBack, true, true);
        g.add(legBack);

        const brace = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.38), ironMat);
        brace.position.set(lx, 0.28, 0);
        setShadowFlags(brace, true, true);
        g.add(brace);
    });

    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 0.42), woodMat);
    seat.position.set(0, 0.34, 0.02);
    setShadowFlags(seat, true, true);
    g.add(seat);

    const backrest = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.24, 0.05), woodMat);
    backrest.position.set(0, 0.58, -0.15);
    backrest.rotation.x = -0.12;
    setShadowFlags(backrest, true, true);
    g.add(backrest);

    return g;
}

export function buildPottedPalm(THREE, potMat, trunkMat, leafMat, soilMat) {
    const g = new THREE.Group();

    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.23, 0.42, 8), potMat);
    pot.position.y = 0.21;
    setShadowFlags(pot, true, true);
    g.add(pot);

    const potRim = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.33, 0.07, 8), potMat);
    potRim.position.y = 0.40;
    setShadowFlags(potRim, true, true);
    g.add(potRim);

    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.04, 8), soilMat);
    soil.position.y = 0.41;
    soil.receiveShadow = true;
    g.add(soil);

    const trunk = makeTube(
        THREE,
        [[0, 0.40, 0], [0.05, 0.95, 0.03], [0.02, 1.52, -0.02], [-0.02, 1.98, 0.02]],
        0.072, 10, 7, trunkMat
    );
    g.add(trunk);

    const crown = new THREE.Group();
    crown.position.set(-0.02, 1.98, 0.02);
    g.add(crown);

    const frondCount = 7;
    for (let i = 0; i < frondCount; i++) {
        const angle = (i / frondCount) * Math.PI * 2 + (i % 2) * 0.14;
        const frond = new THREE.Group();
        frond.rotation.y = angle;
        const tilt = i % 2 === 0 ? 0.42 : 0.72;

        const seg1 = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.78, 4), leafMat);
        seg1.scale.set(1.2, 1, 0.18);
        seg1.position.set(0, 0.22, 0.26);
        seg1.rotation.x = tilt + 0.65;
        setShadowFlags(seg1, true, false);
        frond.add(seg1);

        const seg2 = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.56, 4), leafMat);
        seg2.scale.set(1.1, 1, 0.16);
        seg2.position.set(0, 0.06, 0.68);
        seg2.rotation.x = tilt + 1.18;
        setShadowFlags(seg2, true, false);
        frond.add(seg2);

        crown.add(frond);
    }

    return g;
}

/**
 * Grounded curved coconut palm (for coastal/island dioramas). Local y=0 sits flush on sand.
 */
export function buildCoconutPalm(THREE, trunkMat, leafMat, coconutMat, height = 3.1, lean = 0.65) {
    const g = new THREE.Group();
    const pts = [
        [0, -0.02, 0],
        [lean * 0.35, height * 0.32, 0.08],
        [lean * 0.85, height * 0.68, -0.04],
        [lean * 1.05, height, 0.04]
    ];
    const trunk = makeTube(THREE, pts, 0.105, 14, 8, trunkMat);
    g.add(trunk);

    // Subtle bark collar rings along lower half
    for (let i = 1; i <= 4; i++) {
        const t = i * 0.19;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.112 - t * 0.012, 0.016, 6, 10), trunkMat);
        ring.rotation.x = Math.PI / 2;
        ring.rotation.y = -0.14;
        ring.position.set(lean * t * 0.95, height * t, 0.02);
        g.add(ring);
    }

    const crown = new THREE.Group();
    crown.position.set(lean * 1.05, height, 0.04);
    g.add(crown);

    // Cluster of coconuts tucked under fronds
    if (coconutMat) {
        [[0.08, -0.12, 0.08], [-0.09, -0.11, 0.05], [0.02, -0.14, -0.10]].forEach(([x, y, z]) => {
            const c = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 7), coconutMat);
            c.position.set(x, y, z);
            setShadowFlags(c, true, true);
            crown.add(c);
        });
    }

    const frondCount = 8;
    for (let i = 0; i < frondCount; i++) {
        const ang = (i / frondCount) * Math.PI * 2 + (i % 2) * 0.15;
        const frond = new THREE.Group();
        frond.rotation.y = ang;
        const drop = i % 2 === 0 ? 0.36 : 0.68;

        const seg1 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.05, 4), leafMat);
        seg1.scale.set(1.25, 1, 0.16);
        seg1.position.set(0, 0.24, 0.38);
        seg1.rotation.x = drop + 0.72;
        setShadowFlags(seg1, true, false);
        frond.add(seg1);

        const seg2 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.85, 4), leafMat);
        seg2.scale.set(1.1, 1, 0.14);
        seg2.position.set(0, -0.02, 0.98);
        seg2.rotation.x = drop + 1.28;
        setShadowFlags(seg2, true, false);
        frond.add(seg2);

        crown.add(frond);
    }

    return g;
}

/**
 * Stylized low-poly matte tropical canopy tree (grounded at local y = 0).
 */
export function buildTropicalTree(THREE, trunkMat, canopyMat, canopyAltMat, scale = 1.0, seed = 1) {
    const g = new THREE.Group();
    const rand = createRng(seed);
    const trunkH = 0.85 * scale;
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065 * scale, 0.115 * scale, trunkH, 7),
        trunkMat
    );
    trunk.position.y = trunkH * 0.5 - 0.02;
    setShadowFlags(trunk, true, true);
    g.add(trunk);

    const puffs = [
        [0, trunkH + 0.42 * scale, 0, 0.56 * scale, canopyMat],
        [-0.32 * scale, trunkH + 0.24 * scale, 0.22 * scale, 0.38 * scale, canopyAltMat || canopyMat],
        [0.30 * scale, trunkH + 0.28 * scale, -0.18 * scale, 0.36 * scale, canopyAltMat || canopyMat],
        [0.08 * scale, trunkH + 0.68 * scale, -0.06 * scale, 0.34 * scale, canopyMat]
    ];
    puffs.forEach(([x, y, z, r, m]) => {
        const geom = new THREE.DodecahedronGeometry(r, 0);
        const mesh = new THREE.Mesh(geom, m);
        mesh.position.set(x, y, z);
        mesh.scale.set(1.0 + (rand() - 0.5) * 0.15, 0.78 + rand() * 0.12, 1.0 + (rand() - 0.5) * 0.15);
        mesh.rotation.y = rand() * Math.PI * 2;
        setShadowFlags(mesh, true, true);
        g.add(mesh);
    });
    return g;
}

/**
 * Stylized layered conifer/pine tree for Hutan Pinus Mentaos & mountain ridges.
 */
export function buildPineTree(THREE, trunkMat, foliageMat, scale = 1.0) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055 * scale, 0.09 * scale, 0.95 * scale, 6),
        trunkMat
    );
    trunk.position.y = 0.46 * scale;
    setShadowFlags(trunk, true, true);
    g.add(trunk);

    for (let i = 0; i < 3; i++) {
        const cone = new THREE.Mesh(
            new THREE.ConeGeometry((0.56 - i * 0.13) * scale, (0.92 - i * 0.12) * scale, 7),
            foliageMat
        );
        cone.position.y = (0.95 + i * 0.48) * scale;
        cone.rotation.y = i * 0.45;
        setShadowFlags(cone, true, true);
        g.add(cone);
    }
    return g;
}

/**
 * Stylized wooden Banjar jukung boat (local y=0 sits at waterline!).
 */
export function buildJukungBoat(THREE, hullMat, trimMat, options = {}) {
    const g = new THREE.Group();
    const length = options.length || 2.15;
    const width = options.width || 0.54;
    const depth = options.depth || 0.24;

    // Tapered hull built from extruded profile for authentic curved prow/stern
    const shape = new THREE.Shape();
    const hl = length * 0.5;
    const hw = width * 0.5;
    shape.moveTo(-hl, 0);
    shape.quadraticCurveTo(-hl * 0.55, hw, hl * 0.55, hw);
    shape.quadraticCurveTo(hl * 0.88, hw * 0.5, hl, 0);
    shape.quadraticCurveTo(hl * 0.88, -hw * 0.5, hl * 0.55, -hw);
    shape.quadraticCurveTo(-hl * 0.55, -hw, -hl, 0);

    const hullGeom = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.025,
        bevelSegments: 2,
        curveSegments: 14
    });
    hullGeom.rotateX(-Math.PI / 2);
    const hull = new THREE.Mesh(hullGeom, hullMat);
    hull.position.y = -0.05;
    setShadowFlags(hull, true, true);
    g.add(hull);

    // Dark recessed interior deck plank
    const innerGeom = new THREE.ExtrudeGeometry(shape, {
        depth: 0.04,
        bevelEnabled: false,
        curveSegments: 12
    });
    innerGeom.scale(0.84, 0.72, 1);
    innerGeom.rotateX(-Math.PI / 2);
    const inner = new THREE.Mesh(innerGeom, trimMat);
    inner.position.y = depth - 0.03;
    inner.receiveShadow = true;
    g.add(inner);

    // Upturned prow & stern tips
    [-1, 1].forEach(dir => {
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.30, 5), hullMat);
        tip.position.set(dir * (hl + 0.02), depth + 0.05, 0);
        tip.rotation.z = -dir * 0.62;
        setShadowFlags(tip, true, true);
        g.add(tip);
    });

    // Crossbar wooden thwarts
    [-0.42, 0.0, 0.42].forEach(bx => {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, width * 0.80), trimMat);
        seat.position.set(bx * (length / 2.15), depth - 0.01, 0);
        setShadowFlags(seat, true, true);
        g.add(seat);
    });

    // Optional vendor silhouette + conical woven tanggui hat
    if (options.vendor) {
        const vGroup = new THREE.Group();
        vGroup.position.set(-length * 0.16, depth + 0.02, 0);
        const bodyMat = options.shirtMat || trimMat;
        const hatMat = options.hatMat || hullMat;
        const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.125, 0.28, 8), bodyMat);
        torso.position.y = 0.14;
        setShadowFlags(torso, true, true);
        vGroup.add(torso);

        const head = new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 7), options.skinMat || bodyMat);
        head.position.y = 0.34;
        setShadowFlags(head, true, false);
        vGroup.add(head);

        const tanggui = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.14, 10), hatMat);
        tanggui.position.y = 0.42;
        setShadowFlags(tanggui, true, true);
        vGroup.add(tanggui);

        g.add(vGroup);
    }

    // Optional produce baskets
    if (Array.isArray(options.produce) && options.produce.length) {
        options.produce.forEach((p, idx) => {
            const basket = new THREE.Mesh(
                new THREE.CylinderGeometry(0.16, 0.12, 0.12, 9),
                options.basketMat || trimMat
            );
            const px = (idx === 0 ? 0.14 : (idx === 1 ? 0.46 : -0.44)) * (length / 2.15);
            const pz = idx === 0 ? 0.03 : (idx === 1 ? -0.04 : 0.0);
            basket.position.set(px, depth + 0.04, pz);
            setShadowFlags(basket, true, true);
            g.add(basket);

            const pileMat = p.mat;
            const pile = new THREE.Mesh(new THREE.SphereGeometry(0.145, 9, 7), pileMat);
            pile.scale.set(1.0, 0.62, 1.0);
            pile.position.set(px, depth + 0.11, pz);
            setShadowFlags(pile, true, true);
            g.add(pile);
        });
    }

    return g;
}

/**
 * Stylized low wooden gazebo / viewing pavilion (local y=0 sits flush on ground).
 */
export function buildGazebo(THREE, woodMat, darkWoodMat, roofMat, width = 1.65, height = 1.42) {
    const g = new THREE.Group();
    const hw = width * 0.5;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(width, 0.16, width), woodMat);
    deck.position.y = 0.08;
    setShadowFlags(deck, true, true);
    g.add(deck);

    // Corner posts
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.10, height, 0.10), darkWoodMat);
        post.position.set(sx * (hw - 0.14), 0.16 + height * 0.5, sz * (hw - 0.14));
        setShadowFlags(post, true, true);
        g.add(post);
    });

    // Low perimeter railing on 3 sides (open front toward camera)
    const railH = 0.42;
    const backRail = new THREE.Mesh(new THREE.BoxGeometry(width - 0.24, 0.06, 0.06), woodMat);
    backRail.position.set(0, 0.16 + railH, -(hw - 0.14));
    g.add(backRail);
    [-1, 1].forEach(sx => {
        const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, width - 0.24), woodMat);
        sideRail.position.set(sx * (hw - 0.14), 0.16 + railH, 0);
        g.add(sideRail);
    });

    // Pyramidal shingled Banjar-style roof
    const roof = new THREE.Mesh(new THREE.ConeGeometry(width * 0.90, width * 0.56, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 0.16 + height + width * 0.24;
    setShadowFlags(roof, true, true);
    g.add(roof);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), darkWoodMat);
    finial.position.y = 0.16 + height + width * 0.54;
    g.add(finial);

    return g;
}

/**
 * Shared flush circular deck disc (for models that sit inside the plinth rim without a split river).
 */
export function buildFullDeckDisc(THREE, mat, radius = PLINTH_DECK_R) {
    const geom = new THREE.CylinderGeometry(radius, radius, 0.16, 48);
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.y = -0.08;
    mesh.receiveShadow = true;
    return mesh;
}

/**
 * Shared museum-diorama water+deck split along QUAY_Z (used by waterfront & Pasar Terapung).
 */
export function buildSplitRiverBase(THREE, palette, options = {}) {
    const zCut = options.zCut != null ? options.zCut : 1.05;
    const deckMat = options.deckMat;
    const curbMat = options.curbMat;
    const bedMat = options.bedMat;
    const waterOpts = options.waterOpts || {};
    const group = new THREE.Group();

    const backInfo = createSemiShape(THREE, PLINTH_DECK_R, zCut, false);
    const deckGeom = new THREE.ExtrudeGeometry(backInfo.shape, {
        depth: 0.16,
        bevelEnabled: false,
        curveSegments: 40
    });
    normalizeUvForShape(THREE, deckGeom, PLINTH_DECK_R);
    deckGeom.rotateX(-Math.PI / 2);
    const deckMesh = new THREE.Mesh(deckGeom, deckMat);
    deckMesh.position.y = -0.16;
    deckMesh.receiveShadow = true;
    group.add(deckMesh);

    const quayBeam = new THREE.Mesh(
        new THREE.BoxGeometry(backInfo.halfChord * 2 + 0.08, 0.20, 0.18),
        curbMat
    );
    quayBeam.position.set(0, -0.05, zCut);
    setShadowFlags(quayBeam, true, true);
    group.add(quayBeam);

    const riverInfo = createSemiShape(THREE, PLINTH_DECK_R, zCut, true);
    const bedGeom = new THREE.ShapeGeometry(riverInfo.shape, 36);
    bedGeom.rotateX(-Math.PI / 2);
    const riverBed = new THREE.Mesh(bedGeom, bedMat);
    riverBed.position.y = -0.17;
    riverBed.receiveShadow = true;
    group.add(riverBed);

    const waterMat = createWaterMaterial(THREE, palette, {
        shoreZ: zCut,
        ...waterOpts
    });
    const riverGeom = new THREE.ShapeGeometry(riverInfo.shape, 36);
    riverGeom.rotateX(-Math.PI / 2);
    const riverMesh = new THREE.Mesh(riverGeom, waterMat);
    riverMesh.position.y = -0.04;
    group.add(riverMesh);

    return { group, waterMat, halfChord: backInfo.halfChord, zCut };
}
