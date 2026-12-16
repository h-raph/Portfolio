/* ================ ACCUEIL : le sommaire en playlist, derrière la porte ================
 * Les sections du site sont les morceaux d'un album lo-fi. Le petit lecteur n'a pas de son :
 * il fait tourner le vinyle, bouger l'égaliseur du morceau en cours et avancer la barre.
 * - Survoler un morceau (ou < >) le met « en lecture » dans le lecteur ; cliquer dessus ouvre la page.
 * - La lecture démarre toute seule quand la porte est ouverte (événement rideau:ouvert de rideauFeuille.js).
 * - « Réduire les animations » : rien ne démarre seul, le vinyle ne tourne pas.
 */
(() => {
    const album = document.querySelector('.album');
    const lecteur = album && album.querySelector('[data-lecteur]');
    if (!lecteur) return;
    const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const pistes = [...album.querySelectorAll('.piste')];
    const enCours = lecteur.querySelector('[data-en-cours]');
    const barre = lecteur.querySelector('[data-progression]');
    const play = lecteur.querySelector('[data-play]');
    const SECONDES_PAR_MORCEAU = 12; // le morceau « dure » 12 s à l'écran, quelle que soit sa durée affichée

    // nombre d'archives, lu dans terminal.js
    const sousWeb = album.querySelector('[data-archives]');
    if (sousWeb && window.Archives) sousWeb.textContent = `le terminal et les ${window.Archives.projets.length} archives`;

    let courant = 0, progression = 0, enLecture = false, precedent = 0, visible = true;

    function afficher() {
        pistes.forEach((p, i) => {
            p.classList.toggle('est-courante', i === courant);
            if (i === courant) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current');
        });
        const p = pistes[courant];
        enCours.textContent = p.querySelector('.piste__num').textContent + ' · ' + p.querySelector('.piste__titre').firstChild.textContent.trim();
        barre.style.transform = `scaleX(${progression.toFixed(3)})`;
    }

    function choisir(i) {
        courant = (i + pistes.length) % pistes.length;
        progression = 0;
        afficher();
    }

    function lire(oui) {
        enLecture = oui;
        album.classList.toggle('est-en-lecture', oui);
        play.setAttribute('aria-pressed', String(oui));
        play.setAttribute('aria-label', oui ? 'Pause' : 'Lecture');
        if (oui) { precedent = performance.now(); requestAnimationFrame(boucle); }
    }

    function boucle(maintenant) {
        if (!enLecture || !visible) return;
        progression += Math.min(0.1, (maintenant - precedent) / 1000) / SECONDES_PAR_MORCEAU;
        precedent = maintenant;
        if (progression >= 1) choisir(courant + 1); // morceau suivant
        afficher();
        requestAnimationFrame(boucle);
    }

    play.addEventListener('click', () => lire(!enLecture));
    lecteur.querySelector('[data-prec]').addEventListener('click', () => choisir(courant - 1));
    lecteur.querySelector('[data-suiv]').addEventListener('click', () => choisir(courant + 1));
    pistes.forEach((p, i) => {
        p.addEventListener('pointerenter', () => { if (i !== courant) choisir(i); });
        p.addEventListener('focus', () => { if (i !== courant) choisir(i); });
    });

    // on met en pause quand la scène n'est plus à l'écran
    new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && enLecture) { precedent = performance.now(); requestAnimationFrame(boucle); }
    }).observe(album);

    // la musique démarre quand la porte (ou le rideau) est ouverte
    const rideau = document.querySelector('[data-rideau]');
    const demarrer = () => { if (!reduit && !enLecture) lire(true); };
    if (rideau && rideau.dataset.ouvert) demarrer();
    else if (rideau) rideau.addEventListener('rideau:ouvert', demarrer, { once: true });

    afficher();
})();
