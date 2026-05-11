import { z } from 'zod';

const schema = z.object({
  TWILIO_ACCOUNT_SID: z.string().startsWith('AC'),
  TWILIO_AUTH_TOKEN: z.string().min(1),
  TWILIO_FROM_NUMBER: z.string().startsWith('+'),
  TWILIO_WHATSAPP_FROM: z.string().startsWith('whatsapp:'),
  TWILIO_VERIFY_SERVICE_SID: z.string().startsWith('VA').optional(),
  PORT: z.coerce.number().int().positive().default(7780),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const missing = parsed.error.issues.map((i) => i.path.join('.')).join(', ');
  process.stderr.write(`Config error — missing or invalid: ${missing}\n`);
  process.exit(1);
}

export const config = parsed.data;

export const TWILIO_BASE_URL = `https://api.twilio.com/2010-04-01/Accounts/${config.TWILIO_ACCOUNT_SID}`;
export const VERIFY_BASE_URL = 'https://verify.twilio.com/v2';
