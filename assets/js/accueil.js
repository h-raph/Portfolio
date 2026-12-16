/* ================ ACCUEIL : effets lo-fi automne ================
 * 1. le nom de l'intro est découpé en lettres (elles tombent comme des feuilles, voir _effets.scss)
 * 2. l'en-tête se cache quand on descend et revient quand on remonte
 * 3. les blocs [data-apparait] apparaissent quand ils entrent dans l'écran
 * 4. le vent : quand on scrolle vite, les feuilles qui tombent sont poussées
 * 5. un clic dans la page fait voler une poignée de feuilles
 * 6. la fenêtre de l'intro bouge avec la souris (parallaxe), le portrait s'incline
 * 7. les liens « Projets » descendent directement au terminal, rideau ouvert
 * Tout est coupé si le système demande de réduire les animations.
 */
(() => {
    const racine = document.documentElement;
    const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sourisFine = matchMedia('(pointer: fine)').matches;
    racine.classList.add('ac-anime'); // active les styles d'apparition (sans JS, tout reste visible)

    // ---------- 1. Le nom, lettre par lettre ----------
    const titre = document.querySelector('[data-lettres]');
    if (titre) {
        const texte = titre.textContent.trim();
        titre.setAttribute('aria-label', texte); // les lecteurs d'écran lisent le nom en entier
        titre.textContent = '';
        let i = 0;
        texte.split(' ').forEach((mot, m, mots) => {
            const motEl = document.createElement('span');
            motEl.className = 'hero__mot';
            motEl.setAttribute('aria-hidden', 'true');
            for (const lettre of mot) {
                const l = document.createElement('span');
                l.className = 'hero__lettre';
                l.textContent = lettre;
                l.style.setProperty('--i', i++);
                motEl.appendChild(l);
            }
            titre.appendChild(motEl);
            if (m < mots.length - 1) titre.appendChild(document.createTextNode(' '));
        });
        titre.style.setProperty('--nb', i);
    }

    // ---------- 2. En-tête ----------
    const entete = document.querySelector('[data-entete]');
    let yEntete = scrollY;
    function majEntete() {
        if (!entete) return;
        const y = scrollY;
        entete.classList.toggle('est-defile', y > 10);
        if (Math.abs(y - yEntete) > 6) {
            // on ne cache pas l'en-tête si on est en train de naviguer au clavier dedans
            const cacher = y > yEntete && y > 160 && !entete.contains(document.activeElement);
            entete.classList.toggle('est-cache', cacher);
            yEntete = y;
        }
    }
    addEventListener('scroll', majEntete, { passive: true });
    majEntete();

    // ---------- 3. Apparitions au scroll ----------
    const aApparaitre = document.querySelectorAll('[data-apparait]');
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(entrees => {
            entrees.forEach(e => {
                if (!e.isIntersecting) return;
                e.target.classList.add('est-visible');
                io.unobserve(e.target);
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
        aApparaitre.forEach(el => io.observe(el));
    } else {
        aApparaitre.forEach(el => el.classList.add('est-visible'));
    }

    // ---------- 7. « Projets » : on descend jusqu'au terminal, rideau grand ouvert ----------
    document.querySelectorAll('a[href="#projets"]').forEach(lien => {
        lien.addEventListener('click', e => {
            const rideau = document.querySelector('[data-rideau]');
            if (!rideau) return;
            e.preventDefault();
            const y = rideau.offsetTop + (rideau.offsetHeight - innerHeight) * 0.74;
            scrollTo({ top: y, behavior: reduit ? 'auto' : 'smooth' });
        });
    });

    if (reduit) return; // la suite n'est que de l'animation

    // ---------- 4. Le vent pousse les feuilles quand on scrolle ----------
    // (appliqué aux feuilles qui tombent et aux grosses feuilles du rideau, qui frémissent)
    const souffles = [document.querySelector('.leaves'), document.querySelector('.rideau')].filter(Boolean);
    if (souffles.length) {
        let vent = 0, yPrec = scrollY;
        (function souffle() {
            const vitesse = scrollY - yPrec;
            yPrec = scrollY;
            const cible = Math.max(-1, Math.min(1, vitesse / 45));
            const avant = vent;
            vent += (cible - vent) * 0.06; // le vent monte et retombe en douceur
            if (Math.abs(vent - avant) > 0.0005) souffles.forEach(el => el.style.setProperty('--vent', vent.toFixed(3)));
            requestAnimationFrame(souffle);
        })();
    }

    // ---------- 5. Un clic fait voler des feuilles ----------
    const COULEURS = ['#d9742b', '#e6a23c', '#b5402a', '#c9503c', '#9a5a2b'];
    const NS = 'http://www.w3.org/2000/svg';
    let enVol = 0;

    function feuilleVole(x, y) {
        if (enVol > 40) return; // pas trop de feuilles en même temps
        const svg = document.createElementNS(NS, 'svg');
        const use = document.createElementNS(NS, 'use');
        use.setAttribute('href', '#leaf');
        svg.appendChild(use);
        svg.setAttribute('class', 'feuille-vole');
        svg.setAttribute('aria-hidden', 'true');
        const taille = 12 + Math.random() * 14;
        Object.assign(svg.style, {
            left: x + 'px', top: y + 'px', width: taille + 'px', height: taille + 'px',
            color: COULEURS[Math.random() * COULEURS.length | 0]
        });
        document.body.appendChild(svg);
        enVol++;

        const angle = Math.random() * Math.PI * 2, force = 40 + Math.random() * 70;
        const dx = Math.cos(angle) * force, dy = Math.sin(angle) * force - 40;
        const tour = (Math.random() - 0.5) * 720;
        const anim = svg.animate([
            { transform: 'translate(-50%, -50%) scale(.2) rotate(0deg)', opacity: 1 },
            { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${tour / 2}deg)`, opacity: 1, offset: .35 },
            { transform: `translate(calc(-50% + ${dx * 1.5}px), calc(-50% + ${dy + 150}px)) scale(.9) rotate(${tour}deg)`, opacity: 0 }
        ], { duration: 1300 + Math.random() * 700, easing: 'cubic-bezier(.2, .7, .4, 1)' });
        anim.onfinish = () => { svg.remove(); enVol--; };
    }

    document.addEventListener('click', e => {
        // pas sur les liens, boutons, champs, ni dans le terminal
        if (e.target.closest('a, button, input, textarea, select, label, #reveal, .loading-ecran')) return;
        for (let k = 0; k < 7; k++) feuilleVole(e.clientX, e.clientY);
    });

    if (!sourisFine) return; // parallaxe et inclinaison : seulement avec une souris

    // ---------- 6a. La fenêtre suit la souris ----------
    const scene = document.querySelector('[data-parallaxe]');
    if (scene) {
        let attente = false, mx = 0, my = 0;
        addEventListener('pointermove', e => {
            mx = (e.clientX / innerWidth - 0.5) * 2;
            my = (e.clientY / innerHeight - 0.5) * 2;
            if (attente) return;
            attente = true;
            requestAnimationFrame(() => {
                attente = false;
                scene.style.setProperty('--mx', mx.toFixed(3));
                scene.style.setProperty('--my', my.toFixed(3));
            });
        }, { passive: true });
    }

    // ---------- 6b. Le portrait s'incline sous la souris ----------
    document.querySelectorAll('[data-incline]').forEach(carte => {
        carte.addEventListener('pointermove', e => {
            const r = carte.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
            carte.style.setProperty('--ry', ((px - 0.5) * 14).toFixed(2) + 'deg');
            carte.style.setProperty('--rx', ((0.5 - py) * 10).toFixed(2) + 'deg');
            carte.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
            carte.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
        });
        carte.addEventListener('pointerleave', () => {
            carte.style.setProperty('--rx', '0deg');
            carte.style.setProperty('--ry', '0deg');
        });
    });
})();
