/* ================ PAGE WEB / DATA ================
 * Construit l'index des archives (une fiche par projet) à partir des données de terminal.js
 * (window.Archives), et anime la page façon interface YoRHa :
 *  - le titre se décode, les compteurs défilent
 *  - les fiches apparaissent avec un glitch quand elles entrent dans l'écran
 *  - filtres par année, et « Lire dans le terminal » joue l'archive dans le terminal
 * Chargé en defer après terminal.js.
 */
(() => {
    const A = window.Archives;
    if (!A) return;
    const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const G = window.NierGlitch;
    const deux = n => String(n).padStart(2, '0');

    // ---------- Titre qui se décode ----------
    const titre = document.querySelector('[data-decode]');
    if (titre && G) G.decode(titre, titre.textContent.trim());

    // ---------- Compteurs (calculés depuis les projets) ----------
    const tags = new Set(A.projets.flatMap(p => p.tags || []));
    const valeurs = {
        projets: A.projets.length,
        annees: A.annees.filter(a => a.code !== 'perso').length,
        tags: tags.size
    };
    document.querySelectorAll('[data-compte]').forEach((el, k) => {
        const fin = valeurs[el.dataset.compte] || 0;
        if (reduit) { el.textContent = deux(fin); return; }
        let n = 0;
        setTimeout(() => {
            const t = setInterval(() => {
                n++;
                el.textContent = deux(Math.min(n, fin));
                if (n >= fin) { clearInterval(t); if (G) G.burst(el, 300); }
            }, 70);
        }, 400 + k * 150);
    });
    const pied = document.getElementById('pied-archives');
    if (pied) pied.textContent = 'Archives : ' + deux(A.projets.length);

    // ---------- Fiches ----------
    const zone = document.getElementById('cartes');
    const filtres = document.querySelector('.wb-filtres');
    if (!zone) return;

    const echappe = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const statutDe = p => {
        const derniere = [].concat(p.lines[p.lines.length - 1])[0];
        const m = /STATUT\s*:\s*(.+)$/.exec(derniere);
        return m ? m[1] : '';
    };

    let index = 0;
    A.annees.forEach(annee => {
        annee.projets.forEach(p => {
            const i = index++;
            const carte = document.createElement('article');
            carte.className = 'carte';
            carte.dataset.annee = annee.code;
            carte.style.setProperty('--i', i % 3);
            const visuel = p.img
                ? `<img src="${echappe(p.img)}" alt="Capture d'écran du projet ${echappe(p.n)}" loading="lazy" width="960" height="600">`
                : `<div class="carte__vide" aria-hidden="true"><span>NO SIGNAL</span><small>aperçu indisponible</small></div>`;
            const liens = (p.git ? `<a class="btn btn--wb" href="${echappe(p.git)}" target="_blank" rel="noopener">Code</a>` : '')
                + (p.site ? `<a class="btn btn--wb" href="${echappe(p.site)}" target="_blank" rel="noopener">Site</a>` : '');
            carte.innerHTML = `
                <div class="carte__entete"><span>Archive ${deux(i + 1)}</span><span>${echappe(annee.titre)}</span></div>
                <figure class="carte__visuel">${visuel}</figure>
                <div class="carte__corps">
                    <h3 class="carte__titre"><span class="gt">${echappe(p.n)}</span></h3>
                    <p class="carte__desc">${echappe(p.desc || '')}</p>
                    <ul class="carte__tags">${(p.tags || []).map(t => `<li>${echappe(t)}</li>`).join('')}</ul>
                    <p class="carte__statut">Statut : ${echappe(statutDe(p))}</p>
                    <div class="carte__actions">
                        <button class="btn btn--wb carte__lire" type="button">&gt; Lire dans le terminal</button>
                        ${liens}
                    </div>
                </div>`;
            carte.querySelector('.carte__lire').addEventListener('click', () => {
                document.getElementById('terminal').scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'center' });
                A.ouvrir(i);
            });
            carte.addEventListener('mouseenter', () => { if (G) G.burst(carte.querySelector('.carte__titre .gt'), 350); });
            zone.appendChild(carte);
        });

        // un bouton de filtre par année
        if (filtres) {
            const b = document.createElement('button');
            b.className = 'wb-filtre';
            b.type = 'button';
            b.dataset.filtre = annee.code;
            b.setAttribute('aria-pressed', 'false');
            b.textContent = annee.titre;
            filtres.appendChild(b);
        }
    });

    // ---------- Apparition au scroll, avec un glitch ----------
    const cartes = [...zone.children];
    if ('IntersectionObserver' in window && !reduit) {
        const io = new IntersectionObserver(entrees => entrees.forEach(e => {
            if (!e.isIntersecting) return;
            const c = e.target;
            io.unobserve(c);
            setTimeout(() => { c.classList.add('est-visible'); if (G) G.block(c); }, (+c.style.getPropertyValue('--i') || 0) * 140);
        }), { threshold: 0.2 });
        cartes.forEach(c => io.observe(c));
    } else {
        cartes.forEach(c => c.classList.add('est-visible'));
    }

    // ---------- Filtres ----------
    if (filtres) {
        filtres.addEventListener('click', e => {
            const b = e.target.closest('.wb-filtre');
            if (!b) return;
            filtres.querySelectorAll('.wb-filtre').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            const f = b.dataset.filtre;
            cartes.forEach(c => {
                const garde = f === 'tout' || c.dataset.annee === f;
                c.hidden = !garde;
                if (garde) { c.classList.add('est-visible'); if (G) G.block(c); }
            });
        });
    }
})();

/* ---------- En-tête : ombre quand on a défilé, barre de lecture, section en cours ---------- */
(() => {
    const entete = document.querySelector('[data-wb-entete]');
    if (!entete) return;
    const barre = entete.querySelector('.wb-header__progres');
    let attente = false;
    function maj() {
        attente = false;
        entete.classList.toggle('est-defile', scrollY > 10);
        const max = document.documentElement.scrollHeight - innerHeight;
        if (barre) barre.style.setProperty('--lu', max > 0 ? (scrollY / max).toFixed(3) : 0);
    }
    addEventListener('scroll', () => { if (!attente) { attente = true; requestAnimationFrame(maj); } }, { passive: true });
    maj();

    // le lien de la section visible (Terminal, Archives) est marqué
    const liens = [...entete.querySelectorAll('[data-spy]')];
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(entrees => entrees.forEach(e => {
        if (!e.isIntersecting) return;
        liens.forEach(a => a.setAttribute('aria-current', String(a.hash === '#' + e.target.id)));
    }), { rootMargin: '-40% 0px -55% 0px' });
    liens.forEach(a => { const cible = document.querySelector(a.hash); if (cible) io.observe(cible); });
})();
