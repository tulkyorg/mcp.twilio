import { z } from 'zod';
import { TWILIO_BASE_URL, config } from '../config.js';
import { twilioPost } from '../twilio/client.js';
import type { TwilioMessage } from '../twilio/types.js';
import type { ToolDefinition } from './types.js';

const Input = z.object({
  to: z.string().startsWith('+'),
  body: z.string().min(1),
  from: z.string().startsWith('whatsapp:').optional(),
});

export const sendWhatsapp: ToolDefinition = {
  schema: {
    name: 'send_whatsapp',
    description: 'Sends a WhatsApp message via Twilio. The recipient must have initiated a conversation first (sandbox) or be opted-in (production).',
    inputSchema: {
      type: 'object',
      properties: {
        to: { type: 'string', description: 'Recipient phone in E.164 format (e.g. +573001234567) — no whatsapp: prefix needed' },
        body: { type: 'string', description: 'Message text' },
        from: { type: 'string', description: 'Sender in whatsapp:+number format. Defaults to TWILIO_WHATSAPP_FROM.' },
      },
      required: ['to', 'body'],
    },
  },

  async handle(args) {
    const { to, body, from } = Input.parse(args);
    const msg = await twilioPost<TwilioMessage>(`${TWILIO_BASE_URL}/Messages.json`, {
      To: `whatsapp:${to}`,
      From: from ?? config.TWILIO_WHATSAPP_FROM,
      Body: body,
    });
    return {
      sid: msg.sid,
      status: msg.status,
      to: msg.to,
      from: msg.from,
      body: msg.body,
      date_created: msg.date_created,
    };
  },
};
