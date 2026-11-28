import { isValidEmail, normalizeEmail } from './subscriber.mjs';

export const CONTACT_TOPICS = {
    'izrada-reklama': 'Izrada reklama',
    konsultacije: 'Konsultacije',
    'creative-partner': 'Creative Partner',
    nesigurno: 'Još ne znam, treba mi savet',
};

const LIMITS = { name: 120, brand: 160, message: 3000 };

const clean = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

/**
 * Validates the contact form body. Returns { error } or { value }.
 * A filled honeypot ("website") is reported as spam so the route can answer
 * 200 without sending anything.
 */
export function parseContactMessage(body = {}) {
    if (clean(body.website, 200)) return { spam: true };

    const name = clean(body.name, LIMITS.name);
    const email = normalizeEmail(body.email);
    const brand = clean(body.brand, LIMITS.brand);
    const message = clean(body.message, LIMITS.message);
    const topic = Object.hasOwn(CONTACT_TOPICS, body.topic) ? body.topic : 'nesigurno';

    if (name.length < 2) return { error: 'Upiši ime.' };
    if (!isValidEmail(email)) return { error: 'Neispravna email adresa.' };
    if (message.length < 10) return { error: 'Poruka je prekratka. Napiši bar rečenicu ili dve.' };
    if (typeof body.turnstileToken !== 'string' || !body.turnstileToken) {
        return { error: 'Bot detekcija nije prošla. Pokušaj ponovo.', status: 403 };
    }

    return { value: { name, email, brand, message, topic } };
}
