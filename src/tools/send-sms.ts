import { z } from 'zod';
import { TWILIO_BASE_URL, config } from '../config.js';
import { twilioPost } from '../twilio/client.js';
import type { TwilioMessage } from '../twilio/types.js';
import type { ToolDefinition } from './types.js';

const Input = z.object({
  to: z.string().startsWith('+'),
  body: z.string().min(1).max(1600),
  from: z.string().startsWith('+').optional(),
});

export const sendSms: ToolDefinition = {
  schema: {
    name: 'send_sms',
    description: 'Sends an SMS message to a phone number via Twilio.',
    inputSchema: {
      type: 'object',
      properties: {
        to: { type: 'string', description: 'Recipient phone number in E.164 format (e.g. +573001234567)' },
        body: { type: 'string', description: 'SMS text content (max 1600 chars)' },
        from: { type: 'string', description: 'Sender number in E.164 format. Defaults to TWILIO_FROM_NUMBER.' },
      },
      required: ['to', 'body'],
    },
  },

  async handle(args) {
    const { to, body, from } = Input.parse(args);
    const msg = await twilioPost<TwilioMessage>(`${TWILIO_BASE_URL}/Messages.json`, {
      To: to,
      From: from ?? config.TWILIO_FROM_NUMBER,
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
