/*
 * Saglasnost za kolacice + ucitavanje Meta Pixel i Google Analytics 4.
 *
 * - Bez ID-jeva u tracking-config.js: ne radi nista (nema banera, nema pracenja).
 * - Pracenje se ucitava TEK posle klika na "Prihvatam".
 * - Izbor se pamti u localStorage; moze se promeniti iz futera ("Podesavanja kolacica").
 * - window.svTrack(ime, parametri) salje dogadjaj samo ako je saglasnost data.
 */
(function () {
    'use strict';

    var cfg = window.SV_TRACKING || {};
    var META = String(cfg.metaPixelId || '').trim();
    var GA = String(cfg.ga4Id || '').trim();
    var CLARITY = String(cfg.clarityId || '').trim();
    var KEY = 'sv_cookie_consent_v1'; // vrednosti: 'granted' | 'denied'
    var enabled = !!(META || GA || CLARITY);
    var loaded = false;

    // Bez konfiguracije svTrack je prazna funkcija, da pozivi iz drugih skripti ne puknu.
    window.svTrack = function () {};
    if (!enabled) return;

    function readChoice() {
        try { return window.localStorage.getItem(KEY); } catch (e) { return null; }
    }
    function saveChoice(v) {
        try { window.localStorage.setItem(KEY, v); } catch (e) { /* privatni mod: izbor vazi do zatvaranja */ }
    }

    /* ---------- Ucitavanje alata (samo posle saglasnosti) ---------- */
    function loadGA() {
        if (!GA) return;
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        window['ga-disable-' + GA] = false;
        window.gtag('js', new Date());
        window.gtag('config', GA);
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA);
        document.head.appendChild(s);
    }

    function loadMeta() {
        if (!META) return;
        /* eslint-disable */
        !function (f, b, e, v, n, t, s) {
            if (f.fbq) return;
            n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
            if (!f._fbq) f._fbq = n;
            n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
            t = b.createElement(e); t.async = !0; t.src = v;
            s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
        }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
        /* eslint-enable */
        window.fbq('consent', 'grant');
        window.fbq('init', META);
        window.fbq('track', 'PageView');
    }

    function loadClarity() {
        if (!CLARITY) return;
        /* eslint-disable */
        (function (c, l, a, r, i, t, y) {
            c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
            t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
            y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
        })(window, document, 'clarity', 'script', CLARITY);
        /* eslint-enable */
    }

    function startTracking() {
        if (loaded) return;
        loaded = true;
        loadGA();
        loadMeta();
        loadClarity();
    }

    function stopTracking() {
        // Alati se ne mogu "ugasiti" u hodu, pa ih gasimo flagovima i brisemo njihove kolacice.
        if (GA) window['ga-disable-' + GA] = true;
        if (window.fbq) { try { window.fbq('consent', 'revoke'); } catch (e) { /* ignore */ } }
        if (window.clarity) { try { window.clarity('stop'); } catch (e) { /* ignore */ } }
        var host = window.location.hostname;
        var parts = host.split('.');
        var domains = [host, '.' + host];
        if (parts.length > 2) domains.push('.' + parts.slice(-2).join('.'));
        document.cookie.split(';').forEach(function (c) {
            var name = c.split('=')[0].trim();
            if (name === '_fbp' || name === '_fbc' || name === '_clck' || name === '_clsk' || name === 'CLID' || name === 'MUID' || name.indexOf('_ga') === 0) {
                domains.forEach(function (d) {
                    document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + d;
                });
                document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
            }
        });
        loaded = false;
    }

    /* ---------- Dogadjaji ---------- */
    var EVENTS = {
        ViewContent: { fb: ['track', 'ViewContent'], ga: 'view_item' },
        Lead:        { fb: ['track', 'Lead'],        ga: 'generate_lead' },
        Contact:     { fb: ['track', 'Contact'],     ga: 'contact' },
        Download:    { fb: ['trackCustom', 'Download'],       ga: 'file_download' },
        Instagram:   { fb: ['trackCustom', 'InstagramClick'], ga: 'click_instagram' }
    };

    window.svTrack = function (name, params) {
        if (!loaded) return;
        var def = EVENTS[name];
        if (!def) return;
        params = params || {};
        try {
            if (META && window.fbq) window.fbq(def.fb[0], def.fb[1], params);
            if (GA && window.gtag) window.gtag('event', def.ga, params);
        } catch (e) { /* pracenje nikad ne sme da pokvari sajt */ }
    };

    /* ---------- Baner ---------- */
    var banner = null;

    function closeBanner() {
        if (banner && banner.parentNode) banner.parentNode.removeChild(banner);
        banner = null;
    }

    function choose(value) {
        var previous = readChoice();
        saveChoice(value);
        closeBanner();
        if (value === 'granted') startTracking();
        else if (previous === 'granted' || loaded) stopTracking();
    }

    function openBanner() {
        if (banner) return;
        banner = document.createElement('div');
        banner.className = 'cookie_banner';
        banner.setAttribute('role', 'dialog');
        banner.setAttribute('aria-label', 'Kolačići');
        banner.innerHTML =
            '<p class="cookie_text">Uz tvoju saglasnost koristimo kolačiće za ' + (META ? 'merenje poseta i oglašavanje' : 'merenje poseta') + ' ' +
            '(' + [GA ? 'Google Analytics' : '', CLARITY ? 'Microsoft Clarity' : '', META ? 'Meta Pixel' : ''].filter(Boolean).join(', ') + '). Sajt radi isto i ako odbiješ. ' +
            '<a href="privatnost.html#kolacici">Politika privatnosti</a></p>' +
            '<div class="cookie_actions">' +
            '<button type="button" class="cookie_btn cookie_btn_secondary" data-cookie="denied">Odbijam</button>' +
            '<button type="button" class="cookie_btn cookie_btn_primary" data-cookie="granted">Prihvatam</button>' +
            '</div>';
        banner.addEventListener('click', function (e) {
            var btn = e.target.closest && e.target.closest('[data-cookie]');
            if (btn) choose(btn.getAttribute('data-cookie'));
        });
        document.body.appendChild(banner);
    }

    function init() {
        // Link "Podesavanja kolacica" u futeru je sakriven dok pracenje nije podeseno.
        var openers = document.querySelectorAll('[data-cookie-settings]');
        Array.prototype.forEach.call(openers, function (el) {
            el.hidden = false;
            el.addEventListener('click', function (e) { e.preventDefault(); openBanner(); });
        });

        var choice = readChoice();
        if (choice === 'granted') startTracking();
        else if (choice !== 'denied') openBanner();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
