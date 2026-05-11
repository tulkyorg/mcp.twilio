import { config } from '../config.js';

// Twilio REST API uses Basic Auth and form-encoded POST bodies
function basicAuth(): string {
  return `Basic ${Buffer.from(`${config.TWILIO_ACCOUNT_SID}:${config.TWILIO_AUTH_TOKEN}`).toString('base64')}`;
}

export async function twilioGet<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: { Authorization: basicAuth(), Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Twilio ${res.status}: ${await res.text()}`);
  return res.json() as Promise<T>;
}

export async function twilioPost<T>(url: string, body: Record<string, string>): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: basicAuth(),
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    },
    body: new URLSearchParams(body),
  });
  if (!res.ok) throw new Error(`Twilio ${res.status}: ${await res.text()}`);
  return res.json() as Promise<T>;
}
