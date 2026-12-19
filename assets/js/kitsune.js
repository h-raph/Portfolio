// Le kitsune, mascotte du portfolio, ailleurs que sur l'écran de chargement.
// Usage : <div class="kitsune kitsune--lofi" data-kitsune="assis"></div>
//   pose : "assis" (assis, majestueux) ou "couche" (couché, les yeux fermés)
//   style : kitsune--lofi (accueil), kitsune--encre (page Design), kitsune--nier (page Web/Data)
// Le dessin est le même que celui du chargement (index.html) : mêmes classes .renard__*,
// donc mêmes articulations et mêmes poses (voir _overlay.scss). Les couleurs viennent de
// variables CSS (--kit-*, voir modules/_kitsune.scss) : elles suivent les thèmes clair / nuit.
// Un clic le fait changer de pose (il se lève / se recouche).
(() => {
    let compteur = 0;

    const dessin = n => `<svg class="renard renard--kitsune" focusable="false" viewBox="0 0 96 56" aria-hidden="true">
<defs>
<linearGradient id="kit-fourrure-${n}" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" style="stop-color:var(--kit-f1)" />
<stop offset=".55" style="stop-color:var(--kit-f2)" />
<stop offset="1" style="stop-color:var(--kit-f3)" />
</linearGradient>
<linearGradient id="kit-fourrure-loin-${n}" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" style="stop-color:var(--kit-l1)" />
<stop offset="1" style="stop-color:var(--kit-l2)" />
</linearGradient>
<linearGradient id="kit-patte-${n}" gradientUnits="userSpaceOnUse" x1="0" y1="29" x2="0" y2="55">
<stop offset="0" style="stop-color:var(--kit-f1)" />
<stop offset=".5" style="stop-color:var(--kit-f2)" />
<stop offset="1" style="stop-color:var(--kit-f3)" />
</linearGradient>
<linearGradient id="kit-patte-loin-${n}" gradientUnits="userSpaceOnUse" x1="0" y1="29" x2="0" y2="55">
<stop offset="0" style="stop-color:var(--kit-l1)" />
<stop offset="1" style="stop-color:var(--kit-l2)" />
</linearGradient>
<linearGradient id="kit-queue-${n}" x1="1" y1="1" x2="0" y2="0">
<stop offset="0" style="stop-color:var(--kit-f2)" />
<stop offset=".6" style="stop-color:var(--kit-f1)" />
<stop offset=".82" style="stop-color:var(--kit-q)" />
<stop offset="1" style="stop-color:var(--kit-rouge)" />
</linearGradient>
</defs>
<g class="renard__feux" transform="translate(26 4)">
<path class="renard__feu" d="M14.4 10.2C11.6 9.8 11 6.4 13.4 4.2 13.2 2.6 14.2 1.2 15.8.4 15 2.2 16.6 3.4 17.2 5.4 18 8.2 16.8 10.4 14.4 10.2Z" style="fill:var(--kit-feu)" />
<ellipse class="renard__feu" cx="14.7" cy="7.9" rx="1.3" ry="1.6" style="fill:var(--kit-feu-coeur)" />
<path class="renard__feu renard__feu--2" d="M27.2 7.6C25 7.3 24.6 4.8 26.4 3.1 26.3 1.9 27 .9 28.2.3 27.6 1.7 28.8 2.6 29.2 4.1 29.8 6.2 28.9 7.8 27.2 7.6Z" style="fill:var(--kit-feu)" />
<ellipse class="renard__feu renard__feu--2" cx="27.4" cy="5.8" rx="1" ry="1.2" style="fill:var(--kit-feu-coeur)" />
</g>
<g class="renard__corps">
<g class="renard__patte renard__patte--ar renard__patte--loin">
<path d="M27 30C26 36 30 41 34 43.4L37.6 42C39 37 39 33 37 29C36 28 28 28.4 27 30Z" fill="url(#kit-patte-loin-${n})" />
<g class="renard__bas">
<circle cx="36.6" cy="41.8" r="1.75" fill="url(#kit-patte-loin-${n})" />
<path d="M35 41C37 40.8 38.6 41.8 38.2 43.2L32.8 49.4C32 49.9 30.6 49.5 30.5 48.5Z" fill="url(#kit-patte-loin-${n})" />
<path d="M30.6 48.4 29.4 49.6 30.9 49.4Z" style="fill:var(--kit-l1)" />
<g class="renard__pied">
<circle cx="31.6" cy="48.6" r="0.95" fill="url(#kit-patte-loin-${n})" />
<path d="M30.6 48.3C31.6 47.7 32.8 48.1 33 48.9L34.1 53.6 32.1 53.9Z" fill="url(#kit-patte-loin-${n})" />
<path d="M31.8 53.2C33.2 52.5 35.8 52.7 37 53.7 37.3 54.5 36.7 55.1 35.8 55.1H32.4C31.6 55.1 31.3 54 31.8 53.2Z" style="fill:var(--kit-rouge-loin)" />
<path d="M34 54V55M35.6 53.9V55" style="stroke:var(--kit-nez)" stroke-width=".3" stroke-linecap="round" opacity=".45" />
</g>
</g>
</g>
<g class="renard__patte renard__patte--av renard__patte--loin">
<path d="M56 29C55 34 56 38 57 41H60.4C61.4 37 62 33 61.6 29C61 26 56.6 26 56 29Z" fill="url(#kit-patte-loin-${n})" />
<g class="renard__bas">
<circle cx="58.8" cy="40.6" r="1.6" fill="url(#kit-patte-loin-${n})" />
<path d="M57.3 40.4C58.7 39.8 60.4 40 60.6 41L60 50.2C59.6 50.8 58.4 50.8 58.2 50.2Z" fill="url(#kit-patte-loin-${n})" />
<g class="renard__pied">
<circle cx="59" cy="50" r="0.8" fill="url(#kit-patte-loin-${n})" />
<path d="M58.2 49.9C58.8 49.5 59.8 49.5 60.1 50.1L60.9 53.6 58.9 53.8Z" fill="url(#kit-patte-loin-${n})" />
<path d="M58.5 53.2C59.9 52.5 62.5 52.7 63.7 53.7 64 54.5 63.4 55.1 62.5 55.1H59.1C58.3 55.1 58 54 58.5 53.2Z" style="fill:var(--kit-rouge-loin)" />
<path d="M60.8 54V55M62.3 53.9V55" style="stroke:var(--kit-nez)" stroke-width=".3" stroke-linecap="round" opacity=".45" />
</g>
</g>
</g>
<g class="renard__queue">
<g transform="rotate(-22 25 29)">
<path d="M26 30C19 29 12 24 8 16 6 12 3 9.4-.4 9.6 2.6 11.2 4 13.4 4.2 16.4 1.6 15.2-.6 15.6-2 17 1.6 17.6 3.6 19.6 5.4 22.4 10 29 17 33 25 33Z" fill="url(#kit-queue-${n})" opacity=".8" />
</g>
<g transform="rotate(18 25 29)">
<path d="M26 30C19 29 12 24 8 16 6 12 3 9.4-.4 9.6 2.6 11.2 4 13.4 4.2 16.4 1.6 15.2-.6 15.6-2 17 1.6 17.6 3.6 19.6 5.4 22.4 10 29 17 33 25 33Z" fill="url(#kit-queue-${n})" opacity=".88" />
<path d="M19 31C14.6 29.4 11 26 9 21.6" fill="none" style="stroke:var(--kit-l1)" stroke-width=".4" stroke-linecap="round" />
</g>
<g>
<path d="M26 30C19 29 12 24 8 16 6 12 3 9.4-.4 9.6 2.6 11.2 4 13.4 4.2 16.4 1.6 15.2-.6 15.6-2 17 1.6 17.6 3.6 19.6 5.4 22.4 10 29 17 33 25 33Z" fill="url(#kit-queue-${n})" style="stroke:var(--kit-contour)" stroke-width=".3" />
<path d="M20 29.6C15 27.6 11.6 24 9.6 19.6M17 31.4C12.4 29.6 9 26 7.2 21.6M22.4 31.6C18 31 14.6 29 12.2 26" fill="none" style="stroke:var(--kit-l1)" stroke-width=".45" stroke-linecap="round" />
<path d="M18.6 27.4C14.6 26 12 22.6 11.6 19.4 13.6 20.4 14.2 22.6 13.4 24" fill="none" style="stroke:var(--kit-rouge)" stroke-width=".7" stroke-linecap="round" />
<path d="M3.4 12.2 1 10.4M2.6 15.4.2 14.6M4 18.4 1.4 18.8" fill="none" style="stroke:var(--kit-rouge)" stroke-width=".55" stroke-linecap="round" opacity=".8" />
</g>
</g>
<path d="M23 29C26 24 34 23.5 44 24.5 50 25 54 23 58 21 62 19 64 17 66 16L70 22C68 26 65 30 62 34 60 37 57 38 54 37.5 49 36.6 44 36 38 36.4 33 36.8 28 37 25 35 22.6 33.4 22 31 23 29Z" fill="url(#kit-fourrure-${n})" style="stroke:var(--kit-contour)" stroke-width=".35" />
<path d="M27 34.4C33 36.2 42 34.8 50 35.4 54 35.8 58 36.4 61 34.6 59.6 37 56.6 37.8 54 37.4 49 36.6 44 36 38 36.4 33 36.8 29 36.6 27 34.4Z" style="fill:var(--kit-f3)" opacity=".7" />
<path d="M28 26.2C34 24.8 42 25.4 48 25.6 53 25.6 57 23.4 61 20.6" fill="none" style="stroke:var(--kit-reflet)" stroke-width=".7" stroke-linecap="round" opacity=".7" />
<path d="M63.6 19.4 61.6 22.4 63.4 22.4 60.8 25.4 62.8 25.6 60.6 28.4 62.6 28.2 61.4 30.6C63.6 28.4 65.4 25 66 20.6Z" style="fill:var(--kit-f2)" />
<path style="fill:var(--kit-f1);stroke:var(--kit-contour)" d="M70 22 68.4 25.2 70 25.8 67.6 28.6 69 29.4 66.2 31.6 67.2 32.8 64.2 34.6 64.6 35.8 61.6 36.2C63.4 32 65.6 28 66.8 22.6Z" stroke-width=".25" />
<path d="M27.4 27.4C30 25.6 33.6 26 34.6 28.6 35.4 30.8 33.4 32.4 31.6 31.4 30.4 30.6 31 29 32.2 29.4" fill="none" style="stroke:var(--kit-rouge)" stroke-width=".9" stroke-linecap="round" />
<path d="M38 25.6C43 26.4 47 26.2 50.4 25" fill="none" style="stroke:var(--kit-rouge)" stroke-width=".7" stroke-linecap="round" />
<path d="M50.4 25 52 24.2M39.6 27.4 38.4 28.6" fill="none" style="stroke:var(--kit-rouge)" stroke-width=".5" stroke-linecap="round" />
<path d="M55.6 25.8C57.6 27 58.6 29.4 58 32" fill="none" style="stroke:var(--kit-rouge)" stroke-width=".8" stroke-linecap="round" />
<path d="M40 33.6C43 34.4 46 34.4 49 33.8M36 31C38 31.8 40 32 42 31.6M45 29.6C47 30.4 49.6 30.4 51.6 29.6" fill="none" style="stroke:var(--kit-poil)" stroke-width=".45" stroke-linecap="round" />
<g class="renard__tete">
<g class="renard__oreilles">
<path style="fill:var(--kit-l1);stroke:var(--kit-contour-loin)" d="M66 12.4 64.4 1.6 71.2 9.8Z" stroke-width=".3" stroke-linejoin="round" />
<path d="M69.2 11 70.6-.4 75.6 9.6Z" fill="url(#kit-fourrure-${n})" style="stroke:var(--kit-contour)" stroke-width=".3" stroke-linejoin="round" />
<path d="M70.6 9.4 71.2 2.6 73.8 9.2Z" style="fill:var(--kit-rouge)" />
<path d="M71 9.6 71.8 6.6 72.2 8.4 73 6.8 72.8 9.4Z" style="fill:var(--kit-f1)" />
</g>
<path d="M64 14.4C66 10.2 70 8.8 74.4 9.8L84.4 14.4C86.2 15 87.6 15.8 88.2 16.8 86.2 18.4 82 19.2 78 19.6 74 20.2 70 21.2 67 20.6 64.6 19.8 63.2 17 64 14.4Z" fill="url(#kit-fourrure-${n})" style="stroke:var(--kit-contour)" stroke-width=".35" />
<path d="M76 11.2C79.6 12.4 83.4 14 86.6 15.6" fill="none" style="stroke:var(--kit-reflet)" stroke-width=".6" stroke-linecap="round" opacity=".8" />
<path style="fill:var(--kit-f1);stroke:var(--kit-contour)" d="M66 19.4 67 23.4 68.6 21.6 70 24.6 71.4 21.8 73.6 23.6 74.4 21.4 76.8 23 77 20.6 80.6 20.6 82.6 19.2 78 19.6 74 20.2 70 21 67 20.6Z" stroke-width=".25" stroke-linejoin="round" />
<path class="renard__langue" d="M81.6 19.4C81.8 22.6 84.4 22.8 84.4 19Z" style="fill:var(--kit-langue)" />
<path d="M78.4 18.8C81.4 18.6 84.6 18 87 17.2" fill="none" style="stroke:var(--kit-poil)" stroke-width=".45" stroke-linecap="round" />
<ellipse cx="88" cy="16.8" rx="1.1" ry=".9" style="fill:var(--kit-nez)" />
<path d="M84.6 17.6C87 18.6 89.4 19.6 91.4 21.2M84 17.2C86.8 17.4 89.6 17.8 92 18.8" fill="none" style="stroke:var(--kit-poil)" stroke-width=".22" stroke-linecap="round" opacity=".8" />
<path d="M73 13.2C75.4 12 78.4 12.4 80.4 14.2" fill="none" style="stroke:var(--kit-rouge)" stroke-width=".9" stroke-linecap="round" />
<path d="M69.4 12.6C70.2 11 71.4 10.6 72.2 11.6 71.4 12 71 12.8 71.2 13.8 70.4 13.6 69.8 13.2 69.4 12.6Z" style="fill:var(--kit-rouge)" />
<path d="M73 16.8C74.6 18 76.6 18 78.4 17.2" fill="none" style="stroke:var(--kit-rouge)" stroke-width=".55" stroke-linecap="round" />
<g class="renard__oeil">
<path style="fill:var(--kit-oeil);stroke:var(--kit-nez)" d="M74.6 14.8C75.6 13.8 77.4 13.6 78.4 14.4 77.4 15.6 75.6 15.8 74.6 14.8Z" stroke-width=".3" stroke-linejoin="round" />
<ellipse cx="76.6" cy="14.7" rx=".45" ry=".75" style="fill:var(--kit-nez)" />
<circle cx="76.9" cy="14.3" r=".22" style="fill:var(--kit-reflet)" />
</g>
</g>
<g class="renard__patte renard__patte--ar">
<path d="M24 30C23 36 27 41 31 43.4L34.6 42C36 37 36 33 34 29C33 28 25 28.4 24 30Z" fill="url(#kit-patte-${n})" />
<path d="M25.4 33C26.4 37 28.6 40 31.6 41.8" fill="none" style="stroke:var(--kit-poil)" stroke-width=".55" stroke-linecap="round" />
<path d="M33.2 30.4C34.6 33.6 34.6 37.6 33.6 41.4" fill="none" style="stroke:var(--kit-f3)" stroke-width=".9" stroke-linecap="round" opacity=".7" />
<g class="renard__bas">
<circle cx="33.6" cy="41.8" r="1.75" fill="url(#kit-patte-${n})" />
<path d="M32 41C34 40.8 35.6 41.8 35.2 43.2L29.8 49.4C29 49.9 27.6 49.5 27.5 48.5Z" fill="url(#kit-patte-${n})" />
<path d="M27.6 48.4 26.4 49.6 27.9 49.4Z" style="fill:var(--kit-f2)" />
<g class="renard__pied">
<circle cx="28.6" cy="48.6" r="0.95" fill="url(#kit-patte-${n})" />
<path d="M27.6 48.3C28.6 47.7 29.8 48.1 30 48.9L31.1 53.6 29.1 53.9Z" fill="url(#kit-patte-${n})" />
<path d="M28.8 53.2C30.2 52.5 32.8 52.7 34 53.7 34.3 54.5 33.7 55.1 32.8 55.1H29.4C28.6 55.1 28.3 54 28.8 53.2Z" style="fill:var(--kit-rouge)" />
<path d="M31 54V55M32.6 53.9V55" style="stroke:var(--kit-nez)" stroke-width=".3" stroke-linecap="round" opacity=".45" />
</g>
</g>
</g>
<g class="renard__patte renard__patte--av">
<path d="M53 29C52 34 53 38 54 41H57.4C58.4 37 59 33 58.6 29C58 26 53.6 26 53 29Z" fill="url(#kit-patte-${n})" />
<path d="M53.6 39.2 51.8 41.8 53.6 41 53.2 42.6 55 41.2Z" style="fill:var(--kit-f2)" />
<g class="renard__bas">
<circle cx="55.8" cy="40.6" r="1.6" fill="url(#kit-patte-${n})" />
<path d="M54.3 40.4C55.7 39.8 57.4 40 57.6 41L57 50.2C56.6 50.8 55.4 50.8 55.2 50.2Z" fill="url(#kit-patte-${n})" />
<g class="renard__pied">
<circle cx="56" cy="50" r="0.8" fill="url(#kit-patte-${n})" />
<path d="M55.2 49.9C55.8 49.5 56.8 49.5 57.1 50.1L57.9 53.6 55.9 53.8Z" fill="url(#kit-patte-${n})" />
<path d="M55.5 53.2C56.9 52.5 59.5 52.7 60.7 53.7 61 54.5 60.4 55.1 59.5 55.1H56.1C55.3 55.1 55 54 55.5 53.2Z" style="fill:var(--kit-rouge)" />
<path d="M57.8 54V55M59.3 53.9V55" style="stroke:var(--kit-nez)" stroke-width=".3" stroke-linecap="round" opacity=".45" />
</g>
</g>
</g>
</g>
<g class="renard__assis">
<path d="M32.4 53.2C33 52.6 40 52.8 41 53.4L41.6 55H32.6Z" fill="url(#kit-fourrure-${n})" style="stroke:var(--kit-contour)" stroke-width=".3" />
<path d="M40.6 53.2C42 52.5 44.6 52.7 45.8 53.7 46.1 54.5 45.5 55.1 44.6 55.1H41.2C40.4 55.1 40.1 54 40.6 53.2Z" style="fill:var(--kit-rouge)" />
<ellipse cx="33" cy="47.6" rx="9" ry="6.6" transform="rotate(-25 33 47.6)" fill="url(#kit-fourrure-${n})" style="stroke:var(--kit-contour)" stroke-width=".35" />
<path d="M28.6 45.4C30.8 43.8 34 44.4 34.8 46.8" fill="none" style="stroke:var(--kit-rouge)" stroke-width=".8" stroke-linecap="round" />
<path d="M27 50C29 52.4 33 53.2 37 52.4" fill="none" style="stroke:var(--kit-poil)" stroke-width=".5" stroke-linecap="round" />
</g>
</svg>`;

    function poser(hote) {
        const n = ++compteur;
        hote.innerHTML = dessin(n);
        // « court » : il galope (barre de lecture, lecture.js) ; sinon assis ou couché
        const pose = ['couche', 'court'].includes(hote.dataset.kitsune) ? hote.dataset.kitsune : 'assis';
        hote.classList.add('kitsune--' + pose);
        hote.setAttribute('aria-hidden', 'true');
        if (pose === 'court') return; // celui-là ne se clique pas : lecture.js le fait courir ou s'asseoir

        // au clic : il se lève ou se recouche
        hote.addEventListener('click', () => {
            hote.classList.toggle('kitsune--assis');
            hote.classList.toggle('kitsune--couche');
        });
    }

    function init() {
        document.querySelectorAll('[data-kitsune]').forEach(poser);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
