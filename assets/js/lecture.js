/* ================ BARRE DE LECTURE (accueil) ================
 * Une fine barre en bas de l'écran montre où on en est dans la page,
 * et le kitsune galope dessus pendant qu'on défile (comme sur l'écran de chargement).
 * Il se retourne quand on remonte, et s'assoit dès qu'on arrête de défiler.
 * Styles : .lecture dans modules/_lecture.scss. Pose « court » : kitsune.js.
 */
(() => {
    const zone = document.querySelector('.lecture');
    if (!zone) return;
    const kitsune = zone.querySelector('.lecture__kitsune');

    let attente = false, avant = scrollY, minuteur = 0;

    function mettreAJour() {
        attente = false;
        const max = document.documentElement.scrollHeight - innerHeight;
        const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
        zone.style.setProperty('--lecture', p.toFixed(4));

        if (!kitsune) return;
        const delta = scrollY - avant;
        avant = scrollY;
        if (Math.abs(delta) < 1) return;
        // il court dans le sens du défilement
        zone.classList.toggle('lecture--remonte', delta < 0);
        kitsune.classList.add('kitsune--court');
        kitsune.classList.remove('kitsune--assis');
        clearTimeout(minuteur);
        minuteur = setTimeout(() => {
            kitsune.classList.remove('kitsune--court');
            kitsune.classList.add('kitsune--assis');
        }, 450);
    }

    addEventListener('scroll', () => {
        if (attente) return;
        attente = true;
        requestAnimationFrame(mettreAJour);
    }, { passive: true });
    addEventListener('resize', mettreAJour);

    // au départ (et une fois le kitsune dessiné par kitsune.js) : assis au début de la barre
    setTimeout(() => {
        mettreAJour();
        if (kitsune) { kitsune.classList.remove('kitsune--court'); kitsune.classList.add('kitsune--assis'); }
    }, 0);
})();
