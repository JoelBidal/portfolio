import type { APIRoute } from 'astro';
import { Resend } from 'resend';
import { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM } from 'astro:env/server';
import { site, projectTypes } from '../../data/site';

// The only on-demand route: runs as a Vercel function, everything else is static.
export const prerender = false;

const MAX = { name: 120, email: 254, message: 5000 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export const POST: APIRoute = async ({ request }) => {
  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return json(400, { error: 'invalid_body' });
  }
  const field = (key: string) => {
    const value = data.get(key);
    return typeof value === 'string' ? value.trim() : '';
  };

  // Honeypot: bots fill every field. Answer as if it worked so they don't retry.
  if (field('company')) return json(200, { ok: true });

  const name = field('name').replace(/\s+/g, ' ');
  const email = field('email');
  const message = field('message');
  const type = field('type');

  const valid =
    name.length > 0 &&
    name.length <= MAX.name &&
    email.length <= MAX.email &&
    EMAIL.test(email) &&
    message.length > 0 &&
    message.length <= MAX.message &&
    (type === '' || (projectTypes as readonly string[]).includes(type));
  if (!valid) return json(422, { error: 'invalid_fields' });

  if (!RESEND_API_KEY) {
    console.error('[contact] RESEND_API_KEY is not set');
    return json(503, { error: 'not_configured' });
  }

  // CONTACT_TO may list several inboxes, comma-separated.
  const to = (CONTACT_TO || site.email)
    .split(',')
    .map((address) => address.trim())
    .filter(Boolean);

  const meta = [`${name} <${email}>`, type && `Project type: ${type}`].filter(Boolean);
  const { error } = await new Resend(RESEND_API_KEY).emails.send({
    from: CONTACT_FROM,
    to,
    replyTo: email,
    subject: `New message from ${name}${type ? ` · ${type}` : ''}`,
    text: `${message}\n\n—\n${meta.join('\n')}`,
    html: `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5;color:#111">
<p style="white-space:pre-wrap;margin:0 0 24px">${escapeHtml(message)}</p>
<p style="margin:0;color:#6b6b6b;font-size:13px">${meta.map(escapeHtml).join('<br>')}</p>
</div>`,
  });

  if (error) {
    console.error('[contact] Resend error', error);
    return json(502, { error: 'send_failed' });
  }
  return json(200, { ok: true });
};
