import { z } from 'zod';
import { TWILIO_BASE_URL } from '../config.js';
import { twilioGet } from '../twilio/client.js';
import type { TwilioMessage, TwilioMessageList } from '../twilio/types.js';
import type { ToolDefinition } from './types.js';

const Input = z.object({
  limit: z.number().int().min(1).max(100).optional().default(20),
  to: z.string().startsWith('+').optional(),
  from: z.string().optional(),
});

export const listMessages: ToolDefinition = {
  schema: {
    name: 'list_messages',
    description: 'List recent SMS and WhatsApp messages with optional filters.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: 'Max messages to return (default 20, max 100)' },
        to: { type: 'string', description: 'Filter by recipient number (E.164)' },
        from: { type: 'string', description: 'Filter by sender number' },
      },
      required: [],
    },
  },

  async handle(args) {
    const { limit, to, from } = Input.parse(args);
    const qs = new URLSearchParams({ PageSize: String(limit) });
    if (to) qs.set('To', to);
    if (from) qs.set('From', from);
    const data = await twilioGet<TwilioMessageList>(`${TWILIO_BASE_URL}/Messages.json?${qs}`);
    return data.messages.map((m: TwilioMessage) => ({
      sid: m.sid,
      status: m.status,
      direction: m.direction,
      from: m.from,
      to: m.to,
      body: m.body.slice(0, 100),
      date_created: m.date_created,
    }));
  },
};
