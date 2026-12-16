/* ================ PAGE DESIGN : paysage à l'encre en 3D ================
 * Un paysage « shan shui » (montagnes et eau) peint à l'encre, en vraie 3D :
 * plusieurs chaînes de montagnes à différentes profondeurs, de la brume qui passe entre elles,
 * un soleil cinabre, et une étendue d'eau au premier plan.
 * - La caméra dérive lentement et suit un peu la souris : les plans bougent en parallaxe.
 * - Un clic dépose une goutte d'encre qui se diffuse (dans l'eau ou dans le ciel).
 *   Le geste « cercle » du mode dessin fait pareil (événement « encre:goutte » de pageDesign.js).
 * - Les couleurs suivent le thème clair / sombre (--papier2, --encre, --cinabre).
 * - Sans WebGL ou sans three.js : rien ne change. « Réduire les animations » : image fixe.
 */
(() => {
    if (!window.THREE) return;
    const racine = document.documentElement;
    const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const canvas = document.createElement('canvas');
    canvas.className = 'encre3d';
    canvas.setAttribute('aria-hidden', 'true');
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
    } catch (e) {
        return;
    }
    document.body.prepend(canvas);
    document.body.classList.add('ds-body--3d');

    // ---------- couleurs du thème ----------
    const lire = nom => getComputedStyle(racine).getPropertyValue(nom).trim();
    const uniformsCommuns = {
        uPapier: { value: new THREE.Color() },
        uEncre: { value: new THREE.Color() },
        uCinabre: { value: new THREE.Color() },
        uTemps: { value: 0 },
        // jusqu'à 6 gouttes : (x, y, instant du dépôt, surface : 0 = ciel, 1 = eau)
        uGouttes: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -100, -1)) }
    };
    function couleurs() {
        uniformsCommuns.uPapier.value.set(lire('--papier2') || '#f4f4f4');
        uniformsCommuns.uEncre.value.set(lire('--encre') || '#1d2023');
        uniformsCommuns.uCinabre.value.set(lire('--cinabre') || '#d4574d');
        besoin = true;
    }

    // ---------- morceaux de shader partagés ----------
    const BRUIT = /* glsl */`
        uniform vec3 uPapier, uEncre, uCinabre;
        uniform float uTemps;
        uniform vec4 uGouttes[6];
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float bruit(vec2 p) {
            vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
        }
        float fbm(vec2 p) {
            float v = 0.0, a = 0.5;
            for (int i = 0; i < 4; i++) { v += a * bruit(p); p *= 2.03; a *= 0.5; }
            return v;
        }
        // une goutte d'encre qui se diffuse : vite au début, puis de plus en plus lentement
        float encre(vec2 p, float surface) {
            float total = 0.0;
            for (int i = 0; i < 6; i++) {
                vec4 g = uGouttes[i];
                float age = uTemps - g.z;
                if (abs(g.w - surface) > 0.5 || age < 0.0 || age > 16.0) continue;
                vec2 q = p - g.xy;
                float e = 1.0 - exp(-age * 0.7);
                vec2 w = vec2(fbm(q * 0.35 + age * 0.05), fbm(q * 0.35 + 7.3 - age * 0.04)) - 0.5;
                float r = length(q + w * (1.5 + 5.0 * e));
                float R = 0.5 + 6.0 * e;
                float tache = smoothstep(R, R * 0.2, r);
                float fils = fbm(q * 0.9 + w * 3.0);
                float d = tache * (0.35 + 0.8 * fils) + smoothstep(R * 0.3, 0.0, r) * 0.5 * exp(-age * 0.35);
                total = max(total, d * (1.0 - smoothstep(7.0, 16.0, age)));
            }
            return clamp(total, 0.0, 1.0);
        }
    `;
    const SOMMETS_SIMPLES = /* glsl */`
        varying vec3 vMonde;
        varying vec2 vUv;
        void main() {
            vUv = uv;
            vec4 m = modelMatrix * vec4(position, 1.0);
            vMonde = m.xyz;
            gl_Position = projectionMatrix * viewMatrix * m;
        }
    `;

    // ---------- scène ----------
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.5, 200);

    // Le ciel : papier, nuages très pâles, soleil cinabre, gouttes
    const ciel = new THREE.Mesh(new THREE.PlaneGeometry(300, 150), new THREE.ShaderMaterial({
        uniforms: uniformsCommuns,
        vertexShader: SOMMETS_SIMPLES,
        fragmentShader: BRUIT + /* glsl */`
            varying vec3 vMonde;
            void main() {
                vec2 p = vMonde.xy;
                float nuages = smoothstep(0.55, 0.85, fbm(p * vec2(0.035, 0.09) + vec2(uTemps * 0.004, 0.0))) * 0.12;
                vec3 c = mix(uPapier, uEncre, nuages);
                // soleil : un disque cinabre au bord irrégulier, comme un sceau
                float d = length(p - vec2(30.0, 24.0)) + (fbm(p * 0.6) - 0.5) * 1.2;
                c = mix(c, uCinabre, smoothstep(5.2, 4.8, d) * 0.9);
                c = mix(c, uEncre, encre(p * 0.22, 0.0) * 0.85); // le ciel est loin : on agrandit la goutte
                gl_FragColor = vec4(c, 1.0);
            }
        `
    }));
    ciel.position.set(0, 8, -80);
    scene.add(ciel);

    // L'eau au premier plan : rides horizontales au lavis + gouttes
    const eau = new THREE.Mesh(new THREE.PlaneGeometry(300, 60), new THREE.ShaderMaterial({
        uniforms: uniformsCommuns,
        vertexShader: SOMMETS_SIMPLES,
        fragmentShader: BRUIT + /* glsl */`
            varying vec3 vMonde;
            void main() {
                vec2 p = vMonde.xz;
                float rides = smoothstep(0.62, 0.8, fbm(vec2(p.x * 0.08 + uTemps * 0.02, p.y * 1.4))) * 0.22;
                vec3 c = mix(uPapier, uEncre, rides);
                c = mix(c, uEncre, encre(p, 1.0) * 0.9);
                // au loin, l'eau se perd dans la brume
                c = mix(c, uPapier, smoothstep(-6.0, -24.0, p.y));
                gl_FragColor = vec4(c, 1.0);
            }
        `
    }));
    eau.rotation.x = -Math.PI / 2;
    eau.position.set(0, -1.4, -14);
    scene.add(eau);

    // ---------- montagnes ----------
    // hauteur d'une crête : bruit lisse + quelques pics pointus (aléatoire mais toujours le même)
    function hasard(seed) {
        let a = seed;
        return () => {
            a |= 0; a = a + 0x6D2B79F5 | 0;
            let t = Math.imul(a ^ a >>> 15, 1 | a);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
    }
    function crete(seed, base, amplitude, largeur) {
        const r = hasard(seed);
        const valeurs = Array.from({ length: 64 }, r);
        const bruit1D = x => {
            const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
            return valeurs[(i % 64 + 64) % 64] * (1 - u) + valeurs[((i + 1) % 64 + 64) % 64] * u;
        };
        const pics = Array.from({ length: 7 }, () => ({ c: (r() - 0.5) * largeur, l: 2 + r() * 5, h: 0.35 + r() * 0.65 }));
        return x => {
            let h = bruit1D(x * 0.12) * 0.6 + bruit1D(x * 0.4 + 9) * 0.2 + bruit1D(x * 1.3 + 3) * 0.06;
            pics.forEach(p => { h += Math.exp(-(((x - p.c) / p.l) ** 2)) * p.h; });
            return base + h * amplitude;
        };
    }

    const MATIERE_MONTAGNE = {
        vertexShader: /* glsl */`
            attribute float aSommet;
            varying float vSous;   // distance sous la crête
            varying vec2 vP;
            void main() {
                vSous = aSommet - position.y;
                vP = position.xy;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: BRUIT + /* glsl */`
            uniform float uLoin;    // 0 = proche (encre dense), 1 = lointain (pâle)
            varying float vSous;
            varying vec2 vP;
            void main() {
                // encre concentrée sur la crête, qui se dilue vers le bas (lavis)
                float stries = fbm(vec2(vP.x * 2.2, vP.y * 0.35 + vP.x * 0.3));
                float lavis = exp(-vSous * (0.55 + uLoin * 0.5)) * (0.55 + 0.6 * stries);
                float trait = smoothstep(0.14, 0.0, vSous) * 0.5;       // le contour au pinceau
                float d = clamp(max(lavis, trait), 0.0, 1.0) * mix(0.95, 0.3, uLoin);
                // le pied de la montagne disparaît dans la brume
                d *= smoothstep(5.5 - uLoin * 1.5, 0.6, vSous + (fbm(vP * 0.25) - 0.5) * 1.5);
                d *= smoothstep(-1.4, 0.6, vP.y + (fbm(vP * 0.3) - 0.5) * 0.8); // et au ras de l'eau
                gl_FragColor = vec4(mix(uPapier, uEncre, d), 1.0);
            }
        `
    };

    const LARGEUR = 160;
    const COUCHES = [
        { z: -62, base: 3, amp: 9, seed: 11 },
        { z: -44, base: 1.5, amp: 7, seed: 23 },
        { z: -30, base: 0, amp: 5.5, seed: 37 },
        { z: -18, base: -1, amp: 3.6, seed: 41 },
        { z: -9, base: -1.8, amp: 2.2, seed: 53 }
    ];
    const montagnes = COUCHES.map((c, i) => {
        const h = crete(c.seed, c.base, c.amp, LARGEUR * 0.6);
        const N = 220, positions = [], sommets = [], index = [];
        for (let k = 0; k <= N; k++) {
            const x = (k / N - 0.5) * LARGEUR, y = h(x);
            positions.push(x, y, 0, x, -12, 0);
            sommets.push(y, y);
            if (k < N) { const a = k * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geo.setAttribute('aSommet', new THREE.Float32BufferAttribute(sommets, 1));
        geo.setIndex(index);
        const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
            uniforms: Object.assign({ uLoin: { value: 1 - i / (COUCHES.length - 1) } }, uniformsCommuns),
            vertexShader: MATIERE_MONTAGNE.vertexShader,
            fragmentShader: MATIERE_MONTAGNE.fragmentShader
        }));
        m.position.z = c.z;
        scene.add(m);
        return m;
    });

    // ---------- brume qui passe entre les montagnes ----------
    const brumes = [-52, -36, -24, -13].map((z, i) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(LARGEUR, 10), new THREE.ShaderMaterial({
            uniforms: Object.assign({ uDecalage: { value: i * 17.3 } }, uniformsCommuns),
            transparent: true,
            depthWrite: false,
            vertexShader: SOMMETS_SIMPLES,
            fragmentShader: BRUIT + /* glsl */`
                uniform float uDecalage;
                varying vec2 vUv;
                varying vec3 vMonde;
                void main() {
                    float n = fbm(vec2(vMonde.x * 0.05 + uTemps * 0.012 + uDecalage, vUv.y * 2.0 + uDecalage));
                    float a = smoothstep(0.35, 0.7, n) * smoothstep(1.0, 0.35, vUv.y) * smoothstep(0.0, 0.2, vUv.y);
                    gl_FragColor = vec4(uPapier, a * 0.85);
                }
            `
        }));
        m.position.set(0, COUCHES[i + 1].base + 1.5, z);
        scene.add(m);
        return m;
    });

    // ---------- gouttes d'encre ----------
    const rayon = new THREE.Raycaster();
    const souris = new THREE.Vector2();
    let prochaine = 0;
    function deposer(x, y) {
        if (calme) return;
        souris.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1);
        rayon.setFromCamera(souris, camera);
        // l'eau si on clique dessus, sinon le ciel (même derrière une montagne : l'encre déborde autour)
        const surEau = rayon.intersectObject(eau)[0];
        const devant = rayon.intersectObjects(montagnes)[0];
        let g;
        if (surEau && (!devant || surEau.distance < devant.distance)) g = [surEau.point.x, surEau.point.z, 1];
        else {
            const surCiel = rayon.intersectObject(ciel)[0];
            if (!surCiel) return;
            g = [surCiel.point.x * 0.22, surCiel.point.y * 0.22, 0];
        }
        uniformsCommuns.uGouttes.value[prochaine].set(g[0], g[1], uniformsCommuns.uTemps.value, g[2]);
        prochaine = (prochaine + 1) % 6;
    }
    document.addEventListener('pointerdown', e => {
        if (document.body.classList.contains('dessin')) return; // en mode dessin, le clic sert à tracer
        if (e.target.closest('a, button, input, textarea, select, label, #aide-dessin')) return;
        deposer(e.clientX, e.clientY);
    });
    // le geste « cercle » (pageDesign.js) fait aussi tomber une goutte
    addEventListener('encre:goutte', e => deposer(e.detail.x, e.detail.y));

    // ---------- taille, animation ----------
    let besoin = true, horloge = 0, avant = performance.now();
    let mx = 0, my = 0, sx = 0, sy = 0;

    function redimensionner() {
        const etroit = innerWidth < 700;
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, etroit ? 1 : 1.5));
        renderer.setSize(innerWidth, innerHeight, false);
        camera.aspect = innerWidth / innerHeight;
        camera.fov = camera.aspect < 0.8 ? 62 : 45; // téléphone en hauteur : on voit plus haut
        camera.updateProjectionMatrix();
        besoin = true;
    }

    function dessiner(t) {
        uniformsCommuns.uTemps.value = t;
        const derive = Math.sin(t * 0.04) * 4;
        camera.position.set(derive + sx * 2.2, 1.2 + sy * 0.7, 10);
        camera.lookAt(derive * 0.6 + sx * 0.8, 3.2, -40);
        renderer.render(scene, camera);
    }

    function boucle(maintenant) {
        if (document.hidden) { enCours = false; return; }
        horloge += Math.min(0.05, (maintenant - avant) / 1000);
        avant = maintenant;
        sx += (mx - sx) * 0.03;
        sy += (my - sy) * 0.03;
        dessiner(horloge);
        requestAnimationFrame(boucle);
    }
    let enCours = false;
    function relancer() {
        if (calme) { if (besoin) { dessiner(0); besoin = false; } return; }
        if (enCours || document.hidden) return;
        enCours = true;
        avant = performance.now();
        requestAnimationFrame(boucle);
    }

    if (matchMedia('(pointer: fine)').matches) {
        addEventListener('pointermove', e => {
            mx = (e.clientX / innerWidth - 0.5) * 2;
            my = -(e.clientY / innerHeight - 0.5) * 2;
        }, { passive: true });
    }
    addEventListener('themechange', () => { couleurs(); relancer(); });
    addEventListener('resize', () => { redimensionner(); relancer(); });
    document.addEventListener('visibilitychange', relancer);

    couleurs();
    redimensionner();
    relancer();
})();
