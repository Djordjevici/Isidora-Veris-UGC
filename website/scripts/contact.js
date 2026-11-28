document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const localHostnames = new Set(['localhost', '127.0.0.1']);
    const apiBaseUrl = localHostnames.has(window.location.hostname)
        ? 'http://localhost:3000'
        : 'https://api.isidoraverisugc.com';

    const card = form.closest('.cf_card');
    const success = card.querySelector('.cf_success');
    const status = form.querySelector('.cf_status');
    const submit = form.querySelector('.cf_submit');
    const label = submit.querySelector('span');
    const widget = form.querySelector('.cf-turnstile');
    const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function setStatus(text) { status.textContent = text; }

    function validate() {
        const name = form.name.value.trim();
        const email = form.email.value.trim();
        const message = form.message.value.trim();
        let bad = null;
        if (name.length < 2) bad = [form.name, 'Upiši ime.'];
        else if (!EMAIL.test(email)) bad = [form.email, 'Upiši ispravnu email adresu.'];
        else if (message.length < 10) bad = [form.message, 'Napiši bar rečenicu ili dve o tome šta ti treba.'];
        form.querySelectorAll('.cf_field').forEach(f => f.classList.remove('cf_invalid'));
        if (bad) {
            bad[0].closest('.cf_field').classList.add('cf_invalid');
            bad[0].focus();
            setStatus(bad[1]);
            return false;
        }
        return true;
    }

    form.addEventListener('input', (e) => {
        const f = e.target.closest('.cf_field');
        if (f) f.classList.remove('cf_invalid');
        if (status.textContent) setStatus('');
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!validate()) return;

        submit.disabled = true;
        label.textContent = 'Šaljem...';
        setStatus('');

        try {
            const turnstileToken = await new Promise((resolve, reject) => {
                if (typeof turnstile === 'undefined') return reject(new Error('no turnstile'));
                turnstile.execute(widget, {
                    callback: resolve,
                    'error-callback': () => reject(new Error('Turnstile failed'))
                });
            });

            const body = {
                name: form.name.value,
                email: form.email.value,
                brand: form.brand.value,
                topic: form.topic.value,
                message: form.message.value,
                website: form.website.value,
                turnstileToken
            };
            const response = await fetch(`${apiBaseUrl}/api/contact`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            const data = await response.json().catch(() => ({}));

            if (response.ok) {
                document.dispatchEvent(new CustomEvent('sv:lead', { detail: { service: 'poruka' } }));
                form.reset();
                form.hidden = true;
                success.hidden = false;
                success.focus();
            } else {
                setStatus(data.message || 'Došlo je do greške, pokušaj ponovo.');
            }
            if (typeof turnstile !== 'undefined') turnstile.reset(widget);
        } catch (err) {
            setStatus('Nije moguće povezati se sa serverom. Pokušaj ponovo ili piši na info@isidoraverisugc.com.');
        } finally {
            submit.disabled = false;
            label.textContent = 'Pošalji poruku';
        }
    });

    card.querySelector('.cf_again').addEventListener('click', () => {
        success.hidden = true;
        form.hidden = false;
        form.name.focus();
    });
});
