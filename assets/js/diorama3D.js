/* ================ ACCUEIL 3D : ma chambre en diorama (modèle Blender) ================
 * Remplace le dessin SVG de la fenêtre (dans <figure class="fenetre">) par le diorama
 * de ma chambre, modélisé dans Blender puis exporté en glTF (assets/models/diorama.glb).
 * - Les animations faites dans Blender sont jouées en boucle : flocons à la fenêtre,
 *   grande roue, queue du chat, vapeur du mug, plante carnivore, petit héros de la TV,
 *   et dehors le jardin d'hiver (arbres enneigés, bonhomme de neige, lampadaire, feuilles qui tombent).
 * - La nuit : lumière bleue de la lune, lampes et guirlandes chaudes qui vacillent un peu.
 * - En thème clair (bouton soleil/lune, theme.js) : la version « Diorama_clair » du .blend, murs beiges,
 *   soleil d'après-midi. Mêmes objets, seules quelques couleurs et les lumières changent, donc un seul .glb.
 * - La caméra tourne doucement autour du diorama avec la souris (ou toute seule sur mobile).
 *
 * - Si three.js, le GLTFLoader, WebGL ou le modèle manque, rien ne change : le SVG reste affiché.
 * - « Réduire les animations » : le diorama s'affiche, mais immobile.
 * - On ne dessine que quand la fenêtre est à l'écran.
 */
(() => {
    const figure = document.querySelector('.fenetre');
    if (!figure || !window.THREE || !THREE.GLTFLoader) return;
    const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sourisFine = matchMedia('(pointer: fine)').matches;
    const MODELE = figure.dataset.modele || './assets/models/diorama.glb';

    const canvas = document.createElement('canvas');
    canvas.className = 'salon3d';
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch (e) {
        return; // pas de WebGL : on garde le dessin SVG
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    // ---------- scène, caméra ----------
    const scene = new THREE.Scene();
    // caméra orthographique, comme la caméra du fichier Blender (vue « maquette » en 3/4)
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
    const CIBLE = new THREE.Vector3(0, 0.8, 0);
    const BASE = { rayon: 14, angle: Math.PI / 4, haut: 0.5 }; // 45°, un peu au-dessus

    // ---------- lumières (reprises de la scène Blender, en plus doux) ----------
    const ciel = new THREE.HemisphereLight(0x8a9cf0, 0x1c1830, 0.42);
    scene.add(ciel);
    const lune = new THREE.DirectionalLight(0xa9b6ff, 0.7); // la lune (le soleil en thème clair)
    lune.position.set(4, 5, 4);
    scene.add(lune);
    const fenetre = new THREE.PointLight(0x6f8fd6, 1.1, 4.5, 1.6); // lumière bleue qui entre par la fenêtre
    fenetre.position.set(-0.3, 1.6, -1.45);
    scene.add(fenetre);
    const chaudes = [
        { p: [0.2, 2.3, -0.2], i: 1.0, d: 6.5 },   // « Appoint chaud » au plafond
        { p: [0, 1.05, -1.55], i: 1.1, d: 2.8 },   // lampe de chevet
        { p: [-1.6, 1.3, 0.1], i: 1.0, d: 2.6 },   // lampe du bureau
        { p: [1.5, 0.9, 1.5], i: 0.8, d: 2.4 },   // sapin
        { p: [3.45, 1.45, 0.75], i: 1.3, d: 3.2 } // lampadaire dehors, dans la neige
    ].map(o => {
        const l = new THREE.PointLight(0xffa04a, o.i, o.d, 1.7);
        l.position.set(...o.p);
        l.userData.base = l.userData.nuit = o.i;
        scene.add(l);
        return l;
    });

    // ---------- deux ambiances : nuit (Diorama.blend) et clair (Diorama_clair.blend) ----------
    // couleurs en linéaire, recopiées des matériaux Blender (Base Color)
    const AMBIANCES = {
        nuit: {
            ciel: [0x8a9cf0, 0x1c1830, 0.42], astre: [0xa9b6ff, 0.7], fenetre: [0x6f8fd6, 1.1],
            lampes: 1, exposition: 1.05, vitre: [0x0b1630, 1]
        },
        clair: {
            ciel: [0xffe9cc, 0x7a5236, 0.6], astre: [0xffe6c4, 1.05], fenetre: [0xfff2e0, 0.9],
            lampes: 0.35, exposition: 0.92, vitre: [0xf7e7d4, 0.9],
            couleurs: {
                'Chambre_Mur': [0.815, 0.651, 0.509],
                'Chambre_Blanc': [0.93, 0.807, 0.672],
                'Chambre_Lit matelas': [0.93, 0.807, 0.672],
                'Chambre_Mug': [0.93, 0.807, 0.672],
                'Chambre_Lit couverture': [0.694, 0.175, 0.024],
                'Chambre_Tissu bleu': [0.694, 0.175, 0.024],
                'Chambre_Socle': [0.195, 0.093, 0.051],
                'Chambre_Tapis bureau': [0.195, 0.093, 0.051],
                'Chambre_Terre exterieur': [0.195, 0.093, 0.051],
                'Chambre_Lampadaire': [0.044, 0.017, 0.009],
                'Chambre_Vitre': [0.93, 0.807, 0.672]
            }
        }
    };
    const themeActuel = () => (window.themeAccueil && window.themeAccueil() === 'clair' ? 'clair' : 'nuit');
    const materiaux = new Map(); // nom → matériaux du modèle (couleur de nuit gardée dans userData)
    let vitre = null;

    function appliquerAmbiance(nom) {
        const a = AMBIANCES[nom];
        ciel.color.setHex(a.ciel[0]); ciel.groundColor.setHex(a.ciel[1]); ciel.intensity = a.ciel[2];
        lune.color.setHex(a.astre[0]); lune.intensity = a.astre[1];
        fenetre.color.setHex(a.fenetre[0]); fenetre.intensity = a.fenetre[1];
        chaudes.forEach(l => { l.userData.base = l.userData.nuit * a.lampes; });
        renderer.toneMappingExposure = a.exposition;
        materiaux.forEach((liste, nomMat) => liste.forEach(m => {
            const c = a.couleurs && a.couleurs[nomMat];
            if (c) m.color.setRGB(c[0], c[1], c[2]);
            else m.color.copy(m.userData.couleurNuit);
        }));
        if (vitre) { vitre.emissive.setHex(a.vitre[0]); vitre.emissiveIntensity = a.vitre[1]; }
    }

    // ---------- parquet (la texture procédurale de Blender ne passe pas en glTF) ----------
    function parquet() {
        const c = document.createElement('canvas');
        c.width = c.height = 512;
        const g = c.getContext('2d');
        const lattes = 16, lh = 512 / lattes;
        for (let i = 0; i < lattes; i++) {
            let x = -((i * 137) % 300);
            while (x < 512) {
                const l = 120 + ((i * 53 + x) % 70);
                const t = ((i * 7 + Math.floor(x)) % 5) * 4;
                g.fillStyle = `rgb(${104 + t},${66 + t * 0.6},${42 + t * 0.3})`;
                g.fillRect(x, i * lh, l, lh);
                g.fillStyle = 'rgba(40,22,14,.55)';
                g.fillRect(x + l - 2, i * lh, 2, lh);
                x += l;
            }
            g.fillStyle = 'rgba(40,22,14,.6)';
            g.fillRect(0, i * lh + lh - 2, 512, 2);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = 4;
        return tex;
    }

    // ---------- feuillage enneigé ----------
    // Dans Blender : la normale (axe Z) passe dans une rampe de couleur, vert sapin sur les côtés,
    // neige sur le dessus. Le glTF ne garde pas ce nœud, alors on refait la même chose dans le shader.
    function neigeSurLeDessus(m) {
        m.color.setRGB(1, 1, 1);
        m.onBeforeCompile = sh => {
            sh.vertexShader = 'varying float vHautNeige;\n' + sh.vertexShader.replace(
                '#include <beginnormal_vertex>',
                '#include <beginnormal_vertex>\n vHautNeige = normalize(mat3(modelMatrix) * objectNormal).y;'
            );
            sh.fragmentShader = 'varying float vHautNeige;\n' + sh.fragmentShader.replace(
                '#include <color_fragment>',
                '#include <color_fragment>\n diffuseColor.rgb = mix(vec3(0.025, 0.058, 0.037), vec3(0.815, 0.855, 0.939), smoothstep(0.25, 0.45, vHautNeige));'
            );
        };
        m.needsUpdate = true;
    }

    // ---------- chargement du modèle ----------
    let mixer = null, horloge = 0;
    const loader = new THREE.GLTFLoader();
    loader.load(MODELE, gltf => {
        const modele = gltf.scene;
        modele.traverse(o => {
            if (!o.isMesh) return;
            const mats = Array.isArray(o.material) ? o.material : [o.material];
            mats.forEach(m => {
                // la force d'émission de Blender (ampoules, écrans…) est rangée dans userData
                const force = m.userData && m.userData.emissionForce;
                if (force) m.emissiveIntensity = Math.min(2.2, 0.55 + force * 0.25);
                if (m.name === 'Chambre_Vitre') vitre = m;
                if (!materiaux.has(m.name)) materiaux.set(m.name, []);
                if (!m.userData.couleurNuit) { m.userData.couleurNuit = m.color.clone(); materiaux.get(m.name).push(m); }
                if (m.name === 'Chambre_Feuillage enneige') neigeSurLeDessus(m);
            });
            if (o.name === 'Sol') {
                // on pose des lattes sur le dessus du sol
                const p = new THREE.Mesh(
                    new THREE.PlaneGeometry(4, 4),
                    new THREE.MeshStandardMaterial({ map: parquet(), roughness: 0.75 })
                );
                p.rotation.x = -Math.PI / 2;
                p.position.y = 0.001;
                scene.add(p);
            }
        });
        scene.add(modele);
        appliquerAmbiance(themeActuel());

        if (gltf.animations.length) {
            mixer = new THREE.AnimationMixer(modele);
            gltf.animations.forEach(clip => mixer.clipAction(clip).play());
        }

        // le texte alternatif passe du SVG (caché) au canvas
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', 'Ma chambre en diorama 3D, la nuit : un lit, un bureau avec PC et lampe, une télé cathodique, un sapin de Noël illuminé, un chat sur l’étagère, une plante carnivore et la neige qui tombe derrière la fenêtre');
        const ancien = figure.querySelector('svg');
        if (ancien) ancien.setAttribute('aria-hidden', 'true');
        figure.appendChild(canvas);
        figure.classList.add('fenetre--3d');

        redimensionner();
        if (mixer) mixer.update(reduit ? 1.2 : 0);
        dessiner(3);
        relancer();
    }, undefined, () => { /* modèle introuvable : on garde le dessin SVG */ });

    // ---------- taille ----------
    const MARGE = 1.22;
    function redimensionner() {
        // le canvas déborde de la figure (diorama « flottant », _scene3d.scss) : on prend sa taille à lui
        const l = canvas.clientWidth || figure.clientWidth, h = canvas.clientHeight || figure.clientHeight;
        if (!l || !h) return;
        renderer.setSize(l, h, false);
        const ratio = l / h;
        // le diorama (environ 6,4 × 6 unités vu en 3/4) doit tenir dans le cadre
        // × MARGE : le canvas est 16 % plus grand que la figure, on recule d'autant (+ un peu d'air autour)
        const demiL = Math.max(3.45, 3.25 * ratio) * MARGE;
        const demiH = demiL / ratio;
        camera.left = -demiL; camera.right = demiL;
        camera.top = demiH; camera.bottom = -demiH;
        camera.updateProjectionMatrix();
    }

    // ---------- animation ----------
    let visible = false, avant = performance.now();
    let mx = 0, my = 0, sx = 0, sy = 0;

    function dessiner(t) {
        // caméra : tourne un peu autour du diorama selon la souris
        const a = BASE.angle + sx * 0.28;
        const h = BASE.haut - sy * 0.12;
        camera.position.set(
            CIBLE.x + Math.sin(a) * Math.cos(h) * BASE.rayon,
            CIBLE.y + Math.sin(h) * BASE.rayon,
            CIBLE.z + Math.cos(a) * Math.cos(h) * BASE.rayon
        );
        camera.lookAt(CIBLE);

        // les lumières chaudes vacillent doucement
        chaudes.forEach((l, i) => { l.intensity = l.userData.base * (1 + Math.sin(t * (1.1 + i * 0.37) + i) * 0.06); });

        renderer.render(scene, camera);
    }

    function boucle(maintenant) {
        if (!visible || document.hidden) { enCours = false; return; }
        const dt = Math.min(0.05, (maintenant - avant) / 1000);
        avant = maintenant;
        horloge += dt;
        if (mixer) mixer.update(dt);
        sx += (mx - sx) * 0.04;
        sy += (my - sy) * 0.04;
        if (!sourisFine) { mx = Math.sin(horloge * 0.25) * 0.5; my = 0; } // sans souris : léger va-et-vient
        dessiner(horloge);
        requestAnimationFrame(boucle);
    }

    let enCours = false;
    function relancer() {
        if (reduit || enCours || !visible || document.hidden || !figure.classList.contains('fenetre--3d')) return;
        enCours = true;
        avant = performance.now();
        requestAnimationFrame(boucle);
    }

    if (sourisFine) {
        addEventListener('pointermove', e => {
            mx = (e.clientX / innerWidth - 0.5) * 2;
            my = (e.clientY / innerHeight - 0.5) * 2;
        }, { passive: true });
    }

    // bouton soleil / lune de l'en-tête : on passe d'une version du diorama à l'autre
    addEventListener('theme:change', () => {
        appliquerAmbiance(themeActuel());
        if (figure.classList.contains('fenetre--3d') && !enCours) dessiner(horloge || 3);
    });

    new IntersectionObserver(([e]) => { visible = e.isIntersecting; relancer(); }).observe(figure);
    document.addEventListener('visibilitychange', relancer);
    addEventListener('resize', () => { redimensionner(); if (reduit) dessiner(3); });
})();
