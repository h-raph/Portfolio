/* ================ ACCUEIL : le bureau derrière la porte ================
 * Écrit la liste des projets dans le carnet ouvert, à la main (police Caveat),
 * à partir des données de terminal.js (window.Archives) : un seul endroit à tenir à jour.
 * Chaque projet : son nom (lien vers le site, sinon le code), ses technos, et un petit gribouillis.
 * Chargé en defer après terminal.js.
 */
(() => {
    const A = window.Archives;
    if (!A) return;

    // petits dessins dans la marge, un différent par projet
    const GRIBOUILLIS = [
        '<path d="M3 12l5 5 11-12"/>',                                                   // coche
        '<path d="M12 2l2.6 6.4 6.9.5-5.3 4.4 1.7 6.7L12 16.3 6.1 20l1.7-6.7L2.5 8.9l6.9-.5z"/>', // étoile
        '<path d="M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>',      // cœur
        '<path d="M12 12m-1 0a1 1 0 1 0 2 0a3 3 0 1 0-6 0a5 5 0 1 0 10 0a7 7 0 1 0-14 0"/>', // spirale
        '<path d="M4 18C8 4 16 4 20 18M7 12h10"/>'                                       // petit « A »
    ];
    const echappe = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    let n = 0;
    A.annees.forEach(annee => {
        const zone = document.querySelector(`[data-carnet="${annee.code}"]`);
        if (!zone || !annee.projets.length) return;
        const items = annee.projets.map(p => {
            const lien = p.site || p.git;
            const nom = lien
                ? `<a class="carnet__nom" href="${echappe(lien)}" target="_blank" rel="noopener">${echappe(p.n)}</a>`
                : `<span class="carnet__nom">${echappe(p.n)}</span>`;
            const code = p.git && p.site ? ` <a class="carnet__code" href="${echappe(p.git)}" target="_blank" rel="noopener">(code)</a>` : '';
            const tags = (p.tags || []).length ? `<small class="carnet__tags">${p.tags.map(echappe).join(' · ')}</small>` : '';
            const dessin = GRIBOUILLIS[n++ % GRIBOUILLIS.length];
            return `<li style="--i:${n}"><svg class="carnet__gribouillis" viewBox="0 0 24 24" aria-hidden="true">${dessin}</svg>${nom}${code}${tags}</li>`;
        }).join('');
        zone.innerHTML = `<h3 class="carnet__annee">${echappe(annee.titre)}</h3><ul class="carnet__liste">${items}</ul>`;
    });
})();
