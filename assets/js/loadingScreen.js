/* ================ ÉCRAN DE CHARGEMENT ================
 * La barre suit le vrai chargement de la page :
 *   page lue (DOM) -> 35 %, polices prêtes -> 70 %, tout chargé (load) -> 100 %
 * Entre deux étapes, la barre avance doucement vers la cible pour rester fluide.
 * Un renard court sur la barre (classe .is-attend quand le chargement marque une pause),
 * puis se couche au bout (classe .is-arrive) avant que l'écran disparaisse.
 * Le script est chargé dans le <head> : il attend que le DOM existe avant de chercher le loader.
 */
(() => {
    const debut = performance.now();
    const dureeMin = 1400; // en millisecondes : le loader reste au moins ce temps-là
    const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

    let cible = 10;   // où la barre doit aller
    let valeur = 0;   // où la barre en est
    let fini = false;

    const avancer = n => { cible = Math.max(cible, n); };

    document.addEventListener('DOMContentLoaded', () => {
        const loader = document.querySelector('.loading-ecran');
        if (!loader) { document.documentElement.classList.remove('is-loading'); return; }

        const boite = loader.querySelector('.loader'); // porte --progression (barre + renard)
        const pourcent = loader.querySelector('.loader__pourcent');

        avancer(35);
        if (document.fonts) document.fonts.ready.then(() => avancer(70));

        window.addEventListener('load', () => {
            const reste = Math.max(0, dureeMin - (performance.now() - debut));
            setTimeout(() => avancer(100), reduit ? 0 : reste);
        });

        function afficher() {
            boite.style.setProperty('--progression', (valeur / 100).toFixed(3));
            pourcent.textContent = Math.round(valeur) + ' %';
        }

        function masquer() {
            fini = true;
            loader.classList.add('is-hidden');
            loader.setAttribute('aria-busy', 'false');
            document.documentElement.classList.remove('is-loading');
            // on retire le loader du DOM une fois le fondu terminé
            setTimeout(() => loader.remove(), 700);
        }

        (function boucle() {
            if (fini) return;
            // la barre rattrape la cible, sans jamais dépasser 99 % avant la fin du chargement
            const plafond = cible >= 100 ? 100 : Math.min(cible, 99);
            valeur += (plafond - valeur) * (reduit ? 1 : 0.06);
            if (plafond - valeur < 0.4) valeur = plafond;
            afficher();
            // la barre n'avance presque plus : le renard s'arrête et attend
            boite.classList.toggle('is-attend', plafond - valeur < 1.5 && valeur < 100);
            if (valeur >= 100) {
                // arrivé au bout : il se couche, on le laisse un instant avant de cacher l'écran
                boite.classList.remove('is-attend');
                boite.classList.add('is-arrive');
                setTimeout(masquer, reduit ? 0 : 1300);
            }
            else requestAnimationFrame(boucle);
        })();
    });
})();
