/*
 * Lepljivo dugme "Posalji upit" na telefonu.
 * Pojavljuje se kad se prodje pocetni deo stranice, a krije se dok su na ekranu
 * sekcija usluga (tu je forma) ili kontakt (futer), da ne bude suvisno.
 * Klik otvara formu za izradu reklama (obradjuje ga data-open-service u services.js).
 */
(function () {
    'use strict';

    var btn = document.querySelector('.sticky_cta');
    if (!btn || !('IntersectionObserver' in window)) return;

    var hero = document.querySelector('.hero') || document.body.firstElementChild;
    var blockers = ['services', 'contact'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var pastHero = false;
    var blocked = {};

    function update() {
        var hide = Object.keys(blocked).some(function (k) { return blocked[k]; });
        btn.classList.toggle('is-visible', pastHero && !hide);
    }

    var heroObs = new IntersectionObserver(function (entries) {
        pastHero = !entries[0].isIntersecting && entries[0].boundingClientRect.top < 0;
        update();
    });
    if (hero) heroObs.observe(hero);

    blockers.forEach(function (el) {
        new IntersectionObserver(function (entries) {
            blocked[el.id] = entries[0].isIntersecting;
            update();
        }).observe(el);
    });
})();
