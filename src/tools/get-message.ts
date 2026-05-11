import { z } from 'zod';
import { TWILIO_BASE_URL } from '../config.js';
import { twilioGet } from '../twilio/client.js';
import type { TwilioMessage } from '../twilio/types.js';
import type { ToolDefinition } from './types.js';

const Input = z.object({ sid: z.string().startsWith('SM') });

export const getMessage: ToolDefinition = {
  schema: {
    name: 'get_message',
    description: 'Fetch the status and details of a message by its SID.',
    inputSchema: {
      type: 'object',
      properties: {
        sid: { type: 'string', description: 'Message SID (starts with SM)' },
      },
      required: ['sid'],
    },
  },

  async handle(args) {
    const { sid } = Input.parse(args);
    const msg = await twilioGet<TwilioMessage>(`${TWILIO_BASE_URL}/Messages/${sid}.json`);
    return {
      sid: msg.sid,
      status: msg.status,
      direction: msg.direction,
      from: msg.from,
      to: msg.to,
      body: msg.body,
      price: msg.price,
      price_unit: msg.price_unit,
      date_created: msg.date_created,
      date_sent: msg.date_sent,
      error_code: msg.error_code,
      error_message: msg.error_message,
    };
  },
};
