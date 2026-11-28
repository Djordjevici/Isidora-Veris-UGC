/*
 * Dogadjaji za merenje (Meta Pixel / GA4). Sve ide kroz window.svTrack iz consent.js,
 * koji salje dogadjaj samo ako je posetilac dao saglasnost. Bez saglasnosti je ovo bez efekta.
 *
 *  ViewContent : posetilac je dosao do sekcije sa uslugama i cenama (#services), jednom po poseti
 *  Lead        : upit uspesno poslat (services.js emituje 'sv:lead')
 *  Contact     : klik na email link
 *  Download    : klik na PDF
 *  Instagram   : klik na Instagram link
 */
(function () {
    'use strict';

    function track(name, params) {
        if (typeof window.svTrack === 'function') window.svTrack(name, params);
    }

    // Klikovi na linkove (delegirano, pa radi i za elemente koji se naknadno dodaju)
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href]');
        if (!a) return;
        var href = a.getAttribute('href') || '';
        if (/^mailto:/i.test(href)) {
            track('Contact', { method: 'email' });
        } else if (/\.pdf($|\?|#)/i.test(href)) {
            track('Download', { file_name: decodeURIComponent(href.split('/').pop().split(/[?#]/)[0]) });
        } else if (/^https?:\/\/(www\.)?instagram\.com\//i.test(href)) {
            track('Instagram', { link_url: href });
        }
    });

    // Upit poslat
    document.addEventListener('sv:lead', function (e) {
        track('Lead', { service: e.detail && e.detail.service });
    });

    // Pregled usluga i cena, jednom po poseti
    var section = document.getElementById('services');
    if (section && 'IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            if (entries.some(function (en) { return en.isIntersecting; })) {
                io.disconnect();
                track('ViewContent', { content_name: 'Usluge i cene', content_category: 'pricing' });
            }
        }, { threshold: 0.25 });
        io.observe(section);
    }
})();
