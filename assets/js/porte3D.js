/* ================ TRANSITION 3D : la porte qui s'ouvre sur le terminal ================
 * Remplace le rideau de feuilles (rideauFeuille.js) par une petite scène three.js :
 * un mur, une porte en bois à deux battants, une lanterne et des feuilles mortes.
 * En descendant, les battants s'ouvrent et la caméra passe la porte : derrière, le terminal.
 *
 * - L'avancement vient de rideauFeuille.js, qui écrit --p (0 = fermé, 1 = ouvert) sur .stage
 *   et prévient terminal.js. On ne fait que le lire : le rideau de feuilles reste le plan B.
 * - Le canvas est transparent là où il n'y a rien : le terminal (en HTML) se voit par la porte.
 * - Si three.js ne se charge pas, si WebGL manque ou si on réduit les animations,
 *   ce fichier ne fait rien et l'ancien rideau s'affiche comme avant.
 * - Pour revenir au rideau de feuilles : retirer <script src="porte3D.js"> de index.html.
 */
(() => {
    const wrap = document.querySelector('[data-rideau]');
    const stage = wrap && wrap.querySelector('.stage');
    if (!stage || !window.THREE) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'porte3d';
    canvas.setAttribute('aria-hidden', 'true');

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch (e) {
        return; // pas de WebGL : on garde le rideau de feuilles
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x000000, 0); // fond transparent

    stage.appendChild(canvas);
    wrap.classList.add('rideau--3d'); // cache les moitiés de feuilles (voir _scene3d.scss)
    const consigne = wrap.querySelector('.panneau span');
    if (consigne) consigne.textContent = 'défile pour ouvrir la porte';

    // ---------- outils ----------
    // Générateur pseudo-aléatoire : la scène est identique à chaque visite
    function hasard(seed) {
        let a = seed;
        return () => {
            a |= 0; a = a + 0x6D2B79F5 | 0;
            let t = Math.imul(a ^ a >>> 15, 1 | a);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
    }
    const rnd = hasard(12);
    const clamp01 = v => Math.min(1, Math.max(0, v));
    const doux = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

    // Matériau « dessin animé » : 2 ou 3 tons, comme les aplats de l'accueil
    const matiere = c => new THREE.MeshToonMaterial({ color: c });
    const brillant = c => new THREE.MeshBasicMaterial({ color: c }); // ne réagit pas à la lumière

    // Texture dessinée dans un canvas 2D
    function texture(l, h, dessin) {
        const c = document.createElement('canvas');
        c.width = l; c.height = h;
        dessin(c.getContext('2d'), l, h);
        const t = new THREE.CanvasTexture(c);
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        return t;
    }

    // Une feuille (même forme que le symbole #leaf du HTML)
    const formeFeuille = new THREE.Shape();
    formeFeuille.moveTo(0, -0.5);
    formeFeuille.bezierCurveTo(0.35, -0.28, 0.45, 0, 0, 0.5);
    formeFeuille.bezierCurveTo(-0.45, 0, -0.35, -0.28, 0, -0.5);
    const geoFeuille = new THREE.ShapeGeometry(formeFeuille, 6);
    const COULEURS = [0xd9742b, 0xe6a23c, 0xb5402a, 0xc9503c, 0x9a5a2b, 0xf0b95a];
    const matsFeuille = COULEURS.map(c => new THREE.MeshToonMaterial({ color: c, side: THREE.DoubleSide }));

    // ---------- la scène ----------
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 60);

    // couleurs qui changent avec le thème de l'accueil (theme.js) : nuit bleue ou après-midi d'automne
    const AMBIANCES = {
        nuit: { ciel: 0xc4d0ff, sol: 0x1a2040, force: 0.7, mur: '#4a5677', taches: ['rgba(255,243,223,.025)', 'rgba(10,15,35,.05)'], briques: 'rgba(12,18,40,.35)' },
        clair: { ciel: 0xfff3df, sol: 0x7a3324, force: 0.75, mur: '#e6c6a6', taches: ['rgba(255,243,223,.08)', 'rgba(122,51,36,.04)'], briques: 'rgba(181,87,58,.32)' }
    };
    const ambiance = () => AMBIANCES[window.themeAccueil ? window.themeAccueil() : 'nuit'] || AMBIANCES.nuit;
    const ciel = new THREE.HemisphereLight(ambiance().ciel, ambiance().sol, ambiance().force);
    scene.add(ciel);
    const soleil = new THREE.DirectionalLight(0xffe2b8, 0.55);
    soleil.position.set(-4, 7, 6);
    scene.add(soleil);

    // Mesures de la porte (en mètres « three.js »)
    const DEMI = 1.25;       // demi-largeur de l'ouverture
    const DROIT = 2.4;       // hauteur de la partie droite, avant l'arc
    const EPAIS = 0.5;       // épaisseur du mur

    // Arc de la porte (sert pour le trou du mur et pour le cadre)
    function arche(forme, demi, droit) {
        forme.moveTo(-demi, 0);
        forme.lineTo(demi, 0);
        forme.lineTo(demi, droit);
        forme.absarc(0, droit, demi, 0, Math.PI, false);
        forme.lineTo(-demi, 0);
        return forme;
    }

    // Le mur : un enduit chaud, avec quelques briques qui apparaissent
    function peindreEnduit(g, l, h) {
        const a = ambiance();
        g.fillStyle = a.mur; g.fillRect(0, 0, l, h);
        const r = hasard(3);
        for (let i = 0; i < 90; i++) { // taches douces (redessinées de l'autre côté pour que la texture se raccorde)
            g.fillStyle = r() < .5 ? a.taches[0] : a.taches[1];
            const x = r() * l, y = r() * h, t = 8 + r() * 26;
            for (const [a, b] of [[0, 0], [-l, 0], [0, -h], [-l, -h]]) { g.beginPath(); g.arc(x + a, y + b, t, 0, 7); g.fill(); }
        }
        g.fillStyle = a.briques; // briques
        for (let i = 0; i < 9; i++) {
            const x = r() * l, y = r() * h;
            for (let k = 0; k < 3; k++) g.fillRect(x + (k % 2) * 14, y + k * 11, 26, 8);
        }
    }
    const enduit = texture(512, 256, peindreEnduit);
    enduit.repeat.set(1 / 8, 1 / 4);
    enduit.offset.set(0.5, 0.25);

    const formeMur = new THREE.Shape();
    formeMur.moveTo(-14, -1); formeMur.lineTo(14, -1); formeMur.lineTo(14, 11); formeMur.lineTo(-14, 11); formeMur.lineTo(-14, -1);
    formeMur.holes.push(arche(new THREE.Path(), DEMI, DROIT));
    const mur = new THREE.Mesh(
        new THREE.ExtrudeGeometry(formeMur, { depth: EPAIS, bevelEnabled: false, curveSegments: 28 }),
        new THREE.MeshToonMaterial({ color: 0xffffff, map: enduit })
    );
    mur.position.z = -EPAIS;
    scene.add(mur);

    // Plinthe en bas du mur
    const plinthe = new THREE.Mesh(new THREE.BoxGeometry(28, 0.3, 0.08), matiere(0x7a3324));
    plinthe.position.set(0, 0.15, 0.04);
    scene.add(plinthe);

    // Cadre en bois autour de la porte
    // (un « U » renversé : on monte par l'extérieur et on redescend par l'intérieur)
    const LARGE = DEMI + 0.22;
    const formeCadre = new THREE.Shape();
    formeCadre.moveTo(LARGE, 0);
    formeCadre.lineTo(LARGE, DROIT);
    formeCadre.absarc(0, DROIT, LARGE, 0, Math.PI, false);
    formeCadre.lineTo(-LARGE, 0);
    formeCadre.lineTo(-DEMI, 0);
    formeCadre.lineTo(-DEMI, DROIT);
    formeCadre.absarc(0, DROIT, DEMI, Math.PI, 0, true);
    formeCadre.lineTo(DEMI, 0);
    formeCadre.lineTo(LARGE, 0);
    const cadre = new THREE.Mesh(new THREE.ExtrudeGeometry(formeCadre, { depth: 0.14, bevelEnabled: false, curveSegments: 28 }), matiere(0x7a3324));
    cadre.position.z = -0.02;
    scene.add(cadre);

    // Le sol : un parquet sombre, devant la porte
    const parquet = texture(256, 256, (g, l, h) => {
        g.fillStyle = '#8a4a2a'; g.fillRect(0, 0, l, h);
        for (let i = 0; i < 8; i++) {
            g.fillStyle = i % 2 ? '#7d4226' : '#93512f';
            g.fillRect(i * 32, 0, 30, h);
            g.fillStyle = 'rgba(59,35,24,.6)'; g.fillRect(i * 32 + 30, 0, 2, h);
            g.fillRect(i * 32, (i * 97) % h, 30, 2);
        }
    });
    parquet.repeat.set(6, 4);
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(28, 14), new THREE.MeshToonMaterial({ color: 0xffffff, map: parquet }));
    sol.rotation.x = -Math.PI / 2;
    sol.position.z = 7;
    scene.add(sol);

    // ---------- les deux battants ----------
    // Chaque battant tourne autour de ses gonds (le bord extérieur de la porte)
    function battant(cote) { // cote = -1 (gauche) ou 1 (droite)
        const f = new THREE.Shape();
        f.moveTo(0, 0);
        f.lineTo(DEMI, 0);
        f.lineTo(DEMI, DROIT);
        // quart d'arc qui monte jusqu'au milieu de la porte
        f.absarc(0, DROIT, DEMI, 0, Math.PI / 2, false);
        f.lineTo(0, 0);
        const geo = new THREE.ExtrudeGeometry(f, { depth: 0.12, bevelEnabled: false, curveSegments: 16 });
        // on place les gonds à l'origine : le battant part vers le centre de la porte
        geo.translate(-DEMI, 0, -0.06);
        if (cote < 0) geo.scale(-1, 1, 1);
        const bois = new THREE.Mesh(geo, matiere(0xa65e31));

        const pivot = new THREE.Group();
        pivot.position.set(cote * DEMI, 0, -EPAIS / 2);
        pivot.add(bois);

        // planches (rainures), ferrures, poignée et petite fenêtre éclairée
        const sens = -cote; // vers le centre de la porte
        for (let i = 1; i < 4; i++) {
            const rainure = new THREE.Mesh(new THREE.BoxGeometry(0.03, DROIT + 0.6, 0.02), matiere(0x6b3420));
            rainure.position.set(sens * i * DEMI / 4, (DROIT + 0.6) / 2, 0.07);
            pivot.add(rainure);
        }
        [0.55, 1.9].forEach(y => {
            const ferrure = new THREE.Mesh(new THREE.BoxGeometry(DEMI * 0.8, 0.09, 0.03), matiere(0x3b2318));
            ferrure.position.set(sens * DEMI * 0.42, y, 0.08);
            pivot.add(ferrure);
        });
        const poignee = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), matiere(0xe6a23c));
        poignee.position.set(sens * (DEMI - 0.2), 1.15, 0.12);
        pivot.add(poignee);
        const hublot = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), brillant(0xfbe3a6));
        hublot.position.set(sens * DEMI * 0.5, DROIT + 0.35, 0.071);
        pivot.add(hublot);
        const tourHublot = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 6, 20), matiere(0x3b2318));
        tourHublot.position.copy(hublot.position);
        pivot.add(tourHublot);

        scene.add(pivot);
        return pivot;
    }
    const battantG = battant(-1);
    const battantD = battant(1);

    // Filet de lumière entre les battants (on le voit quand la porte s'entrouvre)
    const fente = new THREE.Mesh(
        new THREE.PlaneGeometry(0.1, DROIT + DEMI),
        new THREE.MeshBasicMaterial({ color: 0xfff3df, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    fente.position.set(0, (DROIT + DEMI) / 2, -0.1);
    scene.add(fente);

    // Tache de lumière sur le parquet, devant la porte
    const lueur = texture(128, 256, (g, l, h) => {
        const d = g.createLinearGradient(0, 0, 0, h);
        d.addColorStop(0, 'rgba(255,243,223,.85)');
        d.addColorStop(1, 'rgba(255,243,223,0)');
        g.fillStyle = d;
        g.beginPath(); g.moveTo(l * .3, 0); g.lineTo(l * .7, 0); g.lineTo(l, h); g.lineTo(0, h); g.fill();
    });
    lueur.wrapS = lueur.wrapT = THREE.ClampToEdgeWrapping;
    const flaque = new THREE.Mesh(
        new THREE.PlaneGeometry(DEMI * 3.2, 4.5),
        new THREE.MeshBasicMaterial({ map: lueur, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    flaque.rotation.x = -Math.PI / 2;
    flaque.position.set(0, 0.01, 2.25);
    scene.add(flaque);

    // ---------- décor : lanterne, plante, tas de feuilles ----------
    const lanterne = new THREE.Group();
    const potence = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.45), matiere(0x3b2318));
    potence.position.set(0, 0.3, 0.22);
    const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.42, 6), new THREE.MeshToonMaterial({ color: 0x3b2318, wireframe: true }));
    const flamme = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), brillant(0xf6d29a));
    const toit = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.2, 6), matiere(0x3b2318));
    toit.position.y = 0.31;
    [cage, flamme, toit].forEach(m => { m.position.z = 0.45; lanterne.add(m); });
    lanterne.add(potence);
    lanterne.position.set(-DEMI - 0.85, 2.6, 0);
    scene.add(lanterne);
    const lampe = new THREE.PointLight(0xf2b36b, 1.0, 4, 2);
    lampe.position.set(-DEMI - 0.85, 2.6, 0.7);
    scene.add(lampe);

    const plante = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.55, 8), matiere(0xc9503c));
    pot.position.y = 0.275;
    plante.add(pot);
    for (let i = 0; i < 7; i++) {
        const tige = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.9, 4), matiere(i % 2 ? 0x9aa63f : 0x7d8a32));
        tige.position.y = 0.85;
        tige.rotation.set((rnd() - .5) * .9, rnd() * 6, (rnd() - .5) * .9);
        plante.add(tige);
    }
    plante.position.set(DEMI + 0.95, 0, 0.45);
    scene.add(plante);

    // Feuilles par terre : elles s'envolent quand la porte s'ouvre (et reviennent si on remonte)
    const auSol = [];
    for (let i = 0; i < 46; i++) {
        const f = new THREE.Mesh(geoFeuille, matsFeuille[i % matsFeuille.length]);
        const x = (rnd() - .5) * 7, z = 0.25 + rnd() * 3.2;
        const t = 0.18 + rnd() * 0.22;
        f.scale.setScalar(t);
        const depart = { x, y: 0.02 + i * 0.0006, z, rx: -Math.PI / 2, rz: rnd() * 6.28 };
        // l'envol : vers son côté, vers le haut et vers la caméra
        const cote = x < 0 ? -1 : 1;
        const vol = { dx: cote * (1 + rnd() * 3), dy: 0.8 + rnd() * 2.2, dz: 1.5 + rnd() * 3, tour: (rnd() - .5) * 14, seuil: rnd() * 0.4 };
        auSol.push({ f, depart, vol });
        scene.add(f);
    }

    // Feuilles qui tombent doucement devant le mur, en boucle
    const tombent = [];
    for (let i = 0; i < 10; i++) {
        const f = new THREE.Mesh(geoFeuille, matsFeuille[(i + 2) % matsFeuille.length]);
        f.scale.setScalar(0.2 + rnd() * 0.15);
        tombent.push({ f, x: (rnd() - .5) * 9, z: 0.5 + rnd() * 3, v: 0.35 + rnd() * 0.3, phase: rnd() * 10, h: rnd() });
        scene.add(f);
    }

    // ---------- taille ----------
    function redimensionner() {
        const l = stage.clientWidth, h = stage.clientHeight;
        renderer.setSize(l, h, false);
        camera.aspect = l / h;
        // téléphone en hauteur : champ plus large pour garder toute la porte
        camera.fov = camera.aspect < 0.8 ? 58 : 45;
        camera.updateProjectionMatrix();
        besoin = true;
    }

    // ---------- animation ----------
    let pAffiche = -1, besoin = true, visible = false, horloge = 0, avant = performance.now();
    let sx = 0, sy = 0, mx = 0, my = 0; // regard qui suit un peu la souris

    function lireP() {
        return parseFloat(stage.style.getPropertyValue('--p')) || 0;
    }

    function dessiner(p, t) {
        // porte : s'ouvre pendant la première moitié de la course
        const ouverture = doux(0.02, 0.55, p);
        const angle = ouverture * 1.75; // ~100°
        battantG.rotation.y = angle;
        battantD.rotation.y = -angle;
        fente.material.opacity = Math.min(1, ouverture * 6) * (1 - ouverture);
        flaque.material.opacity = ouverture * 0.75;

        // caméra : recule un peu au début, puis avance et passe la porte
        const avance = doux(0.12, 1, p);
        const z = 8.6 - avance * 9.8;
        camera.position.set(sx * 0.35 * (1 - avance), 1.75 + sy * 0.2 * (1 - avance), z);
        camera.lookAt(sx * 0.6 * (1 - avance), 1.75 + (1 - avance) * 0.1, z - 6);

        // feuilles au sol : chacune part à son moment
        auSol.forEach(({ f, depart, vol }) => {
            const k = clamp01((p - vol.seuil) * 2.4);
            const tremble = Math.sin(t * 2 + depart.x * 3) * 0.05 * (1 - k);
            f.position.set(depart.x + vol.dx * k, depart.y + vol.dy * k * (1.2 - k * 0.4), depart.z + vol.dz * k);
            f.rotation.set(depart.rx + vol.tour * k * 0.5 + tremble, vol.tour * k * 0.3, depart.rz + vol.tour * k);
        });

        // feuilles qui tombent du haut de l'écran
        tombent.forEach(o => {
            const y = 6 - ((t * o.v + o.h * 6) % 6.2);
            o.f.position.set(o.x + Math.sin(t * 0.8 + o.phase) * 0.5, y, o.z);
            o.f.rotation.set(Math.sin(t + o.phase) * 0.8, t * 0.6 + o.phase, Math.cos(t * 0.7 + o.phase) * 0.6);
        });

        // la lanterne vacille
        const vacille = 0.85 + Math.sin(t * 7.3) * 0.06 + Math.sin(t * 13.1) * 0.04;
        lampe.intensity = vacille * 0.8;
        flamme.scale.setScalar(0.9 + vacille * 0.15);

        // le canvas s'efface quand on a passé la porte : il ne reste que le terminal
        canvas.style.opacity = (1 - doux(0.9, 0.99, p)).toFixed(3);
        canvas.style.pointerEvents = p > 0.9 ? 'none' : '';

        renderer.render(scene, camera);
    }

    function boucle(maintenant) {
        if (!visible) return;
        const dt = Math.min(0.05, (maintenant - avant) / 1000);
        avant = maintenant;
        horloge += dt;
        sx += (mx - sx) * 0.05;
        sy += (my - sy) * 0.05;
        const p = lireP();
        // une fois la porte passée, plus rien ne bouge : on arrête de dessiner
        if (p < 0.995 || pAffiche < 0.995 || besoin) {
            dessiner(p, horloge);
            pAffiche = p;
            besoin = false;
        }
        requestAnimationFrame(boucle);
    }

    // on ne dessine que si la scène est à l'écran (économise la batterie)
    new IntersectionObserver(([e]) => {
        const etait = visible;
        visible = e.isIntersecting;
        if (visible && !etait) { avant = performance.now(); besoin = true; requestAnimationFrame(boucle); }
    }).observe(stage);

    if (matchMedia('(pointer: fine)').matches) {
        addEventListener('pointermove', e => {
            mx = (e.clientX / innerWidth - 0.5) * 2;
            my = -(e.clientY / innerHeight - 0.5) * 2;
        }, { passive: true });
    }

    // changement de thème : on repeint le mur et on change la lumière
    addEventListener('theme:change', () => {
        const a = ambiance();
        ciel.color.setHex(a.ciel);
        ciel.groundColor.setHex(a.sol);
        ciel.intensity = a.force;
        peindreEnduit(enduit.image.getContext('2d'), enduit.image.width, enduit.image.height);
        enduit.needsUpdate = true;
        dessiner(lireP(), horloge);
    });

    addEventListener('resize', redimensionner);
    redimensionner();
    dessiner(lireP(), 0); // première image tout de suite (avant même d'arriver dessus)
})();
