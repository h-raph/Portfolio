const wrap = document.querySelector('[data-rideau]');

if (wrap) {
    const stage = wrap.querySelector('.stage');
    const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Générateur pseudo-aléatoire : le rideau est identique à chaque visite
    function hasard(seed) {
        let a = seed;
        return () => {
            a |= 0; a = a + 0x6D2B79F5 | 0;
            let t = Math.imul(a ^ a >>> 15, 1 | a);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
    }

    const FEUILLE = 'M0-20C14-11 18 0 0 20-18 0-14-11 0-20z';

    // Dessine un tas de feuilles. fond = couleur de remplissage derrière (ou rien)
    function pile(el, { seed, ancre, nb, taille, couleurs, fond }) {
        const rnd = hasard(seed);
        let s = `<svg viewBox="0 0 100 160" preserveAspectRatio="${ancre} slice" aria-hidden="true">`;
        if (fond) s += `<rect x="-5" y="-30" width="110" height="220" fill="${fond}"/>`;
        for (let i = 0; i < nb; i++) {
            const x = rnd() * 116 - 8, y = rnd() * 180 - 10, r = Math.round(rnd() * 360);
            const k = taille[0] + rnd() * (taille[1] - taille[0]);
            const c = couleurs[Math.floor(rnd() * couleurs.length)];
            s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r}) scale(${(k / 20).toFixed(2)})"><path d="${FEUILLE}" fill="${c}"/><path d="M0-15V20" stroke="rgba(60,15,5,.3)" stroke-width="1.4" fill="none"/></g>`;
        }
        el.innerHTML = s + '</svg>';
    }

    // Chaque moitié = 2 couches : un fond dense et sombre, et des grosses feuilles claires devant,
    // qui s'écartent plus vite (effet de profondeur, voir _rideau.scss)
    const SOMBRES = ['#9a4a2b', '#7a3324', '#b5402a', '#c9503c', '#d9742b', '#6b2a18'];
    const CLAIRES = ['#f0b95a', '#e6a23c', '#d9742b', '#c9503c', '#e0805f'];
    [['l', 'xMaxYMid', 7], ['r', 'xMinYMid', 21]].forEach(([cote, ancre, seed]) => {
        const moitie = wrap.querySelector('.half.' + cote);
        moitie.innerHTML = '<div class="couche couche--fond"></div><div class="couche couche--avant"></div>';
        pile(moitie.querySelector('.couche--fond'), { seed, ancre, nb: 140, taille: [8, 20], couleurs: SOMBRES, fond: '#5a2414' });
        pile(moitie.querySelector('.couche--avant'), { seed: seed * 3, ancre, nb: 42, taille: [16, 28], couleurs: CLAIRES });
    });

    // Feuilles qui s'envolent de la fente quand on ouvre : leur trajet dépend du scroll (--p),
    // donc elles reviennent en place si on remonte. Chacune part à son propre moment (--s).
    const envol = wrap.querySelector('.rideau__envol');
    if (envol) {
        const rnd = hasard(42);
        let s = '';
        for (let i = 0; i < 28; i++) {
            const gauche = i % 2 === 0;
            const x = 50 + (gauche ? -1 : 1) * rnd() * 9;                       // près de la fente
            const y = rnd() * 100;
            const dx = (gauche ? -1 : 1) * (25 + rnd() * 35);                    // part vers son côté
            const dy = -25 + rnd() * 55;
            const r = Math.round((rnd() - .5) * 1080);
            const debut = (rnd() * .55).toFixed(2);
            const t = Math.round(16 + rnd() * 22);
            const c = CLAIRES.concat(SOMBRES)[Math.floor(rnd() * 11)];
            s += `<svg style="--x:${x.toFixed(1)}%;--y:${y.toFixed(1)}%;--dx:${dx.toFixed(1)}vw;--dy:${dy.toFixed(1)}vh;--r:${r}deg;--s:${debut};--t:${t}px;color:${c}"><use href="#leaf"/></svg>`;
        }
        envol.innerHTML = s;
    }

    // Progression du scroll : 0 = rideau fermé, 1 = ouvert
    // Le rideau est entièrement ouvert à 70 % de la course : le terminal reste ensuite
    // un moment immobile à l'écran avant que la page continue de défiler.
    const OUVERTURE = 0.7;
    let attente = false, ouvert = false;

    // Prévient le terminal (terminal.js) la première fois que le rideau est ouvert
    function signalerOuverture() {
        if (ouvert) return;
        ouvert = true;
        wrap.dataset.ouvert = 'true'; // au cas où terminal.js se charge après l'ouverture
        wrap.dispatchEvent(new CustomEvent('rideau:ouvert', { bubbles: true }));
    }

    function maj() {
        attente = false;
        const r = wrap.getBoundingClientRect();
        const course = (r.height - stage.offsetHeight) * OUVERTURE;
        const p = Math.min(1, Math.max(0, -r.top / course));
        stage.style.setProperty('--p', p.toFixed(3));
        if (p >= 0.98) signalerOuverture();
    }
    function demande() { if (!attente) { attente = true; requestAnimationFrame(maj); } }

    if (reduit) {
        stage.style.setProperty('--p', 1);
        signalerOuverture();
    } else {
        addEventListener('scroll', demande, { passive: true });
        addEventListener('resize', demande);
        maj();
    }
}
