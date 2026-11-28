import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resend } from 'resend';
import { CONTACT_TOPICS } from '../domain/contact.mjs';
import { SERVICES } from '../domain/services.mjs';
import { escapeHtml } from '../lib/escape-html.mjs';

const templatesDirectory = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../../templates',
);

const templateCache = new Map();

async function loadTemplate(folder) {
    if (!templateCache.has(folder)) {
        const filename = path.join(templatesDirectory, folder, 'email.html');
        templateCache.set(folder, await fs.readFile(filename, 'utf8'));
    }
    return templateCache.get(folder);
}

/**
 * Sends mail and nothing else -- it owns no database access. Callers pass in
 * whatever figures the message needs.
 */
export function createEmailService({ apiKey, from, notificationEmail, pushUrl = '' }) {
    const resend = new Resend(apiKey);

    return {
        async sendConfirmation(email, service) {
            const details = SERVICES[service];
            if (!details) throw new Error(`Unknown service: ${service}`);

            await resend.emails.send({
                from,
                to: email,
                subject: `Hvala na upitu — ${details.name}`,
                html: await loadTemplate(details.template),
            });
        },

        async sendOwnerNotification(subscriber, total) {
            await resend.emails.send({
                from,
                to: notificationEmail,
                subject: `🔔 Novi klijent: ${subscriber.email}`,
                html: `
                    <h2 style="color:#333">Novi klijent se prijavio!</h2>
                    <p><b>Email:</b> ${escapeHtml(subscriber.email)}</p>
                    <p><b>Usluga:</b> ${escapeHtml(subscriber.service)}</p>
                    <p><b>Datum:</b> ${new Date(subscriber.createdAt).toLocaleDateString('sr-RS')}</p>
                    <hr>
                    <p style="color:#777">Ukupno prijavljenih: <b>${total}</b></p>
                `,
            });
        },

        /**
         * New message from the contact form. Reply-To is the client, so a plain
         * "Reply" in the mailbox answers them. When pushUrl (an ntfy topic URL)
         * is configured the phone rings as well; a push failure never fails the send.
         */
        async sendContactMessage({ name, email, brand, message, topic }) {
            const topicName = CONTACT_TOPICS[topic] ?? topic;

            await resend.emails.send({
                from,
                to: notificationEmail,
                replyTo: email,
                subject: `🔔 Nova poruka: ${name} (${topicName})`,
                html: `
                    <h2 style="color:#333">Nova poruka sa sajta</h2>
                    <p><b>Ime:</b> ${escapeHtml(name)}</p>
                    <p><b>Email:</b> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
                    <p><b>Brend / sajt:</b> ${escapeHtml(brand) || '—'}</p>
                    <p><b>Zanima ga:</b> ${escapeHtml(topicName)}</p>
                    <hr>
                    <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
                    <hr>
                    <p style="color:#777">Odgovori direktno na ovaj mejl, stiže klijentu.</p>
                `,
            });

            if (pushUrl) {
                try {
                    await fetch(pushUrl, {
                        method: 'POST',
                        headers: { Title: encodeURIComponent(`Nova poruka: ${name}`), Priority: 'high', Tags: 'bell' },
                        body: `${topicName}\n${message.slice(0, 200)}`,
                    });
                } catch (error) {
                    console.error('Push notification error:', error);
                }
            }
        },
    };
}
