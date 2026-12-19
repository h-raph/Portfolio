/* ================ CAPTURES QUI DÉFILENT AU SURVOL ================
 * Les captures des projets sont des pages entières (assets/images/pleine-page).
 * Au survol, la CSS fait glisser l'image du haut vers le bas (object-position, voir _une.scss
 * et _webdev.scss). Ici on règle juste la durée selon la longueur de la page :
 * une page très longue défile plus longtemps, pour garder la même vitesse de lecture.
 * Marche aussi pour les images ajoutées après coup (fiches de la page Web/Data).
 */
(() => {
    const CIBLE = '.polaroid img, .carte__visuel img';

    function regler(img) {
        if (!img.naturalWidth) return;
        // hauteur cachée (en « écrans » de 16/10) : 0 = rien à faire défiler
        const cachee = img.naturalHeight / img.naturalWidth - 10 / 16;
        const secondes = Math.min(14, Math.max(1.2, cachee * 2.4));
        img.style.setProperty('--defile', secondes.toFixed(2) + 's');
    }

    // « load » ne remonte pas : on l'écoute en phase de capture sur tout le document
    document.addEventListener('load', e => {
        if (e.target.matches && e.target.matches(CIBLE)) regler(e.target);
    }, true);

    // images déjà chargées (cache)
    const init = () => document.querySelectorAll(CIBLE).forEach(img => img.complete && regler(img));
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
    addEventListener('load', init);
})();
