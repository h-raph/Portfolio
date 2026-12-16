// Thème de l'accueil : « nuit » (bleu nuit, par défaut) ou « clair » (beige d'automne).
// Chargé dans le <head> SANS defer : le thème est posé avant le premier affichage (pas de flash).
// Le choix est gardé dans localStorage. Les scènes 3D écoutent l'événement 'theme:change'.
(() => {
    const CLE = 'ac-theme';
    const racine = document.documentElement;

    let enregistre = null;
    try { enregistre = localStorage.getItem(CLE); } catch (e) { /* navigation privée */ }
    if (enregistre === 'clair') racine.dataset.theme = 'clair';

    window.themeAccueil = () => (racine.dataset.theme === 'clair' ? 'clair' : 'nuit');

    function majBoutons() {
        const clair = window.themeAccueil() === 'clair';
        document.querySelectorAll('[data-theme-bouton]').forEach(b => {
            b.setAttribute('aria-pressed', String(clair));
            b.setAttribute('aria-label', clair ? 'Passer au thème nuit' : 'Passer au thème clair');
            b.title = clair ? 'Thème nuit' : 'Thème clair';
        });
    }

    function appliquer(theme) {
        // fondu doux des couleurs pendant le changement
        racine.classList.add('theme-bascule');
        if (theme === 'clair') racine.dataset.theme = 'clair';
        else delete racine.dataset.theme;
        try { localStorage.setItem(CLE, theme); } catch (e) { }
        majBoutons();
        dispatchEvent(new CustomEvent('theme:change', { detail: theme }));
        clearTimeout(appliquer.t);
        appliquer.t = setTimeout(() => racine.classList.remove('theme-bascule'), 600);
    }

    document.addEventListener('DOMContentLoaded', () => {
        majBoutons();
        document.querySelectorAll('[data-theme-bouton]').forEach(b => {
            b.addEventListener('click', () => appliquer(window.themeAccueil() === 'clair' ? 'nuit' : 'clair'));
        });
    });
})();
