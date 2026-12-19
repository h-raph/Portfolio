(() => {
    // Racine du site, calculée depuis ce fichier : les liens marchent depuis l'accueil comme depuis /pages
    const RACINE = new URL('../../', document.currentScript.src);
    const chemin = p => new URL(p, RACINE).href;

    // n = nom, git / site = liens, lines = texte du terminal
    // img, desc, tags = utilisés par les fiches de la page Web/Data (webDev.js)
    // img : capture pleine page (assets/images/pleine-page, 960 px de large) qui défile au survol (defilement.js)
    const B1 = [
        {
            n: 'Site mariage',
            img: chemin('assets/images/pleine-page/Mariage.webp'),
            desc: 'Styliser une page avec CSS.',
            tags: ['HTML', 'CSS'],
            git: 'https://github.com/h-raph/Site-mariage',
            site: 'https://site-mariage-six.vercel.app/',
            lines: [
                ['> ACCESS ARCHIVE: SITE MARIAGE', 'hl'],
                '> Chargement du module...',
                '  Type ........ Exercice',
                '  Objectif .......... Styliser une page avec CSS',
                '  Notion ................ HTML, CSS',
                ['> STATUT : opérationnel ✔', 'hl']]
        },
        {
            n: 'Star Wars, la première trilogie',
            img: chemin('assets/images/pleine-page/Star-wars.webp'),
            desc: 'Styliser une page avec CSS.',
            tags: ['HTML', 'CSS'],
            git: 'https://github.com/h-raph/star-wars-trilogie',
            site: 'https://star-wars-trilogie.vercel.app/',
            lines: [
                ['> ACCESS ARCHIVE: STAR WARS', 'hl'],
                '> Chargement du module...',
                '  Type ........ Exercice',
                '  Objectif .......... Styliser une page avec CSS',
                '  Notion ................ HTML, CSS',
                ['> STATUT : opérationnel ✔', 'hl']]
        },
        {
            n: 'Collectif Rainbow Photo',
            img: chemin('assets/images/pleine-page/Rainbow.webp'),
            desc: 'Styliser une page avec CSS.',
            tags: ['HTML', 'CSS'],
            git: 'https://github.com/h-raph/Collectif-Rainbow-Photo',
            site: 'https://collectif-rainbow-photo.vercel.app/',
            lines: [
                ['> ACCESS ARCHIVE: RAINBOW PHOTO', 'hl'],
                '> Chargement du module...',
                '  Type ........ Exercice',
                '  Objectif .......... Styliser une page avec CSS',
                '  Notion ................ HTML, CSS',
                ['> STATUT : opérationnel ✔', 'hl']]
        }
    ];

    const B2 = [
        {
            n: 'Resonance',
            img: chemin('assets/images/pleine-page/Resonance.webp'),
            desc: 'Créer des pages avec les méthodes SMACSS et BEM.',
            tags: ['SCSS', 'NPM', 'SMACSS', 'BEM'],
            git: 'https://github.com/h-raph/Resonance',
            site: 'https://gitflow-sigma.vercel.app/',
            lines: [
                ['> ACCESS ARCHIVE: RESONANCE', 'hl'],
                '> Chargement du module...',
                '  Type ........ Exercice',
                '  Objectif .......... Créer des pages avec la méthode SMACS et BEM',
                '  Notion ................ SCSS, NPX/NPM',
                ['> STATUT : opérationnel ✔', 'hl']]
        },
        {
            n: 'Mediatheque',
            img: chemin('assets/images/pleine-page/Mediatheque.webp'),
            desc: 'Créer une page en Sass en suivant la méthode BEM.',
            tags: ['SCSS', 'NPM', 'BEM'],
            git: 'https://github.com/h-raph/Mediatheque',
            site: 'https://mediatheque-tau.vercel.app/',
            lines: [
                ['> ACCESS ARCHIVE: MEDIATHEQUE', 'hl'],
                '> Chargement du module...',
                '  Type ........ Exercice',
                '  Objectif .......... Créer une page en SASS et utiliser la méthode BEM',
                '  Notion ................ SCSS, NPX/NPM',
                ['> STATUT : opérationnel ✔', 'hl']]
        }
    ];

    const Perso = [
        {
            n: 'Mangathèque',
            img: chemin('assets/images/pleine-page/Mangatheque.webp'),
            desc: 'Bibliothèque de mangas : les couvertures sont récupérées via l’API AniList.',
            tags: ['HTML', 'CSS', 'JS', 'API'],
            git: 'https://github.com/h-raph/Librairy-mangatheque',
            site: 'https://mangatheque.alwaysdata.net/index.php',
            lines: [
                ['> ACCESS ARCHIVE: MANGATHEQUE', 'hl'],
                '> Connexion à l’API publique...',
                '  Source API .............. AniList',
                '  Couvertures ......... récupération automatique',
                '  Front ............... HTML / CSS / JS',
                ['> STATUT : en cours de développement', 'hl']]
        },
        {
            n: 'Mini-jeu hacking',
            desc: 'Shoot’em up isométrique inspiré des phases de piratage de NieR:Automata.',
            tags: ['JS', 'three.js'],
            site: chemin('pages/miniGame.html'),
            lines: [
                ['> ACCESS ARCHIVE: HACKING_GAME', 'hl'],
                '> Initialisation du moteur...',
                '  Genre ............... shoot’em up',
                '  Vue ................. isométrique',
                '  Inspiration ......... piratage de NieR:Automata',
                '  Rendu ............... three.js (envisagé)',
                ['> STATUT : concept', 'hl']]
        },
    ];

    const annees = [
        { code: 'b1', titre: '1ère année', projets: B1 },
        { code: 'b2', titre: '2ème année', projets: B2 },
        { code: 'perso', titre: 'Projet personnel', projets: Perso }
    ];

    const P = annees.flatMap(a => a.projets);

    // Page sans terminal (l'accueil, où il y a maintenant le bureau) : on partage seulement les projets
    if (!document.getElementById('term')) {
        window.Archives = { annees, projets: P, ouvrir: () => { } };
        return;
    }

    const term = document.getElementById('term'), menu = document.getElementById('menu'), lk = document.getElementById('links');
    let run = 0, cur = -1, speed = 22, skip = false, out, busy = false;
    const sleep = ms => new Promise(r => setTimeout(r, skip ? 0 : ms));
    let k = 0;
    annees.forEach(a => {
        const h = document.createElement('h2');
        h.textContent = a.titre;
        menu.appendChild(h);
        a.projets.forEach(p => {
            const idx = k++;
            const b = document.createElement('button');
            b.textContent = p.n;
            b.onclick = () => play(idx);
            menu.appendChild(b);
        });
    });
    async function play(i) {
        cur = i; const id = ++run; skip = false; busy = true;
        [...menu.querySelectorAll('button')].forEach((b, k) => b.classList.toggle('on', k === i));
        term.innerHTML = ''; lk.innerHTML = ''; term.classList.remove('shake'); void term.offsetWidth; term.classList.add('shake');
        const c = document.createElement('span'); c.className = 'cur';
        out = document.createElement('span'); term.append(out, c);
        const boot = ['[ BOOT ] YoRHa interface v2.0', '[ BOOT ] noyau chargé', '[ OK ] mémoire vérifiée .......... 100%', '[ OK ] liaison sécurisée établie', '[ WARN ] intrusion détectée, contournement...', '[ OK ] accès accordé', ''];
        const all = [...boot.map(t => [t, 'dim']), ...P[i].lines];
        for (const l of all) {
            if (id !== run) return;
            const [t, cls] = Array.isArray(l) ? l : [l, ''];
            const s = document.createElement('span'); if (cls) s.className = cls; out.appendChild(s);
            for (const ch of t) { if (id !== run) return; s.textContent += ch; if (!skip) await sleep(speed) }
            out.appendChild(document.createTextNode('\n'));
            await sleep(160);
        }
        if (id === run) { busy = false; showLinks(i); }
    }
    // Accès aux données et au terminal pour les autres scripts (fiches de la page Web/Data)
    window.Archives = { annees, projets: P, ouvrir: i => play(i) };

    function showLinks(i) {
        const p = P[i]; lk.innerHTML = ''; if (!p.git && !p.site) return;
        const mk = (t, h) => { const a = document.createElement('a'); a.textContent = t; a.href = h; a.target = '_blank'; a.rel = 'noopener'; lk.appendChild(a) };
        if (p.git) mk('> Ouvrir le code', p.git);
        if (p.site) mk('> Voir le site', p.site);
    }
    document.getElementById('replay').onclick = () => play(cur);
    document.getElementById('skip').onclick = () => { skip = true };
    document.getElementById('speed').onclick = function () { speed = speed > 10 ? 6 : 22; this.textContent = 'Vitesse ×' + (speed > 10 ? 1 : 3) };
    document.getElementById('speed').style.cursor = 'pointer';
    setInterval(() => { document.getElementById('clock').textContent = new Date().toTimeString().slice(0, 8) }, 1000);
    (() => {
        const cv = document.getElementById('grid'), x = cv.getContext('2d'); let W, H; const S = 44; let cells = [];
        function rs() { W = cv.width = innerWidth; H = cv.height = innerHeight } rs(); addEventListener('resize', rs);
        const hex = () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0').toUpperCase();
        setInterval(() => { if (cells.length < 14) cells.push({ c: Math.floor(Math.random() * W / S), r: Math.floor(Math.random() * H / S), t: 0, h: hex() }) }, 350);
        (function f() {
            x.clearRect(0, 0, W, H); x.strokeStyle = 'rgba(69,65,56,.1)'; x.lineWidth = 1; x.beginPath();
            for (let i = 0; i <= W; i += S) { x.moveTo(i + .5, 0); x.lineTo(i + .5, H) } for (let j = 0; j <= H; j += S) { x.moveTo(0, j + .5); x.lineTo(W, j + .5) } x.stroke();
            x.font = '10px ui-monospace,Menlo,monospace';
            cells = cells.filter(k => k.t < 120);
            cells.forEach(k => { k.t++; const a = Math.sin(k.t / 120 * Math.PI) * .22; x.fillStyle = 'rgba(69,65,56,' + a + ')'; x.fillRect(k.c * S + 1, k.r * S + 1, S - 1, S - 1); x.fillStyle = 'rgba(69,65,56,' + Math.min(1, a * 3) + ')'; x.fillText(k.h, k.c * S + 6, k.r * S + S - 8) });
            const y = (Date.now() / 12) % (H + 80) - 40; x.fillStyle = 'rgba(69,65,56,.07)'; x.fillRect(0, y, W, 2);
            requestAnimationFrame(f)
        })()
    })();

    function initTerm() {
        term.innerHTML = '';
        const c = document.createElement('span');
        c.className = 'cur';
        out = document.createElement('span');
        term.append(out, c);
    }

    const cmd = document.getElementById('cmd');
    let q = Promise.resolve();

    async function print(lines, cls = '') {
        for (const t of [].concat(lines)) {
            const s = document.createElement('span');
            if (cls) s.className = cls;
            out.appendChild(s);
            for (const ch of t) { s.textContent += ch; await sleep(8) }
            out.appendChild(document.createTextNode('\n'));
        }
        term.scrollTop = term.scrollHeight;
    }

    const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

    async function exec(v) {
        const [c, ...args] = norm(v).split(' ');
        const arg = args.join(' ');
        await print('> ' + v, 'dim');
        switch (c) {
            case 'help':
                await print([
                    'Commandes :',
                    '  help ........ liste des commandes',
                    '  ls .......... liste des projets',
                    '  open <nom> .. ouvre un projet',
                    '  git ......... ouvre le code du projet affiché',
                    '  site ........ ouvre le site du projet affiché',
                    '  whoami ...... qui es-tu ?',
                    '  date ........ date et heure',
                    '  skip ........ termine l’animation en cours',
                    '  clear ....... efface l’écran'
                ]);
                break;
            case 'ls':
                await print(annees.flatMap(a => [a.titre + ' :', ...a.projets.map(p => '  - ' + p.n)]));
                break;
            case 'open': {
                const idx = arg ? P.findIndex(p => norm(p.n).includes(arg)) : -1;
                if (idx < 0) await print('projet introuvable : ' + (arg || '(aucun nom)'));
                else play(idx);
                break;
            }

            case 'git':
            case 'site': {
                const u = cur >= 0 ? P[cur][c] : null;
                if (u) { window.open(u, '_blank', 'noopener'); await print('ouverture...') }
                else await print(cur < 0 ? 'aucun projet ouvert (tape ls puis open <nom>)' : 'aucun lien pour ce projet');
                break;
            }

            case 'whoami': await print('visiteur@archive'); break;

            case 'date': await print(new Date().toLocaleString('fr-FR')); break;

            case 'skip': await print('rien à passer'); break;

            case 'hack':
                term.classList.remove('shake'); void term.offsetWidth; term.classList.add('shake');
                await print('ACCÈS REFUSÉ');
                break;
            case 'clear': out.textContent = ''; break;

            default: await print('commande inconnue : ' + c + ' (tape help)');
        }
    }

    document.getElementById('prompt').onsubmit = e => {
        e.preventDefault();
        const v = cmd.value.trim();
        cmd.value = '';
        if (!v) return;
        if (norm(v) === 'skip' && busy) { skip = true; return }  // termine l’animation sans l’interrompre
        run++; busy = false;                                      // toute autre commande coupe l’animation
        q = q.then(() => exec(v));
    };
    term.onclick = () => cmd.focus();

    document.getElementById('replay').onclick = () => { if (cur >= 0) play(cur) };

    initTerm();

    // Message d'accueil : tout de suite sur la page Web, à l'ouverture du rideau sur l'accueil
    function accueil() {
        q = q.then(() => print([
            '[ OK ] connexion à l’archive établie',
            'Choisis un projet dans le menu, ou tape help.'
        ], 'dim'));
    }
    const rideau = document.querySelector('[data-rideau]');
    if (!rideau || rideau.dataset.ouvert) accueil();
    else rideau.addEventListener('rideau:ouvert', () => {
        // passage de l'automne à l'univers NieR : un flash de glitch quand le rideau s'ouvre
        if (window.NierGlitch) {
            NierGlitch.flash();
            NierGlitch.block(document.querySelector('.reveal .wrap'));
        }
        accueil();
    }, { once: true });
})();